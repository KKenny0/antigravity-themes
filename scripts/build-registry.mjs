#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  OFFICIAL_AUTHOR_KEYS,
  buildPrPreviewMarkdown,
  computeContrastRatio,
  updateReadmeSections,
  writePrReportFile,
} from './readme-renderer.mjs';

function readArgValue(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  const prefix = `${flag}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : '';
}

const REPO_ROOT = path.resolve(
  readArgValue('--repo-root') || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'),
);
const THEMES_ROOT = path.join(REPO_ROOT, 'themes');
const DIST_ROOT = path.join(REPO_ROOT, 'dist');
const I18N_ROOT = path.join(REPO_ROOT, 'i18n');
const REGISTRY_PATH = path.join(REPO_ROOT, 'registry.json');
const README_PATH = path.join(REPO_ROOT, 'README.md');
const README_ZH_PATH = path.join(REPO_ROOT, 'README.zh-CN.md');
// 严格白名单：仅允许中文（zh-CN）与英文（en），杜绝其他未支持语种混入主题包与社区索引
const ALLOWED_LOCALES = new Set(['en', 'zh-CN']);
const INLINE_REGISTRY_LOCALES = ALLOWED_LOCALES;
const REPO_SLUG = 'yuzhiqiang1993/antigravity-themes';
const REPO_URL = `https://github.com/${REPO_SLUG}`;
const SITE_URL = 'https://yuzhiqiang1993.github.io/antigravity-themes/';
const SUBMIT_URL = `${REPO_URL}/blob/main/CONTRIBUTING.md`;
const JSDELIVR_STATS_URL = `https://data.jsdelivr.com/v1/stats/packages/gh/${REPO_SLUG}@main/files?period=year`;
const STUDIO_STATS_URL = process.env.ANTIGRAVITY_STUDIO_STATS_URL || 'https://studio.agycockpit.com/api/v1/themes/stats';

const CHECK_ONLY = process.argv.includes('--check');
const SKIP_STATS = process.argv.includes('--no-stats') || CHECK_ONLY;
const SKIP_README = process.argv.includes('--no-readme');

const PR_REPORT_PATH = readArgValue('--pr-report');
const CHANGED_FILES_ARG = readArgValue('--changed-files');
const CHANGED_FILES_FILE = readArgValue('--changed-files-file');
const HEAD_REPO_ARG = readArgValue('--head-repo');
const HEAD_SHA_ARG = readArgValue('--head-sha');
const GUARD_REPORT_PATH = readArgValue('--guard-report');
const GUARD_FAILED = process.argv.includes('--guard-failed');

const MAX_MANIFEST_BYTES = 32 * 1024;
const MAX_THEME_JSON_BYTES = 64 * 1024;
const MAX_SVG_BYTES = 512 * 1024;
const MAX_RASTER_BYTES = 4 * 1024 * 1024;
const MAX_PET_SPRITE_BYTES = 160 * 1024;
const MAX_PET_SPRITE_DIM = 1024;
const PET_SPRITE_COLS = 8;
const PET_MIN_FRAME_SIZE = 16;
const MAX_PET_NAME_CHARS = 48;
const MAX_PET_CAPTION_CHARS = 28;
const MAX_PET_STAGES = 4;
const MAX_PET_STAGE_ID_CHARS = 24;
const MAX_PET_STAGE_TURNS = 999;
const MAX_ARCHIVE_BYTES = 20 * 1024 * 1024;
const MAX_THEMES_PER_PACK = 32;

const ALLOWED_PET_CAPTION_KEYS = new Set([
  'sleep',
  'typing',
  'waiting',
  'thinking',
  'deepThinking',
  'idea',
  'stageUp',
  'replying',
  'replySpeed',
  'replyTurbo',
  'waitConfirm',
  'compacting',
  'switching',
  'switched',
  'toolFallback',
  'working',
  'retrying',
  'errQuota',
  'errRate',
  'errCtx',
  'errAuth',
  'errBusy',
  'errNet',
  'errGeneric',
]);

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

// 官方精选展示顺序（按 slug 优先）；未列出的社区新主题自动按 uid 排在其后
const FEATURED_ORDER = [
  'antigravity-studio',
  'sakura-washi',
  'latte-cloud',
  'matcha-mist',
  'nordic-snow',
  'floating-greenhouse',
  'porcelain-ink',
  'iron-pink',
  'kyoto-midnight-rain',
  'abyssal-biolume',
  'sunken-dragon',
];
// 早期单层平铺时期的官方主题（保留 legacy_id 供旧版 Studio 统计与升级无缝过渡）
const LEGACY_FLAT_SLUGS = new Set(FEATURED_ORDER);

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

function sha256Hex(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function sanitizeSlugSegment(raw, maxLen = 40) {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return '';
  return cleaned.slice(0, maxLen).replace(/-+$/g, '');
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

/**
 * 规范化主题语言键并强制校验仅允许中文（zh-CN）或英文（en）。
 * 兼容 zh / zh-CN / zh-Hans -> "zh-CN"，en / en-US / en-GB -> "en"；其余语种返回空串。
 */
function normalizeLocaleTag(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[.@:].*$/, '')
    .replaceAll('_', '-')
    .toLowerCase();
  const primary = cleaned.split('-')[0];
  if (primary === 'zh') return 'zh-CN';
  if (primary === 'en') return 'en';
  return '';
}

function sanitizeLocaleEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const displayName = String(raw.displayName ?? raw.display_name ?? '').trim().slice(0, 120);
  const description = String(raw.description ?? '').trim().slice(0, 400);
  const rawLabels = raw.labels && typeof raw.labels === 'object' ? raw.labels : null;
  const labels = {};
  if (rawLabels) {
    for (const key of Object.keys(rawLabels).sort()) {
      const ck = String(key).trim();
      const cv = String(rawLabels[key] || '').trim().slice(0, 120);
      if (ck && cv) labels[ck] = cv;
    }
  }
  const out = {};
  if (displayName) out.displayName = displayName;
  if (description) out.description = description;
  if (Object.keys(labels).length > 0) out.labels = labels;
  return Object.keys(out).length > 0 ? out : null;
}

function mergeLocaleEntry(base, overlay) {
  const out = { ...(base || {}) };
  if (overlay?.displayName) out.displayName = overlay.displayName;
  if (overlay?.description) out.description = overlay.description;
  if (overlay?.labels && Object.keys(overlay.labels).length > 0) {
    out.labels = { ...(base?.labels || {}), ...overlay.labels };
  }
  return out;
}

/**
 * 合并 manifest.i18n、meta.i18n 与旧版 meta.json 扁平字段（display_name_en/zh、description_en/zh、label_zh），
 * 生成规范化 BCP 47 i18n 字典，确保写入 .agtheme/plugin.json 后全语种离线可用。
 */
function buildNormalizedPackI18n(manifest, meta, variants, slug, errors) {
  const merged = {};
  const addEntry = (rawLocale, rawEntry) => {
    const tag = normalizeLocaleTag(rawLocale);
    if (!tag || !ALLOWED_LOCALES.has(tag)) {
      errors.push(`Unsupported locale key in i18n: "${rawLocale}" (only Chinese "zh-CN" and English "en" are allowed)`);
      return;
    }
    const clean = sanitizeLocaleEntry(rawEntry);
    if (!clean) return;
    merged[tag] = merged[tag] ? mergeLocaleEntry(merged[tag], clean) : clean;
  };

  // 1. 基础英文条目（来源于 meta.*_en 或 manifest 根字段 + 变体 label）
  const baseDisplayEn = String(meta.display_name_en || manifest.displayName || slug).trim();
  const baseDescEn = String(meta.description_en || manifest.description || '').trim();
  const enLabels = {};
  for (const v of variants) {
    if (v.label) enLabels[v.mode] = v.label;
  }
  addEntry('en', { displayName: baseDisplayEn, description: baseDescEn, labels: enLabels });

  // 2. 兼容旧版 meta.json 扁平中文字段
  if (meta.display_name_zh || meta.description_zh || meta.label_zh) {
    const zhLabels = {};
    if (meta.label_zh) {
      for (const v of variants) zhLabels[v.mode] = String(meta.label_zh).trim();
    }
    addEntry('zh-CN', {
      displayName: meta.display_name_zh || meta.label_zh || '',
      description: meta.description_zh || '',
      labels: zhLabels,
    });
  }

  // 3. 合并 plugin.json 与 meta.json 中的标准 i18n 字典（支持任意国家/地区语种）
  if (manifest.i18n && typeof manifest.i18n === 'object') {
    for (const [loc, entry] of Object.entries(manifest.i18n)) {
      addEntry(loc, entry);
    }
  }
  if (meta.i18n && typeof meta.i18n === 'object') {
    for (const [loc, entry] of Object.entries(meta.i18n)) {
      addEntry(loc, entry);
    }
  }

  // 按 key 排序输出确定性对象
  const sorted = {};
  for (const key of Object.keys(merged).sort()) {
    sorted[key] = merged[key];
  }
  return sorted;
}

function getLocaleVariantLabel(i18n, locale, mode) {
  const entry = i18n?.[locale];
  if (!entry) return '';
  return String(entry.labels?.[mode] || entry.labels?.['*'] || entry.displayName || '').trim();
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

function parsePngDimensions(buf) {
  if (
    buf.length < 24 ||
    buf[0] !== 0x89 ||
    buf[1] !== 0x50 ||
    buf[2] !== 0x4e ||
    buf[3] !== 0x47 ||
    buf[4] !== 0x0d ||
    buf[5] !== 0x0a ||
    buf[6] !== 0x1a ||
    buf[7] !== 0x0a ||
    buf.subarray(12, 16).toString('ascii') !== 'IHDR'
  ) {
    return null;
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function parseWebpDimensions(buf) {
  if (
    buf.length < 30 ||
    buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
    buf.subarray(8, 12).toString('ascii') !== 'WEBP'
  ) {
    return null;
  }
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8L') {
    if (buf[20] !== 0x2f) return null;
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8 ') {
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) return null;
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

function hasControlChars(str) {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function validatePetSpriteFile(packDir, relSrc, expectedLayout, fieldLabel, errors) {
  const trimmed = String(relSrc || '').trim();
  if (!trimmed || trimmed.includes('://') || trimmed.startsWith('/') || trimmed.startsWith('\\')) {
    errors.push(`${fieldLabel}: invalid sprite path "${relSrc}"`);
    return false;
  }
  const normalized = path.posix.normalize(trimmed.replaceAll('\\', '/'));
  if (!normalized.startsWith('assets/') || normalized.includes('..')) {
    errors.push(`${fieldLabel}: sprite must live under assets/ ("${relSrc}")`);
    return false;
  }
  const packReal = fs.realpathSync(packDir);
  const absPath = path.resolve(path.join(packDir, normalized));
  if (!absPath.startsWith(packReal + path.sep) && !absPath.startsWith(path.resolve(packDir) + path.sep)) {
    errors.push(`${fieldLabel}: sprite escapes pack directory ("${relSrc}")`);
    return false;
  }
  if (!fs.existsSync(absPath)) {
    errors.push(`${fieldLabel}: sprite file not found ("${relSrc}")`);
    return false;
  }
  const lstat = fs.lstatSync(absPath);
  if (lstat.isSymbolicLink() || !lstat.isFile()) {
    errors.push(`${fieldLabel}: sprite must be a regular file, not a symlink ("${relSrc}")`);
    return false;
  }
  if (!fs.realpathSync(absPath).startsWith(packReal + path.sep)) {
    errors.push(`${fieldLabel}: sprite real path escapes pack directory ("${relSrc}")`);
    return false;
  }
  const ext = path.extname(absPath).toLowerCase();
  if (ext !== '.png' && ext !== '.webp') {
    errors.push(`${fieldLabel}: only transparent .png or .webp sprites are supported (got "${ext}")`);
    return false;
  }
  const raw = fs.readFileSync(absPath);
  if (raw.length === 0 || raw.length > MAX_PET_SPRITE_BYTES) {
    errors.push(`${fieldLabel}: sprite size ${raw.length} bytes out of range (1..${MAX_PET_SPRITE_BYTES})`);
    return false;
  }
  const dims = ext === '.png' ? parsePngDimensions(raw) : parseWebpDimensions(raw);
  if (!dims) {
    errors.push(`${fieldLabel}: file header does not match valid ${ext} image ("${relSrc}")`);
    return false;
  }
  const { width: w, height: h } = dims;
  if (w <= 0 || h <= 0 || w > MAX_PET_SPRITE_DIM || h > MAX_PET_SPRITE_DIM) {
    errors.push(`${fieldLabel}: sprite dimensions ${w}x${h} exceed ${MAX_PET_SPRITE_DIM}x${MAX_PET_SPRITE_DIM}`);
    return false;
  }
  if (w % PET_SPRITE_COLS !== 0) {
    errors.push(`${fieldLabel}: sprite width ${w} must be divisible by ${PET_SPRITE_COLS} columns`);
    return false;
  }
  const frame = w / PET_SPRITE_COLS;
  if (frame < PET_MIN_FRAME_SIZE) {
    errors.push(`${fieldLabel}: frame size ${frame}px is smaller than ${PET_MIN_FRAME_SIZE}px`);
    return false;
  }
  if (expectedLayout === 'single-4x8' && h !== frame * 4) {
    errors.push(`${fieldLabel}: expected single-4x8 height ${frame * 4}px (4 rows x ${frame}px), got ${h}px`);
    return false;
  }
  if (expectedLayout === 'single-5x8' && h !== frame * 5) {
    errors.push(`${fieldLabel}: expected single-5x8 height ${frame * 5}px (5 rows x ${frame}px), got ${h}px`);
    return false;
  }
  if (expectedLayout === 'dual-8x8' && h !== frame * 8) {
    errors.push(`${fieldLabel}: expected dual-8x8 height ${frame * 8}px (8 rows x ${frame}px), got ${h}px`);
    return false;
  }
  if (expectedLayout === 'dual-10x8' && h !== frame * 10) {
    errors.push(`${fieldLabel}: expected dual-10x8 height ${frame * 10}px (10 rows x ${frame}px), got ${h}px`);
    return false;
  }
  if (expectedLayout === 'single' && h !== frame * 4 && h !== frame * 5) {
    errors.push(`${fieldLabel}: sprite ${w}x${h} does not match 4x8 (${frame * 4}px) or 5x8 (${frame * 5}px) grid`);
    return false;
  }
  if (!expectedLayout && h !== frame * 4 && h !== frame * 5 && h !== frame * 8 && h !== frame * 10) {
    errors.push(
      `${fieldLabel}: sprite ${w}x${h} does not match 4x8 (${frame * 4}px), 5x8 (${frame * 5}px), 8x8 (${frame * 8}px), or 10x8 (${frame * 10}px) grid`,
    );
    return false;
  }
  return true;
}

function validatePetCaptionsObject(rawCaptions, fieldLabel, errors) {
  if (rawCaptions === undefined) return;
  if (!rawCaptions || typeof rawCaptions !== 'object' || Array.isArray(rawCaptions)) {
    errors.push(`${fieldLabel} must be an object keyed by "zh-CN" and/or "en"`);
    return;
  }
  for (const [loc, dict] of Object.entries(rawCaptions)) {
    const norm = normalizeLocaleTag(loc);
    if (!norm || !ALLOWED_LOCALES.has(norm)) {
      errors.push(`${fieldLabel}: unsupported locale "${loc}" (only "zh-CN" and "en" are allowed)`);
      continue;
    }
    if (!dict || typeof dict !== 'object' || Array.isArray(dict)) {
      errors.push(`${fieldLabel}.${loc} must be an object`);
      continue;
    }
    for (const [k, v] of Object.entries(dict)) {
      if (!ALLOWED_PET_CAPTION_KEYS.has(k)) {
        errors.push(`${fieldLabel}.${loc}.${k} is not a recognized caption key`);
        continue;
      }
      if (typeof v !== 'string' || hasControlChars(v)) {
        errors.push(`${fieldLabel}.${loc}.${k} must be a plain string without control characters`);
        continue;
      }
      if (Array.from(v.trim()).length > MAX_PET_CAPTION_CHARS) {
        errors.push(`${fieldLabel}.${loc}.${k} exceeds ${MAX_PET_CAPTION_CHARS} characters`);
      }
    }
  }
}

function validateComposerPet(packDir, rawPet, errors) {
  if (rawPet === undefined || rawPet === null) return false;
  if (typeof rawPet !== 'object' || Array.isArray(rawPet)) {
    errors.push('composerPet must be an object');
    return false;
  }
  if (rawPet.version !== undefined && rawPet.version !== 1) {
    errors.push(`composerPet.version must be 1 (got ${JSON.stringify(rawPet.version)})`);
  }
  if (rawPet.name !== undefined) {
    if (typeof rawPet.name !== 'string' || hasControlChars(rawPet.name) || Array.from(rawPet.name.trim()).length > MAX_PET_NAME_CHARS) {
      errors.push(`composerPet.name must be plain text within ${MAX_PET_NAME_CHARS} characters`);
    }
  }
  const layout = rawPet.sheetLayout === undefined ? '' : String(rawPet.sheetLayout).trim().toLowerCase();
  if (layout && !['single-4x8', 'single-5x8', 'dual-8x8', 'dual-10x8'].includes(layout)) {
    errors.push(`composerPet.sheetLayout must be "single-4x8", "single-5x8", "dual-8x8", or "dual-10x8" (got "${rawPet.sheetLayout}")`);
  }
  const hasSprite = typeof rawPet.sprite === 'string' && rawPet.sprite.trim() !== '';
  const hasLight = typeof rawPet.spriteLight === 'string' && rawPet.spriteLight.trim() !== '';
  const hasDark = typeof rawPet.spriteDark === 'string' && rawPet.spriteDark.trim() !== '';
  if (!hasSprite && !hasLight && !hasDark) {
    errors.push('composerPet must specify at least one of sprite, spriteLight, or spriteDark');
  }
  const singleExpect = layout === 'single-4x8' || layout === 'single-5x8' ? layout : 'single';
  if (hasSprite) validatePetSpriteFile(packDir, rawPet.sprite, layout, 'composerPet.sprite', errors);
  if (hasLight) validatePetSpriteFile(packDir, rawPet.spriteLight, singleExpect, 'composerPet.spriteLight', errors);
  if (hasDark) validatePetSpriteFile(packDir, rawPet.spriteDark, singleExpect, 'composerPet.spriteDark', errors);

  if (rawPet.rendering !== undefined && !['pixelated', 'auto'].includes(String(rawPet.rendering).toLowerCase())) {
    errors.push(`composerPet.rendering must be "pixelated" or "auto" (got "${rawPet.rendering}")`);
  }
  if (rawPet.facing !== undefined && !['left', 'right'].includes(String(rawPet.facing).toLowerCase())) {
    errors.push(`composerPet.facing must be "left" or "right" (got "${rawPet.facing}")`);
  }
  if (rawPet.paceMode !== undefined && !['adaptive', 'steady'].includes(String(rawPet.paceMode).toLowerCase())) {
    errors.push(`composerPet.paceMode must be "adaptive" or "steady" (got "${rawPet.paceMode}")`);
  }
  if (rawPet.waitingPose !== undefined && !['walk', 'idle'].includes(String(rawPet.waitingPose).toLowerCase())) {
    errors.push(`composerPet.waitingPose must be "walk" or "idle" (got "${rawPet.waitingPose}")`);
  }
  if (rawPet.normalSpeed !== undefined) {
    if (typeof rawPet.normalSpeed !== 'number' || !Number.isFinite(rawPet.normalSpeed) || rawPet.normalSpeed < 0.25 || rawPet.normalSpeed > 1.5) {
      errors.push(`composerPet.normalSpeed must be a number in 0.25..1.5 (got ${JSON.stringify(rawPet.normalSpeed)})`);
    }
  }
  const checkIntRange = (field, lo, hi) => {
    if (rawPet[field] === undefined) return;
    if (!Number.isInteger(rawPet[field]) || rawPet[field] < lo || rawPet[field] > hi) {
      errors.push(`composerPet.${field} must be an integer in ${lo}..${hi} (got ${JSON.stringify(rawPet[field])})`);
    }
  };
  checkIntRange('displaySize', 28, 64);
  checkIntRange('narrowSize', 24, 52);
  checkIntRange('groundOffsetY', -10, 20);
  checkIntRange('poseDebounceMs', 0, 2000);

  if (rawPet.palette !== undefined) {
    if (!rawPet.palette || typeof rawPet.palette !== 'object' || Array.isArray(rawPet.palette)) {
      errors.push('composerPet.palette must be an object with light/dark keys');
    } else {
      for (const [mode, colors] of Object.entries(rawPet.palette)) {
        if (mode !== 'light' && mode !== 'dark') {
          errors.push(`composerPet.palette.${mode} is not allowed (only "light" and "dark")`);
          continue;
        }
        if (!colors || typeof colors !== 'object' || Array.isArray(colors)) {
          errors.push(`composerPet.palette.${mode} must be an object`);
          continue;
        }
        for (const [k, v] of Object.entries(colors)) {
          if (!['water', 'glint', 'paper', 'ink'].includes(k)) {
            errors.push(`composerPet.palette.${mode}.${k} is not a valid palette token`);
          } else if (v !== '' && !isOpaqueHex(v)) {
            errors.push(`composerPet.palette.${mode}.${k} must be opaque #rgb or #rrggbb (got "${v}")`);
          }
        }
      }
    }
  }

  if (rawPet.effects !== undefined) {
    if (!rawPet.effects || typeof rawPet.effects !== 'object' || Array.isArray(rawPet.effects)) {
      errors.push('composerPet.effects must be an object');
    } else {
      for (const [k, v] of Object.entries(rawPet.effects)) {
        if (!['ripple', 'bubbles', 'subagentSquad'].includes(k)) {
          errors.push(`composerPet.effects.${k} is not a supported effect flag`);
        } else if (typeof v !== 'boolean') {
          errors.push(`composerPet.effects.${k} must be a boolean`);
        }
      }
    }
  }

  const validateStationaryPoses = (rawList, fieldPrefix) => {
    if (rawList === undefined) return;
    const allowedPoses = ['think', 'walk', 'reply', 'tool', 'subagent'];
    if (!Array.isArray(rawList)) {
      errors.push(`${fieldPrefix} must be an array of pose names`);
    } else {
      for (const pose of rawList) {
        if (typeof pose !== 'string' || !allowedPoses.includes(pose.trim().toLowerCase())) {
          errors.push(`${fieldPrefix} contains unsupported pose ${JSON.stringify(pose)} (allowed: ${allowedPoses.join(', ')})`);
        }
      }
    }
  };
  validateStationaryPoses(rawPet.stationaryPoses, 'composerPet.stationaryPoses');

  validatePetCaptionsObject(rawPet.captions, 'composerPet.captions', errors);

  if (rawPet.stages !== undefined) {
    if (!Array.isArray(rawPet.stages)) {
      errors.push('composerPet.stages must be an array');
    } else if (rawPet.stages.length > MAX_PET_STAGES) {
      errors.push(`composerPet.stages supports at most ${MAX_PET_STAGES} stages (got ${rawPet.stages.length})`);
    } else {
      const seenStageIds = new Set();
      rawPet.stages.forEach((st, idx) => {
        const prefix = `composerPet.stages[${idx}]`;
        if (!st || typeof st !== 'object' || Array.isArray(st)) {
          errors.push(`${prefix} must be an object`);
          return;
        }
        const id = typeof st.id === 'string' ? st.id.trim() : '';
        if (!/^[a-z0-9_-]{1,24}$/.test(id) || id.length > MAX_PET_STAGE_ID_CHARS) {
          errors.push(`${prefix}.id must match /^[a-z0-9_-]{1,24}$/ (got ${JSON.stringify(st.id)})`);
        } else if (seenStageIds.has(id)) {
          errors.push(`${prefix}.id "${id}" is duplicated`);
        } else {
          seenStageIds.add(id);
        }
        const minTurns = st.minTurns === undefined ? 0 : st.minTurns;
        const minContextPct = st.minContextPct === undefined ? 0 : st.minContextPct;
        if (!Number.isInteger(minTurns) || minTurns < 0 || minTurns > MAX_PET_STAGE_TURNS) {
          errors.push(`${prefix}.minTurns must be an integer in 0..${MAX_PET_STAGE_TURNS} (got ${JSON.stringify(st.minTurns)})`);
        }
        if (!Number.isInteger(minContextPct) || minContextPct < 0 || minContextPct > 100) {
          errors.push(`${prefix}.minContextPct must be an integer in 0..100 (got ${JSON.stringify(st.minContextPct)})`);
        }
        if (minTurns <= 0 && minContextPct <= 0) {
          errors.push(`${prefix} must set a positive minTurns or minContextPct`);
        }
        const stLayout = st.sheetLayout === undefined ? '' : String(st.sheetLayout).trim().toLowerCase();
        if (stLayout && !['single-4x8', 'single-5x8', 'dual-8x8', 'dual-10x8'].includes(stLayout)) {
          errors.push(`${prefix}.sheetLayout must be "single-4x8", "single-5x8", "dual-8x8", or "dual-10x8" (got "${st.sheetLayout}")`);
        }
        const stHasSprite = typeof st.sprite === 'string' && st.sprite.trim() !== '';
        const stHasLight = typeof st.spriteLight === 'string' && st.spriteLight.trim() !== '';
        const stHasDark = typeof st.spriteDark === 'string' && st.spriteDark.trim() !== '';
        if (!stHasSprite && !stHasLight && !stHasDark) {
          errors.push(`${prefix} must specify at least one of sprite, spriteLight, or spriteDark`);
        }
        const stSingleExpect = stLayout === 'single-4x8' || stLayout === 'single-5x8' ? stLayout : 'single';
        if (stHasSprite) validatePetSpriteFile(packDir, st.sprite, stLayout, `${prefix}.sprite`, errors);
        if (stHasLight) validatePetSpriteFile(packDir, st.spriteLight, stSingleExpect, `${prefix}.spriteLight`, errors);
        if (stHasDark) validatePetSpriteFile(packDir, st.spriteDark, stSingleExpect, `${prefix}.spriteDark`, errors);
        if (st.rendering !== undefined && !['pixelated', 'auto'].includes(String(st.rendering).toLowerCase())) {
          errors.push(`${prefix}.rendering must be "pixelated" or "auto" (got "${st.rendering}")`);
        }
        if (st.facing !== undefined && !['left', 'right'].includes(String(st.facing).toLowerCase())) {
          errors.push(`${prefix}.facing must be "left" or "right" (got "${st.facing}")`);
        }
        for (const [f, lo, hi] of [['displaySize', 28, 64], ['narrowSize', 24, 52], ['groundOffsetY', -10, 20]]) {
          if (st[f] !== undefined && (!Number.isInteger(st[f]) || st[f] < lo || st[f] > hi)) {
            errors.push(`${prefix}.${f} must be an integer in ${lo}..${hi} (got ${JSON.stringify(st[f])})`);
          }
        }
        validateStationaryPoses(st.stationaryPoses, `${prefix}.stationaryPoses`);
        validatePetCaptionsObject(st.captions, `${prefix}.captions`, errors);
      });
    }
  }
  return true;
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

function collectPackFiles(packDir, overrides = new Map()) {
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
        const data = overrides.has(rel) ? overrides.get(rel) : fs.readFileSync(full);
        files.push({ relPath: rel, data });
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

function resolveAuthor(manifest, meta, dirAuthor) {
  const rawAuthor = manifest.author;
  const name =
    (typeof rawAuthor === 'string' ? rawAuthor : rawAuthor?.name) ||
    meta.author_name ||
    dirAuthor ||
    'Community';
  const rawUrl =
    (typeof rawAuthor === 'object' && rawAuthor?.url) ||
    meta.author_url ||
    '';
  const explicitGh = (typeof rawAuthor === 'object' && rawAuthor?.github) || meta.author_github || '';
  const github = extractGitHubHandle(rawUrl, explicitGh);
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

/**
 * 计算确定性作者唯一键（用于联合 ID 与创作者榜归属，避免同名但不同出处的作者碰撞）。
 */
function resolveAuthorKey(author, dirAuthor) {
  if (author.github) {
    return author.github.toLowerCase();
  }
  if (dirAuthor) {
    return sanitizeSlugSegment(dirAuthor, 39) || 'community';
  }
  if (author.url) {
    try {
      const u = new URL(author.url);
      const norm = `${u.hostname.toLowerCase()}${u.pathname.replace(/\/+$/, '').toLowerCase()}`;
      const slug = sanitizeSlugSegment(norm, 24);
      const hash = sha256Hex(norm).slice(0, 6);
      return slug ? `${slug}-${hash}` : `url-${hash}`;
    } catch {
      // 回退到作者名
    }
  }
  const cleanName = String(author.name || '').trim().toLowerCase();
  if (!cleanName) return 'community';
  const slug = sanitizeSlugSegment(cleanName, 24);
  const hash = sha256Hex(cleanName).slice(0, 6);
  return slug ? `${slug}-${hash}` : `author-${hash}`;
}

/**
 * 联合 (authorKey, slug) 生成文件系统、URL、.agtheme 与 Antigravity 插件目录均安全且数学上防撞的唯一 ID。
 * 格式：<slug>-<8位sha256指纹>（总长 <= 63，全小写 [a-z0-9-]）。
 */
function buildCanonicalIdentity(authorKey, slug) {
  const uid = `${authorKey}/${slug}`;
  const fingerprint = sha256Hex(`${authorKey}\0${slug}`).slice(0, 8);
  const maxSlugLen = 63 - 1 - fingerprint.length; // 54
  const trimmedSlug = slug.slice(0, maxSlugLen).replace(/-+$/g, '') || 'theme';
  const installId = `${trimmedSlug}-${fingerprint}`;
  const legacyId = OFFICIAL_AUTHOR_KEYS.has(authorKey) && LEGACY_FLAT_SLUGS.has(slug) ? slug : '';
  return { uid, fingerprint, installId, legacyId };
}

function makeScopedVariantId(rawId, fingerprint) {
  const suffix = `-${fingerprint}`;
  const cleaned = String(rawId || '').trim();
  if (cleaned.toLowerCase().endsWith(suffix)) {
    return cleaned;
  }
  return `${cleaned}${suffix}`;
}

/**
 * 扫描 themes/，统一采用两层作者命名空间布局：
 *   themes/<author-handle>/<theme-slug>/
 * 若检测到单层平铺主题（themes/<theme-slug>/plugin.json），仍作为候选返回并在校验阶段报错拒绝。
 */
function discoverThemeCandidates() {
  const candidates = [];
  const topDirs = fs
    .readdirSync(THEMES_ROOT)
    .filter((d) => !d.startsWith('.') && fs.statSync(path.join(THEMES_ROOT, d)).isDirectory())
    .sort();

  const isPackDir = (dir) =>
    fs.existsSync(path.join(dir, 'plugin.json')) ||
    (fs.existsSync(path.join(dir, 'themes')) && fs.statSync(path.join(dir, 'themes')).isDirectory());

  for (const topName of topDirs) {
    const topPath = path.join(THEMES_ROOT, topName);
    if (isPackDir(topPath)) {
      candidates.push({
        packDir: topPath,
        sourcePath: `themes/${topName}`,
        slug: topName,
        dirAuthor: '',
        isLegacyFlat: true,
      });
      continue;
    }
    const nestedDirs = fs
      .readdirSync(topPath)
      .filter((d) => !d.startsWith('.') && fs.statSync(path.join(topPath, d)).isDirectory())
      .sort();
    for (const slug of nestedDirs) {
      const nestedPath = path.join(topPath, slug);
      if (!isPackDir(nestedPath)) continue;
      candidates.push({
        packDir: nestedPath,
        sourcePath: `themes/${topName}/${slug}`,
        slug,
        dirAuthor: topName,
        isLegacyFlat: false,
      });
    }
  }

  candidates.sort((a, b) => {
    const ia = OFFICIAL_AUTHOR_KEYS.has(a.dirAuthor.toLowerCase()) ? FEATURED_ORDER.indexOf(a.slug) : -1;
    const ib = OFFICIAL_AUTHOR_KEYS.has(b.dirAuthor.toLowerCase()) ? FEATURED_ORDER.indexOf(b.slug) : -1;
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.sourcePath.localeCompare(b.sourcePath);
  });
  return candidates;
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

async function fetchStudioThemeStats() {
  const empty = { themes: new Map(), recentInstalls: new Map(), reactions: new Map() };
  if (SKIP_STATS || !STUDIO_STATS_URL || ['off', 'none', 'false', '0'].includes(STUDIO_STATS_URL.toLowerCase())) {
    return empty;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(STUDIO_STATS_URL, {
      signal: controller.signal,
      headers: { 'User-Agent': 'antigravity-themes-registry-builder' },
    });
    if (!resp.ok) return empty;
    const payload = await resp.json();
    const fillCountMap = (rows, target) => {
      if (!rows || typeof rows !== 'object') return;
      for (const [uid, count] of Object.entries(rows)) {
        const total = Number(count || 0);
        if (Number.isFinite(total) && total > 0) {
          target.set(String(uid).trim().toLowerCase(), Math.round(total));
        }
      }
    };
    fillCountMap(payload?.themes, empty.themes);
    fillCountMap(payload?.recent_installs, empty.recentInstalls);
    if (payload?.reactions && typeof payload.reactions === 'object') {
      for (const [uid, row] of Object.entries(payload.reactions)) {
        const likes = Math.max(0, Math.round(Number(row?.likes || 0)));
        const favorites = Math.max(0, Math.round(Number(row?.favorites || 0)));
        if (likes > 0 || favorites > 0) {
          empty.reactions.set(String(uid).trim().toLowerCase(), { likes, favorites });
        }
      }
    }
  } catch {
    // 实时统计接口不可达时静默降级，不阻断索引构建
  } finally {
    clearTimeout(timer);
  }
  return empty;
}

function readExistingRegistryTimestamps() {
  const out = new Map();
  if (!fs.existsSync(REGISTRY_PATH)) return out;
  try {
    const prev = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    for (const row of prev?.themes || []) {
      const uid = String(row?.uid || '').trim().toLowerCase();
      if (!uid) continue;
      out.set(uid, {
        publishedAt: normalizeIsoTimestamp(row?.published_at),
        updatedAt: normalizeIsoTimestamp(row?.updated_at),
      });
    }
  } catch {
    // 忽略旧索引读取异常
  }
  return out;
}

function normalizeIsoTimestamp(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  const ms = Date.parse(text);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : '';
}

function runGitTimestamp(args) {
  try {
    const out = execFileSync('git', ['-C', REPO_ROOT, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.trim().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function resolveThemeTimestamps(sourcePath, existingMeta, fallbackNowIso) {
  const relManifest = `${sourcePath}/plugin.json`;
  const addedLines = runGitTimestamp(['log', '--follow', '--diff-filter=A', '--format=%cI', '--', relManifest]);
  const gitPublished = normalizeIsoTimestamp(addedLines.at(-1) || '');
  const updatedLines = runGitTimestamp(['log', '-1', '--format=%cI', '--', sourcePath]);
  const gitUpdated = normalizeIsoTimestamp(updatedLines[0] || '');

  let publishedAt = gitPublished || existingMeta?.publishedAt || fallbackNowIso;
  if (existingMeta?.publishedAt && gitPublished && Date.parse(existingMeta.publishedAt) < Date.parse(gitPublished)) {
    publishedAt = existingMeta.publishedAt;
  }
  let updatedAt = gitUpdated || existingMeta?.updatedAt || publishedAt;
  if (Date.parse(updatedAt) < Date.parse(publishedAt)) {
    updatedAt = publishedAt;
  }
  return { publishedAt, updatedAt };
}

function buildContributorsLeaderboard(themes) {
  const buckets = new Map();
  for (const theme of themes) {
    const author = theme.author || {};
    const key = theme.author_key || (author.github || author.name || 'community').toLowerCase();
    let bucket = buckets.get(key);
    if (!bucket) {
      const isOfficial =
        OFFICIAL_AUTHOR_KEYS.has(key.toLowerCase()) ||
        (author.github && OFFICIAL_AUTHOR_KEYS.has(author.github.toLowerCase()));
      bucket = {
        id: key,
        name: author.name || 'Community',
        github: author.github || '',
        url: author.url || '',
        avatar_url: author.avatar || '',
        is_official: Boolean(isOfficial),
        dual_count: 0,
        pet_count: 0,
        downloads: 0,
        likes: 0,
        favorites: 0,
        themeSet: new Set(),
        themes: [],
      };
      buckets.set(key, bucket);
    }
    if (!bucket.url && author.url) bucket.url = author.url;
    if (!bucket.avatar_url && author.avatar) bucket.avatar_url = author.avatar;
    if (!bucket.github && author.github) bucket.github = author.github;
    if (bucket.themeSet.has(theme.id)) continue;
    bucket.themeSet.add(theme.id);
    if (theme.has_light && theme.has_dark) bucket.dual_count += 1;
    if (theme.has_composer_pet) bucket.pet_count += 1;
    bucket.downloads += Number(theme.downloads || 0);
    bucket.likes += Number(theme.likes || 0);
    bucket.favorites += Number(theme.favorites || 0);
    bucket.themes.push(theme.id);
  }

  const list = Array.from(buckets.values()).map((b) => ({
    rank: 0,
    community_rank: 0,
    is_official: b.is_official,
    id: b.id,
    name: b.name,
    github: b.github,
    url: b.url,
    avatar_url: b.avatar_url,
    theme_count: b.themes.length,
    downloads: b.downloads,
    likes: b.likes,
    favorites: b.favorites,
    score:
      b.themes.length * 100 +
      b.dual_count * 25 +
      b.pet_count * 35 +
      b.downloads +
      b.likes * 3 +
      b.favorites * 2,
    themes: b.themes,
  }));

  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.downloads !== a.downloads) return b.downloads - a.downloads;
    if (b.likes !== a.likes) return b.likes - a.likes;
    if (b.theme_count !== a.theme_count) return b.theme_count - a.theme_count;
    return a.name.localeCompare(b.name);
  });

  let communityCursor = 0;
  list.forEach((item, idx) => {
    item.rank = idx + 1;
    if (!item.is_official) {
      communityCursor += 1;
      item.community_rank = communityCursor;
    }
  });
  return list;
}

function parseThemeCandidate(candidate, downloadStats, studioStats, existingTimestamps, fallbackNowIso) {
  const { packDir, sourcePath, slug, dirAuthor, isLegacyFlat } = candidate;
  const errors = [];
  if (isLegacyFlat || !dirAuthor) {
    errors.push(
      `Flat theme directory "${sourcePath}" is not allowed; move it under "themes/<github-handle>/${slug}/"`,
    );
  }
  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) {
    errors.push(`Theme directory slug "${slug}" must be kebab-case lowercase (2..63 chars)`);
  }
  if (dirAuthor && !/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(dirAuthor)) {
    errors.push(`Author namespace directory "${dirAuthor}" must be lowercase alphanumeric/hyphen (1..39 chars)`);
  }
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
  const rawVersion = String(manifest.version || '1.0.0').trim().replace(/^v/i, '');
  if (!/^\d+\.\d+(?:\.\d+)?(?:-[0-9a-zA-Z.-]+)?$/.test(rawVersion)) {
    errors.push(`Invalid plugin.json version "${manifest.version}" (expected SemVer like 1.0.0)`);
  }
  manifest.version = rawVersion;

  let meta = {};
  const metaPath = path.join(packDir, 'meta.json');
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch (e) {
      errors.push(`Invalid meta.json: ${e.message}`);
    }
  }

  const authorObj = resolveAuthor(manifest, meta, dirAuthor);
  if (dirAuthor) {
    if (!authorObj.github) {
      errors.push(
        `Community theme under "themes/${dirAuthor}/${slug}" must set plugin.json author.url to "https://github.com/${dirAuthor}"`,
      );
    } else if (authorObj.github.toLowerCase() !== dirAuthor.toLowerCase()) {
      errors.push(
        `Author directory "${dirAuthor}" does not match author GitHub handle "${authorObj.github}"`,
      );
    }
  }
  const authorKey = resolveAuthorKey(authorObj, dirAuthor);
  const identity = buildCanonicalIdentity(authorKey, slug);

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
  const variantDocs = [];
  const seenIds = new Set();
  let coverRel = '';
  let coverRendering = 'auto';
  let coverBg = '';
  let coverLightRel = '';
  let coverLightBg = '';
  let coverDarkRel = '';
  let coverDarkBg = '';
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
    const rawVariantId = String(doc.id || fileName.replace(/\.jsonc?$/i, '')).trim();
    const label = String(doc.label || rawVariantId).trim();
    if (seenIds.has(rawVariantId.toLowerCase())) {
      errors.push(`Duplicate variant id "${rawVariantId}" in ${fileName}`);
      continue;
    }
    seenIds.add(rawVariantId.toLowerCase());
    if (isReservedLabel(label, mode)) {
      errors.push(`Variant label "${label}" (${mode}) collides with a reserved Antigravity preset name`);
    }

    const seeds = doc.seeds || {};
    let hasCoreSeeds = true;
    for (const reqKey of ['background', 'foreground', 'primary']) {
      if (!isOpaqueHex(seeds[reqKey])) {
        errors.push(`${fileName}: seeds.${reqKey} must be opaque #rgb or #rrggbb`);
        hasCoreSeeds = false;
      }
    }
    if (hasCoreSeeds) {
      const fgBg = computeContrastRatio(seeds.foreground, seeds.background);
      if (fgBg !== null && fgBg < 4.5) {
        errors.push(`${fileName}: WCAG AA contrast failed for foreground/background (${fgBg.toFixed(2)}:1 < 4.5:1)`);
      }
      if (isOpaqueHex(seeds.card)) {
        const fgCard = computeContrastRatio(seeds.foreground, seeds.card);
        if (fgCard !== null && fgCard < 4.5) {
          errors.push(`${fileName}: WCAG AA contrast failed for foreground/card (${fgCard.toFixed(2)}:1 < 4.5:1)`);
        }
      }
      if (isOpaqueHex(seeds.primaryForeground)) {
        const btnRatio = computeContrastRatio(seeds.primaryForeground, seeds.primary);
        if (btnRatio !== null && btnRatio < 4.5) {
          errors.push(`${fileName}: WCAG AA contrast failed for primaryForeground/primary (${btnRatio.toFixed(2)}:1 < 4.5:1)`);
        }
      }
      if (isOpaqueHex(doc.syntax?.comment)) {
        const cmtRatio = computeContrastRatio(doc.syntax.comment, seeds.background);
        if (cmtRatio !== null && cmtRatio < 3.0) {
          errors.push(`${fileName}: syntax.comment contrast too low (${cmtRatio.toFixed(2)}:1 < 3.0:1)`);
        }
      }
    }

    const wp = doc.wallpapers || {};
    let variantHomeSrc = '';
    let variantRendering = 'auto';
    let variantHasWP = false;
    const wallpaperFiles = [];
    for (const slot of ['home', 'chat', 'chatColumn']) {
      if (wp[slot]?.src) {
        const valid = validateWallpaper(packDir, wp[slot].src, errors);
        if (valid) {
          variantHasWP = true;
          hasWallpaper = true;
          wallpaperFiles.push({ slot, src: valid.normalized, ext: valid.ext, size: valid.size });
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

    if (mode === 'light' && variantHomeSrc && !coverLightRel) {
      coverLightRel = `${sourcePath}/${variantHomeSrc}`;
      coverLightBg = preview.background;
    } else if (mode === 'dark' && variantHomeSrc && !coverDarkRel) {
      coverDarkRel = `${sourcePath}/${variantHomeSrc}`;
      coverDarkBg = preview.background;
    }

    if ((!coverRel && variantHomeSrc) || (mode === 'light' && variantHomeSrc)) {
      coverRel = `${sourcePath}/${variantHomeSrc}`;
      coverRendering = variantRendering;
      coverBg = preview.background;
    } else if (!coverBg) {
      coverBg = preview.background;
    }

    const scopedId = makeScopedVariantId(rawVariantId, identity.fingerprint);
    variantDocs.push({ fileName, doc, rawVariantId, scopedId, mode, label, wallpaperFiles });
    variants.push({
      id: scopedId,
      label,
      label_zh: meta.label_zh || '',
      mode,
      has_wallpaper: variantHasWP,
      preview,
    });
  }

  if (!hasLight || !hasDark) {
    const missing = !hasLight && !hasDark ? 'light and dark' : (!hasLight ? 'light' : 'dark');
    errors.push(`Theme must provide both light and dark modes (missing ${missing} variant)`);
  }

  const hasComposerPet = validateComposerPet(packDir, manifest.composerPet, errors);
  const i18n = buildNormalizedPackI18n(manifest, meta, variants, slug, errors);
  if (errors.length > 0) return { errors };

  const repoUrl =
    typeof manifest.repository === 'string'
      ? manifest.repository
      : manifest.repository?.url || REPO_URL;

  const currentDl = downloadStats.get(identity.installId.toLowerCase()) || 0;
  const legacyDl =
    identity.legacyId && identity.legacyId.toLowerCase() !== identity.installId.toLowerCase()
      ? downloadStats.get(identity.legacyId.toLowerCase()) || 0
      : 0;
  const uidLower = identity.uid.toLowerCase();
  const studioDl = studioStats.themes.get(uidLower) || 0;
  const downloads = Math.max(currentDl + legacyDl, studioDl);
  const recentDownloads = studioStats.recentInstalls.get(uidLower) || 0;
  const react = studioStats.reactions.get(uidLower) || { likes: 0, favorites: 0 };
  const { publishedAt, updatedAt } = resolveThemeTimestamps(
    sourcePath,
    existingTimestamps.get(uidLower),
    fallbackNowIso,
  );

  return {
    errors: [],
    parsed: {
      candidate,
      manifest,
      meta,
      i18n,
      authorObj,
      authorKey,
      identity,
      variantDocs,
      variants,
      hasLight,
      hasDark,
      hasWallpaper,
      hasComposerPet,
      coverRel,
      coverRendering,
      coverBg,
      coverLightRel,
      coverLightBg,
      coverDarkRel,
      coverDarkBg,
      repoUrl,
      downloads,
      recentDownloads,
      likes: react.likes,
      favorites: react.favorites,
      publishedAt,
      updatedAt,
    },
  };
}

/**
 * 若不同主题包在同一明暗模式下使用了相同的宿主下拉框 label（覆盖全部已声明语种），
 * 为碰撞项追加作者后缀，避免在 Antigravity App 下拉框内被宿主合并覆盖。
 */
function disambiguateCollidingLabels(parsedPacks) {
  const ownersByLocale = new Map();
  const addOwner = (locale, key, uid) => {
    if (!key) return;
    let map = ownersByLocale.get(locale);
    if (!map) {
      map = new Map();
      ownersByLocale.set(locale, map);
    }
    let set = map.get(key);
    if (!set) {
      set = new Set();
      map.set(key, set);
    }
    set.add(uid);
  };

  for (const p of parsedPacks) {
    for (const v of p.variants) {
      addOwner('en', `${v.mode}:${v.label.trim().toLowerCase()}`, p.identity.uid);
      for (const locale of Object.keys(p.i18n || {})) {
        if (locale === 'en') continue;
        const lbl = getLocaleVariantLabel(p.i18n, locale, v.mode);
        if (lbl) addOwner(locale, `${v.mode}:${lbl.toLowerCase()}`, p.identity.uid);
      }
    }
  }

  for (const p of parsedPacks) {
    const suffix = p.authorObj.github ? `(@${p.authorObj.github})` : `(${p.authorObj.name})`;
    p.variants.forEach((v, idx) => {
      const enKey = `${v.mode}:${v.label.trim().toLowerCase()}`;
      if ((ownersByLocale.get('en')?.get(enKey)?.size || 0) > 1) {
        v.label = `${v.label} ${suffix}`;
        p.variantDocs[idx].label = v.label;
        if (p.i18n.en) {
          p.i18n.en.labels = { ...(p.i18n.en.labels || {}), [v.mode]: v.label };
        }
      }
      for (const locale of Object.keys(p.i18n || {})) {
        if (locale === 'en') continue;
        const lbl = getLocaleVariantLabel(p.i18n, locale, v.mode);
        if (!lbl) continue;
        const locKey = `${v.mode}:${lbl.toLowerCase()}`;
        if ((ownersByLocale.get(locale)?.get(locKey)?.size || 0) > 1) {
          const nextLbl = `${lbl} ${suffix}`;
          p.i18n[locale].labels = { ...(p.i18n[locale].labels || {}), [v.mode]: nextLbl };
          if (locale === 'zh-CN') v.label_zh = nextLbl;
        }
      }
      if (!v.label_zh) {
        v.label_zh = getLocaleVariantLabel(p.i18n, 'zh-CN', v.mode);
      }
    });
  }
}

function finalizeThemePack(parsed) {
  const {
    candidate,
    manifest,
    meta,
    i18n,
    authorObj,
    authorKey,
    identity,
    variantDocs,
    variants,
    hasLight,
    hasDark,
    hasWallpaper,
    hasComposerPet,
    coverRel,
    coverRendering,
    coverBg,
    coverLightRel,
    coverLightBg,
    coverDarkRel,
    coverDarkBg,
    repoUrl,
    downloads,
    recentDownloads,
    likes,
    favorites,
    publishedAt,
    updatedAt,
  } = parsed;

  const canonicalDisplayEn = i18n.en?.displayName || manifest.displayName || candidate.slug;
  const canonicalDescEn = i18n.en?.description || manifest.description || '';
  const canonicalDisplayZh = i18n['zh-CN']?.displayName || '';
  const canonicalDescZh = i18n['zh-CN']?.description || '';

  // 在打包产物内部注入规范化唯一标识与完整多语言 i18n 字典（不修改仓库源文件），
  // 确保安装到 ~/.gemini/config/plugins/ 后既零覆盖，又支持离线随 Studio 切换任意语言。
  const packagedManifest = {
    ...manifest,
    name: identity.installId,
    displayName: canonicalDisplayEn,
    description: canonicalDescEn,
    studioUid: identity.uid,
    studioSlug: candidate.slug,
    tags: Array.isArray(meta.tags) ? meta.tags : Array.isArray(manifest.tags) ? manifest.tags : [],
    i18n,
  };
  const overrides = new Map();
  overrides.set('plugin.json', Buffer.from(`${JSON.stringify(packagedManifest, null, 2)}\n`, 'utf8'));
  for (const vd of variantDocs) {
    const nextDoc = { ...vd.doc, id: vd.scopedId, label: vd.label };
    overrides.set(`themes/${vd.fileName}`, Buffer.from(`${JSON.stringify(nextDoc, null, 2)}\n`, 'utf8'));
  }

  const packFiles = collectPackFiles(candidate.packDir, overrides);
  const zipBuf = buildDeterministicZip(packFiles);
  if (zipBuf.length > MAX_ARCHIVE_BYTES) {
    return { errors: [`Archive exceeds ${MAX_ARCHIVE_BYTES} bytes (${zipBuf.length})`] };
  }
  const sha256 = sha256Hex(zipBuf);

  if (!CHECK_ONLY) {
    fs.mkdirSync(DIST_ROOT, { recursive: true });
    fs.writeFileSync(path.join(DIST_ROOT, `${identity.installId}.agtheme`), zipBuf);
  }

  // 主索引内联 en + zh-CN（高频零额外请求），其余语种输出到独立静态语言包 i18n/<locale>.json 按需拉取
  const inlineI18n = {};
  for (const locale of Object.keys(i18n)) {
    if (INLINE_REGISTRY_LOCALES.has(locale)) {
      inlineI18n[locale] = i18n[locale];
    }
  }

  const entry = {
    id: identity.installId,
    uid: identity.uid,
    slug: candidate.slug,
    ...(identity.legacyId ? { legacy_id: identity.legacyId } : {}),
    author_key: authorKey,
    source_path: candidate.sourcePath,
    name: identity.installId,
    display_name: canonicalDisplayEn,
    display_name_zh: canonicalDisplayZh,
    description: canonicalDescEn,
    description_zh: canonicalDescZh,
    i18n: inlineI18n,
    version: manifest.version || '1.0.0',
    author: authorObj,
    homepage: manifest.homepage || `${REPO_URL}/tree/main/${candidate.sourcePath}`,
    repository: repoUrl,
    tags: Array.isArray(meta.tags) ? meta.tags : Array.isArray(manifest.tags) ? manifest.tags : [],
    has_light: hasLight,
    has_dark: hasDark,
    has_wallpaper: hasWallpaper,
    has_composer_pet: Boolean(hasComposerPet),
    cover_path: coverRel,
    cover_rendering: coverRendering,
    cover_background: coverBg,
    ...(coverLightRel ? { cover_light_path: coverLightRel, cover_light_background: coverLightBg } : {}),
    ...(coverDarkRel ? { cover_dark_path: coverDarkRel, cover_dark_background: coverDarkBg } : {}),
    archive_path: `dist/${identity.installId}.agtheme`,
    sha256,
    size_bytes: zipBuf.length,
    downloads,
    ...(recentDownloads > 0 ? { recent_downloads: recentDownloads } : {}),
    ...(likes > 0 ? { likes } : {}),
    ...(favorites > 0 ? { favorites } : {}),
    published_at: publishedAt,
    updated_at: updatedAt,
    variants,
  };
  return { errors: [], entry, fullI18n: i18n };
}

/** 按语种聚合所有主题的静态语言补丁并写出至 i18n/<locale>.json，供客户端按需拉取。 */
function buildLocalePatchFiles(finalizedPacks) {
  const byLocale = new Map();
  for (const pack of finalizedPacks) {
    const uid = pack.entry.uid;
    const fullI18n = pack.fullI18n || {};
    for (const [locale, entry] of Object.entries(fullI18n)) {
      if (locale === 'en') continue;
      let bucket = byLocale.get(locale);
      if (!bucket) {
        bucket = {};
        byLocale.set(locale, bucket);
      }
      bucket[uid] = entry;
    }
  }
  const locales = Array.from(byLocale.keys()).sort();
  if (!CHECK_ONLY) {
    fs.mkdirSync(I18N_ROOT, { recursive: true });
    const activeFiles = new Set(locales.map((loc) => `${loc}.json`));
    for (const existing of fs.readdirSync(I18N_ROOT)) {
      if (existing.endsWith('.json') && !activeFiles.has(existing)) {
        fs.unlinkSync(path.join(I18N_ROOT, existing));
      }
    }
    const generatedAt = new Date().toISOString();
    for (const locale of locales) {
      const sortedThemes = {};
      const bucket = byLocale.get(locale);
      for (const uid of Object.keys(bucket).sort()) {
        sortedThemes[uid] = bucket[uid];
      }
      const doc = {
        schema_version: 1,
        locale,
        generated_at: generatedAt,
        themes: sortedThemes,
      };
      fs.writeFileSync(path.join(I18N_ROOT, `${locale}.json`), `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
    }
  }
  return locales;
}

async function main() {
  if (!fs.existsSync(THEMES_ROOT)) {
    console.error('Missing themes/ directory');
    process.exit(1);
  }
  const [downloadStats, studioStats] = await Promise.all([
    fetchJsDelivrDownloads(),
    fetchStudioThemeStats(),
  ]);
  const candidates = discoverThemeCandidates();

  const parsedPacks = [];
  const seenUids = new Map();
  const seenIds = new Map();
  const failureEntries = [];
  let hasFailure = false;

  const readChangedFiles = () => {
    if (CHANGED_FILES_FILE && fs.existsSync(CHANGED_FILES_FILE)) {
      return fs.readFileSync(CHANGED_FILES_FILE, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    }
    return CHANGED_FILES_ARG
      ? CHANGED_FILES_ARG.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
      : [];
  };
  const guardMarkdown =
    GUARD_REPORT_PATH && fs.existsSync(GUARD_REPORT_PATH)
      ? fs.readFileSync(GUARD_REPORT_PATH, 'utf8').trim()
      : '';

  const emitFailureReportAndExit = () => {
    if (PR_REPORT_PATH) {
      const md = buildPrPreviewMarkdown([], readChangedFiles(), {
        headRepo: HEAD_REPO_ARG,
        headSha: HEAD_SHA_ARG,
        guardMarkdown,
        guardFailed: GUARD_FAILED,
        failureEntries,
      });
      writePrReportFile(path.resolve(PR_REPORT_PATH), md);
      console.log(`Wrote PR failure report to ${PR_REPORT_PATH}.`);
    }
    process.exit(1);
  };

  const existingTimestamps = readExistingRegistryTimestamps();
  const fallbackNowIso = new Date().toISOString();
  for (const candidate of candidates) {
    const res = parseThemeCandidate(candidate, downloadStats, studioStats, existingTimestamps, fallbackNowIso);
    if (res.errors.length > 0) {
      hasFailure = true;
      failureEntries.push({ sourcePath: candidate.sourcePath, errors: res.errors });
      console.error(`✗ ${candidate.sourcePath}:`);
      for (const err of res.errors) console.error(`  - ${err}`);
      continue;
    }
    const { uid, installId } = res.parsed.identity;
    if (seenUids.has(uid)) {
      hasFailure = true;
      const msg = `duplicate theme uid "${uid}" (already defined by ${seenUids.get(uid)})`;
      failureEntries.push({ sourcePath: candidate.sourcePath, errors: [msg] });
      console.error(`✗ ${candidate.sourcePath}: ${msg}`);
      continue;
    }
    if (seenIds.has(installId)) {
      hasFailure = true;
      const msg = `duplicate install id "${installId}" (already defined by ${seenIds.get(installId)})`;
      failureEntries.push({ sourcePath: candidate.sourcePath, errors: [msg] });
      console.error(`✗ ${candidate.sourcePath}: ${msg}`);
      continue;
    }
    seenUids.set(uid, candidate.sourcePath);
    seenIds.set(installId, candidate.sourcePath);
    parsedPacks.push(res.parsed);
  }

  if (hasFailure) {
    emitFailureReportAndExit();
  }

  disambiguateCollidingLabels(parsedPacks);

  const themes = [];
  const finalizedPacks = [];
  for (const parsed of parsedPacks) {
    const res = finalizeThemePack(parsed);
    if (res.errors.length > 0) {
      hasFailure = true;
      failureEntries.push({ sourcePath: parsed.candidate.sourcePath, errors: res.errors });
      console.error(`✗ ${parsed.candidate.sourcePath}:`);
      for (const err of res.errors) console.error(`  - ${err}`);
      continue;
    }
    themes.push(res.entry);
    finalizedPacks.push({ ...parsed, entry: res.entry, fullI18n: res.fullI18n });
    console.log(
      `✓ ${res.entry.uid} -> ${res.entry.id} (${res.entry.variants.length} variant${res.entry.variants.length > 1 ? 's' : ''}${res.entry.has_composer_pet ? ', pet' : ''}, ${(res.entry.size_bytes / 1024).toFixed(1)} KB, sha256=${res.entry.sha256.slice(0, 12)})`,
    );
  }

  if (hasFailure) {
    emitFailureReportAndExit();
  }

  const availableLocales = buildLocalePatchFiles(finalizedPacks);
  const contributors = buildContributorsLeaderboard(themes);

  if (PR_REPORT_PATH) {
    const md = buildPrPreviewMarkdown(finalizedPacks, readChangedFiles(), {
      headRepo: HEAD_REPO_ARG,
      headSha: HEAD_SHA_ARG,
      guardMarkdown,
      guardFailed: GUARD_FAILED,
    });
    writePrReportFile(path.resolve(PR_REPORT_PATH), md);
    console.log(`Wrote PR preview report to ${PR_REPORT_PATH}.`);
  }

  if (!CHECK_ONLY) {
    fs.mkdirSync(DIST_ROOT, { recursive: true });
    const activeSet = new Set(themes.map((t) => `${t.id}.agtheme`));
    for (const f of fs.readdirSync(DIST_ROOT)) {
      if (f.endsWith('.agtheme') && !activeSet.has(f)) {
        fs.unlinkSync(path.join(DIST_ROOT, f));
      }
    }
    const registry = {
      schema_version: 2,
      generated_at: new Date().toISOString(),
      repository: REPO_URL,
      available_locales: availableLocales,
      contributors,
      themes,
    };
    fs.writeFileSync(REGISTRY_PATH, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
    console.log(`\nWrote registry.json (schema v2) with ${themes.length} themes, ${contributors.length} contributors, and ${availableLocales.length} locale pack(s): ${availableLocales.join(', ') || 'none'}.`);

    if (!SKIP_README) {
      const updatedFiles = [];
      for (const targetPath of [README_PATH, README_ZH_PATH]) {
        if (updateReadmeSections(targetPath, { themes, contributors, submitUrl: SUBMIT_URL, siteUrl: SITE_URL })) {
          updatedFiles.push(path.basename(targetPath));
        }
      }
      if (updatedFiles.length > 0) {
        console.log(`Updated ${updatedFiles.join(', ')} creator wall, hot rankings, and gallery.`);
      }
    }
  } else {
    console.log(`\nValidated ${themes.length} themes and ${contributors.length} contributors (check-only mode).`);
  }
}

await main();
