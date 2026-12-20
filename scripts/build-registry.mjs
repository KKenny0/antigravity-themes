#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const THEMES_ROOT = path.join(REPO_ROOT, 'themes');
const DIST_ROOT = path.join(REPO_ROOT, 'dist');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const REPO_SLUG = 'yuzhiqiang1993/antigravity-themes';
const REPO_URL = `https://github.com/${REPO_SLUG}`;
const JSDELIVR_STATS_URL = `https://data.jsdelivr.com/v1/stats/packages/gh/${REPO_SLUG}@main/files?period=year`;

const CHECK_ONLY = process.argv.includes('--check');
const SKIP_STATS = process.argv.includes('--no-stats') || CHECK_ONLY;

const MAX_MANIFEST_BYTES = 32 * 1024;
const MAX_THEME_JSON_BYTES = 64 * 1024;
const MAX_SVG_BYTES = 512 * 1024;
const MAX_RASTER_BYTES = 4 * 1024 * 1024;
const MAX_ARCHIVE_BYTES = 20 * 1024 * 1024;
const MAX_THEMES_PER_PACK = 32;

const RESERVED_BOTH = new Set(['default', 'catppuccin', 'everforest', 'gruvbox material']);
const RESERVED_LIGHT = new Set(['default light', 'legacy light', 'one light', 'solarized light']);
const RESERVED_DARK = new Set([
  'default dark',
  'legacy dark',
  'dracula',
  'monokai',
  'nord',
  'one dark pro',
  'solarized dark',
  'tokyo night',
  'vesper',
]);

// 官方精选展示顺序；未列出的社区新主题自动按名称排在其后
const FEATURED_ORDER = [
  'sakura-washi',
  'latte-cloud',
  'matcha-mist',
  'nordic-snow',
  'floating-greenhouse',
  'porcelain-ink',
  'kyoto-midnight-rain',
  'abyssal-biolume',
  'sunken-dragon',
];

function stripJsonc(text) {
  let out = '';
  let inStr = false;
  let escape = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inStr) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
      out += ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
      i++;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function isReservedLabel(label, mode) {
  const lower = String(label || '').trim().toLowerCase();
  if (!lower) return false;
  if (RESERVED_BOTH.has(lower)) return true;
  if (mode === 'light' && RESERVED_LIGHT.has(lower)) return true;
  if (mode !== 'light' && RESERVED_DARK.has(lower)) return true;
  return false;
}

function isOpaqueHex(v) {
  return typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
}

function validateWallpaper(packDir, relSrc, errors) {
  const trimmed = String(relSrc || '').trim();
  if (!trimmed || trimmed.includes('://') || trimmed.startsWith('/') || trimmed.startsWith('\\')) {
    errors.push(`Invalid wallpaper path: ${relSrc}`);
    return null;
  }
  const normalized = path.posix.normalize(trimmed.replaceAll('\\', '/'));
  if (normalized === '.' || normalized === '..' || normalized.startsWith('../')) {
    errors.push(`Escaping wallpaper path: ${relSrc}`);
    return null;
  }
  const absPath = path.join(packDir, normalized);
  const resolved = path.resolve(absPath);
  if (!resolved.startsWith(path.resolve(packDir) + path.sep)) {
    errors.push(`Wallpaper escapes pack directory: ${relSrc}`);
    return null;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    errors.push(`Wallpaper file not found: ${relSrc}`);
    return null;
  }
  const raw = fs.readFileSync(resolved);
  const ext = path.extname(resolved).toLowerCase();
  if (ext === '.svg') {
    if (raw.length === 0 || raw.length > MAX_SVG_BYTES) {
      errors.push(`SVG wallpaper size out of bounds (${raw.length} bytes): ${relSrc}`);
      return null;
    }
    const text = raw.toString('utf8');
    if (!/<svg\b[^>]*xmlns=["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(text)) {
      errors.push(`SVG missing standard xmlns root: ${relSrc}`);
      return null;
    }
    const forbidden = [
      /<script\b/i,
      /<foreignObject\b/i,
      /\son[a-z]+\s*=/i,
      /javascript\s*:/i,
      /<!ENTITY\b/i,
      /<!DOCTYPE\b[^>]+\[/i,
      /(?:href|src)\s*=\s*["']\s*https?:\/\//i,
      /url\(\s*["']?\s*https?:\/\//i,
    ];
    for (const pattern of forbidden) {
      if (pattern.test(text)) {
        errors.push(`SVG failed security scan (${pattern}): ${relSrc}`);
        return null;
      }
    }
    return { normalized, ext, size: raw.length };
  }
  if (['.webp', '.png', '.jpg', '.jpeg'].includes(ext)) {
    if (raw.length === 0 || raw.length > MAX_RASTER_BYTES) {
      errors.push(`Raster wallpaper size out of bounds (${raw.length} bytes): ${relSrc}`);
      return null;
    }
    const validMagic =
      (ext === '.png' && raw.length >= 8 && raw[0] === 0x89 && raw[1] === 0x50 && raw[2] === 0x4e && raw[3] === 0x47) ||
      ((ext === '.jpg' || ext === '.jpeg') && raw.length >= 3 && raw[0] === 0xff && raw[1] === 0xd8 && raw[2] === 0xff) ||
      (ext === '.webp' &&
        raw.length >= 12 &&
        raw.subarray(0, 4).toString('ascii') === 'RIFF' &&
        raw.subarray(8, 12).toString('ascii') === 'WEBP');
    if (!validMagic) {
      errors.push(`Wallpaper file header does not match extension ${ext}: ${relSrc}`);
      return null;
    }
    return { normalized, ext, size: raw.length };
  }
  errors.push(`Unsupported wallpaper extension ${ext}: ${relSrc}`);
  return null;
}

// 零依赖标准 ZIP 打包器（兼容 Go archive/zip 与所有主流解压工具）
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildDeterministicZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { relPath, data } of entries) {
    const nameBuf = Buffer.from(relPath, 'utf8');
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = compressed.length < data.length;
    const body = useDeflate ? compressed : data;
    const method = useDeflate ? 8 : 0;
    const sum = crc32(data);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x5421, 12); // deterministic DOS date (2022-01-01)
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(sum, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    localParts.push(local, body);
    centralParts.push(central);
    offset += local.length + body.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

function collectPackFiles(packDir) {
  const files = [];
  const walk = (dir, prefix = '') => {
    const names = fs.readdirSync(dir).sort();
    for (const name of names) {
      if (name.startsWith('.') || name === 'meta.json') continue;
      const full = path.join(dir, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      const stat = fs.lstatSync(full);
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) {
        if (prefix === '' && name !== 'themes' && name !== 'assets') continue;
        walk(full, rel);
      } else if (stat.isFile()) {
        if (prefix === '' && !['plugin.json', 'README.md', 'LICENSE', 'LICENSE.md'].includes(name)) continue;
        files.push({ relPath: rel, data: fs.readFileSync(full) });
      }
    }
  };
  walk(packDir);
  return files;
}

function extractGitHubHandle(rawUrl, explicitHandle) {
  const cleanedExplicit = String(explicitHandle || '')
    .trim()
    .replace(/^@+/, '');
  if (/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(cleanedExplicit)) {
    return cleanedExplicit;
  }
  const urlStr = String(rawUrl || '').trim();
  const match = urlStr.match(/^https?:\/\/(?:www\.)?github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)(?:\/|$|\?)/i);
  return match ? match[1] : '';
}

function resolveAuthor(manifest, meta) {
  const rawAuthor = manifest.author;
  const name =
    (typeof rawAuthor === 'string' ? rawAuthor : rawAuthor?.name) ||
    meta.author_name ||
    'Community';
  const rawUrl =
    (typeof rawAuthor === 'object' && rawAuthor?.url) ||
    meta.author_url ||
    '';
  const github = extractGitHubHandle(
    rawUrl,
    (typeof rawAuthor === 'object' && rawAuthor?.github) || meta.author_github || '',
  );
  const url = String(rawUrl || '').trim() || (github ? `https://github.com/${github}` : '');
  const avatar =
    String((typeof rawAuthor === 'object' && rawAuthor?.avatar) || meta.author_avatar || '').trim() ||
    (github ? `https://avatars.githubusercontent.com/${github}?s=64` : '');
  return {
    name: String(name).trim() || 'Community',
    url,
    github,
    avatar,
  };
}

async function fetchJsDelivrDownloads() {
  const map = new Map();
  if (SKIP_STATS) return map;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(JSDELIVR_STATS_URL, {
      signal: controller.signal,
      headers: { 'User-Agent': 'antigravity-themes-registry-builder' },
    });
    if (!resp.ok) return map;
    const rows = await resp.json();
    if (!Array.isArray(rows)) return map;
    for (const row of rows) {
      const name = String(row?.name || '');
      const m = name.match(/^\/?dist\/([a-z0-9-]+)\.agtheme$/i);
      const total = Number(row?.hits?.total || 0);
      if (m && Number.isFinite(total) && total > 0) {
        map.set(m[1].toLowerCase(), Math.round(total));
      }
    }
  } catch {
    // 统计接口不可达时静默降级为 0，不阻断索引生成
  } finally {
    clearTimeout(timer);
  }
  return map;
}

function buildContributorsLeaderboard(themes) {
  const buckets = new Map();
  for (const theme of themes) {
    const author = theme.author || {};
    const key = (author.github || author.name || 'community').toLowerCase();
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        id: key,
        name: author.name || 'Community',
        github: author.github || '',
        url: author.url || '',
        avatar_url: author.avatar || '',
        theme_count: 0,
        dual_count: 0,
        downloads: 0,
        themes: [],
      };
      buckets.set(key, bucket);
    }
    if (!bucket.url && author.url) bucket.url = author.url;
    if (!bucket.avatar_url && author.avatar) bucket.avatar_url = author.avatar;
    if (!bucket.github && author.github) bucket.github = author.github;
    bucket.theme_count += 1;
    if (theme.has_light && theme.has_dark) bucket.dual_count += 1;
    bucket.downloads += Number(theme.downloads || 0);
    bucket.themes.push(theme.id);
  }

  const list = Array.from(buckets.values()).map((b) => ({
    rank: 0,
    id: b.id,
    name: b.name,
    github: b.github,
    url: b.url,
    avatar_url: b.avatar_url,
    theme_count: b.theme_count,
    downloads: b.downloads,
    score: b.theme_count * 100 + b.dual_count * 25 + b.downloads,
    themes: b.themes,
  }));

  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.theme_count !== a.theme_count) return b.theme_count - a.theme_count;
    return a.name.localeCompare(b.name);
  });

  list.forEach((item, idx) => {
    item.rank = idx + 1;
  });
  return list;
}

function processThemePack(packId, downloadStats) {
  const errors = [];
  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(packId)) {
    errors.push(`Pack directory ID "${packId}" must be kebab-case lowercase (2..63 chars)`);
  }
  const packDir = path.join(THEMES_ROOT, packId);
  const manifestPath = path.join(packDir, 'plugin.json');
  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing plugin.json`);
    return { errors };
  }
  const manifestRaw = fs.readFileSync(manifestPath);
  if (manifestRaw.length > MAX_MANIFEST_BYTES) {
    errors.push(`plugin.json exceeds ${MAX_MANIFEST_BYTES} bytes`);
  }
  let manifest;
  try {
    manifest = JSON.parse(stripJsonc(manifestRaw.toString('utf8')));
  } catch (e) {
    errors.push(`Invalid plugin.json: ${e.message}`);
    return { errors };
  }

  let meta = {};
  const metaPath = path.join(packDir, 'meta.json');
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch (e) {
      errors.push(`Invalid meta.json: ${e.message}`);
    }
  }

  const themesDir = path.join(packDir, 'themes');
  if (!fs.existsSync(themesDir) || !fs.statSync(themesDir).isDirectory()) {
    errors.push(`Missing themes/ directory`);
    return { errors };
  }
  const themeFiles = fs
    .readdirSync(themesDir)
    .filter((f) => !f.startsWith('.') && (f.endsWith('.json') || f.endsWith('.jsonc')))
    .sort();
  if (themeFiles.length === 0) {
    errors.push(`No theme JSON files found in themes/`);
    return { errors };
  }
  if (themeFiles.length > MAX_THEMES_PER_PACK) {
    errors.push(`Too many theme files (${themeFiles.length} > ${MAX_THEMES_PER_PACK})`);
  }

  const variants = [];
  const seenIds = new Set();
  let coverRel = '';
  let coverRendering = 'auto';
  let coverBg = '';
  let hasLight = false;
  let hasDark = false;
  let hasWallpaper = false;

  for (const fileName of themeFiles) {
    const raw = fs.readFileSync(path.join(themesDir, fileName));
    if (raw.length > MAX_THEME_JSON_BYTES) {
      errors.push(`${fileName} exceeds ${MAX_THEME_JSON_BYTES} bytes`);
      continue;
    }
    let doc;
    try {
      doc = JSON.parse(stripJsonc(raw.toString('utf8')));
    } catch (e) {
      errors.push(`Invalid JSON in ${fileName}: ${e.message}`);
      continue;
    }
    const mode = String(doc.mode || 'dark').toLowerCase() === 'light' ? 'light' : 'dark';
    const id = String(doc.id || fileName.replace(/\.jsonc?$/i, '')).trim();
    const label = String(doc.label || id).trim();
    if (seenIds.has(id.toLowerCase())) {
      errors.push(`Duplicate variant id "${id}" in ${fileName}`);
      continue;
    }
    seenIds.add(id.toLowerCase());
    if (isReservedLabel(label, mode)) {
      errors.push(`Variant label "${label}" (${mode}) collides with a reserved Antigravity preset name`);
    }

    const seeds = doc.seeds || {};
    for (const reqKey of ['background', 'foreground', 'primary']) {
      if (!isOpaqueHex(seeds[reqKey])) {
        errors.push(`${fileName}: seeds.${reqKey} must be opaque #rgb or #rrggbb`);
      }
    }

    const wp = doc.wallpapers || {};
    let variantHomeSrc = '';
    let variantRendering = 'auto';
    let variantHasWP = false;
    for (const slot of ['home', 'chat', 'chatColumn']) {
      if (wp[slot]?.src) {
        const valid = validateWallpaper(packDir, wp[slot].src, errors);
        if (valid) {
          variantHasWP = true;
          hasWallpaper = true;
          if (slot === 'home' && !variantHomeSrc) {
            variantHomeSrc = valid.normalized;
            variantRendering = wp[slot].rendering === 'pixelated' ? 'pixelated' : 'auto';
          }
        }
      }
    }

    if (mode === 'light') hasLight = true;
    else hasDark = true;

    const preview = {
      background: seeds.background || (mode === 'light' ? '#ffffff' : '#0f172a'),
      surface: seeds.card || seeds.background || (mode === 'light' ? '#ffffff' : '#1e293b'),
      sidebar: seeds.sidebar || seeds.background || (mode === 'light' ? '#f1f5f9' : '#0f172a'),
      primary: seeds.primary || '#0284c7',
      foreground: seeds.foreground || (mode === 'light' ? '#0f172a' : '#f8fafc'),
    };

    if ((!coverRel && variantHomeSrc) || (mode === 'light' && variantHomeSrc && !coverRel)) {
      coverRel = `themes/${packId}/${variantHomeSrc}`;
      coverRendering = variantRendering;
      coverBg = preview.background;
    } else if (mode === 'light' && variantHomeSrc) {
      coverRel = `themes/${packId}/${variantHomeSrc}`;
      coverRendering = variantRendering;
      coverBg = preview.background;
    } else if (!coverBg) {
      coverBg = preview.background;
    }

    variants.push({
      id,
      label,
      label_zh: meta.label_zh || '',
      mode,
      has_wallpaper: variantHasWP,
      preview,
    });
  }

  if (errors.length > 0) return { errors };

  const packFiles = collectPackFiles(packDir);
  const zipBuf = buildDeterministicZip(packFiles);
  if (zipBuf.length > MAX_ARCHIVE_BYTES) {
    errors.push(`Archive exceeds ${MAX_ARCHIVE_BYTES} bytes (${zipBuf.length})`);
    return { errors };
  }
  const sha256 = crypto.createHash('sha256').update(zipBuf).digest('hex');

  if (!CHECK_ONLY) {
    fs.mkdirSync(DIST_ROOT, { recursive: true });
    fs.writeFileSync(path.join(DIST_ROOT, `${packId}.agtheme`), zipBuf);
  }

  const authorObj = resolveAuthor(manifest, meta);
  const repoUrl =
    typeof manifest.repository === 'string'
      ? manifest.repository
      : manifest.repository?.url || REPO_URL;
  const downloads = downloadStats.get(packId.toLowerCase()) || 0;

  const entry = {
    id: packId,
    name: manifest.name || packId,
    display_name: meta.display_name_en || manifest.displayName || packId,
    display_name_zh: meta.display_name_zh || '',
    description: meta.description_en || manifest.description || '',
    description_zh: meta.description_zh || '',
    version: manifest.version || '1.0.0',
    author: authorObj,
    homepage: manifest.homepage || `${REPO_URL}/tree/main/themes/${packId}`,
    repository: repoUrl,
    tags: Array.isArray(meta.tags) ? meta.tags : Array.isArray(manifest.tags) ? manifest.tags : [],
    has_light: hasLight,
    has_dark: hasDark,
    has_wallpaper: hasWallpaper,
    cover_path: coverRel,
    cover_rendering: coverRendering,
    cover_background: coverBg,
    archive_path: `dist/${packId}.agtheme`,
    sha256,
    size_bytes: zipBuf.length,
    downloads,
    variants,
  };
  return { errors: [], entry };
}

async function main() {
  if (!fs.existsSync(THEMES_ROOT)) {
    console.error('Missing themes/ directory');
    process.exit(1);
  }
  const downloadStats = await fetchJsDelivrDownloads();
  const dirNames = fs
    .readdirSync(THEMES_ROOT)
    .filter((d) => !d.startsWith('.') && fs.statSync(path.join(THEMES_ROOT, d)).isDirectory());

  dirNames.sort((a, b) => {
    const ia = FEATURED_ORDER.indexOf(a);
    const ib = FEATURED_ORDER.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });

  const themes = [];
  let hasFailure = false;
  for (const id of dirNames) {
    const res = processThemePack(id, downloadStats);
    if (res.errors.length > 0) {
      hasFailure = true;
      console.error(`✗ ${id}:`);
      for (const err of res.errors) console.error(`  - ${err}`);
    } else {
      themes.push(res.entry);
      console.log(
        `✓ ${id} (${res.entry.variants.length} variant${res.entry.variants.length > 1 ? 's' : ''}, ${(res.entry.size_bytes / 1024).toFixed(1)} KB, sha256=${res.entry.sha256.slice(0, 12)})`,
      );
    }
  }

  if (hasFailure) {
    process.exit(1);
  }

  const contributors = buildContributorsLeaderboard(themes);

  if (!CHECK_ONLY) {
    // 清理已被移除的主题遗留 .agtheme
    const activeSet = new Set(themes.map((t) => `${t.id}.agtheme`));
    for (const f of fs.readdirSync(DIST_ROOT)) {
      if (f.endsWith('.agtheme') && !activeSet.has(f)) {
        fs.unlinkSync(path.join(DIST_ROOT, f));
      }
    }
    const registry = {
      schema_version: 1,
      generated_at: new Date().toISOString(),
      repository: REPO_URL,
      contributors,
      themes,
    };
    fs.writeFileSync(REGISTRY_PATH, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
    console.log(`\nWrote registry.json with ${themes.length} themes and ${contributors.length} contributors.`);
  } else {
    console.log(`\nValidated ${themes.length} themes and ${contributors.length} contributors (check-only mode).`);
  }
}

await main();
