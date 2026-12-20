import fs from 'node:fs';
import path from 'node:path';

export const OFFICIAL_AUTHOR_KEYS = new Set(['yuzhiqiang1993']);

function escapeMd(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n+/g, ' ')
    .trim();
}

function escapeHtmlAttr(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatCount(n) {
  const num = Number(n || 0);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 10000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString('en-US');
}

function rankMedal(rank) {
  if (rank === 1) return '🥇 #1';
  if (rank === 2) return '🥈 #2';
  if (rank === 3) return '🥉 #3';
  return `#${rank}`;
}

function authorLabel(author, asHtml = false) {
  const gh = author?.github;
  const name = author?.name || gh || 'Community';
  const url = author?.url || (gh ? `https://github.com/${gh}` : '');
  const display = gh ? `@${gh}` : name;
  if (asHtml) {
    return url ? `<a href="${escapeHtmlAttr(url)}">${escapeMd(display)}</a>` : escapeMd(display);
  }
  return url ? `[${escapeMd(display)}](${url})` : escapeMd(display);
}

function modeText(theme, lang) {
  if (theme.has_light && theme.has_dark) return lang === 'zh' ? '日夜双模式' : 'Light & Dark';
  if (theme.has_light) return lang === 'zh' ? '浅色' : 'Light';
  return lang === 'zh' ? '暗色' : 'Dark';
}

function swatchImg(hex) {
  const clean = String(hex || '#0284c7').replace(/^#/, '').slice(0, 6);
  const safe = /^[0-9a-f]{6}$/i.test(clean) ? clean : '0284c7';
  return `<img src="https://placehold.co/12x12/${safe}/${safe}.png" width="12" height="12" alt="#${safe}"/>`;
}

function collectSwatches(theme) {
  const colors = [];
  for (const v of theme.variants || []) {
    for (const c of [v.preview?.background, v.preview?.primary, v.preview?.foreground]) {
      if (!c) continue;
      const hex = c.toLowerCase().slice(0, 7);
      if (!colors.includes(hex)) colors.push(hex);
      if (colors.length >= 4) break;
    }
    if (colors.length >= 4) break;
  }
  return colors.map(swatchImg).join(' ');
}

function isOfficialContributor(c) {
  const id = String(c?.id || '').toLowerCase();
  const gh = String(c?.github || '').toLowerCase();
  return OFFICIAL_AUTHOR_KEYS.has(id) || (gh && OFFICIAL_AUTHOR_KEYS.has(gh));
}

function renderAvatarCell(c, badgeText, urlFallback) {
  const url = c.url || (c.github ? `https://github.com/${c.github}` : urlFallback);
  const avatar = c.github
    ? `https://avatars.githubusercontent.com/${c.github}?s=128`
    : (c.avatar_url || '');
  const display = c.github ? `@${c.github}` : c.name;
  const imgTag = avatar
    ? `<img src="${escapeHtmlAttr(avatar)}" width="58" height="58" alt="${escapeHtmlAttr(display)}"/>`
    : `<strong>${escapeMd(display.slice(0, 2).toUpperCase())}</strong>`;
  const inner = `<a href="${escapeHtmlAttr(url)}">${imgTag}<br/><sub><b>${escapeMd(display)}</b></sub></a><br/><sub>${escapeMd(badgeText)}</sub>`;
  return `<td align="center" width="150">${inner}</td>`;
}

function renderCreatorWall(contributors, lang, submitUrl) {
  const community = contributors.filter((c) => !isOfficialContributor(c));
  const officials = contributors.filter((c) => isOfficialContributor(c));
  const lines = [];

  if (community.length === 0) {
    lines.push(lang === 'zh'
      ? '目前收录的主题都来自维护者。欢迎[分享你的主题](#分享你的主题)。'
      : 'So far, all themes come from the maintainers. [Share a theme](#share-a-theme) to add yours.');
  } else {
    // 社区创作者头像网格（每行 5 人）
    lines.push('<table>');
    const cols = 5;
    for (let i = 0; i < community.length; i += cols) {
      lines.push('  <tr>');
      for (const c of community.slice(i, i + cols)) {
        const sub = lang === 'zh'
          ? `${rankMedal(c.community_rank)} · ${formatCount(c.score)} 分`
          : `${rankMedal(c.community_rank)} · ${formatCount(c.score)} points`;
        lines.push(`    ${renderAvatarCell(c, sub, submitUrl)}`);
      }
      lines.push('  </tr>');
    }
    lines.push('</table>');
    lines.push('');
    // 社区创作者排行榜明细表（Top 20）
    if (lang === 'zh') {
      lines.push('| 排名 | 创作者 | 主题数 | 热度 | 积分 | 代表作 |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    } else {
      lines.push('| Rank | Creator | Themes | Popularity | Score | Highlights |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    }
    for (const c of community.slice(0, 20)) {
      const topIds = (c.themes || []).slice(0, 3).map((id) => `\`${id.replace(/-[0-9a-f]{8}$/i, '')}\``).join(', ');
      lines.push(
        `| ${c.community_rank} | ${authorLabel(c)} | ${c.theme_count} | ${formatCount(c.downloads)} | ${formatCount(c.score)} | ${topIds} |`,
      );
    }
  }

  if (officials.length > 0) {
    lines.push('');
    lines.push(lang === 'zh' ? '### 维护者' : '#### Maintainers');
    lines.push('');
    lines.push('<table><tr>');
    for (const c of officials) {
      const sub = lang === 'zh'
        ? `${c.theme_count} 套主题 · 热度 ${formatCount(c.downloads)}`
        : `${c.theme_count} ${c.theme_count === 1 ? 'theme' : 'themes'} · Popularity ${formatCount(c.downloads)}`;
      lines.push(`  ${renderAvatarCell(c, sub, submitUrl)}`);
    }
    lines.push('</tr></table>');
  }

  return lines.join('\n');
}

function renderHotRanking(themes, lang) {
  const ranked = [...themes].sort((a, b) => {
    if ((b.downloads || 0) !== (a.downloads || 0)) return (b.downloads || 0) - (a.downloads || 0);
    const dualDiff = Number(b.has_light && b.has_dark) - Number(a.has_light && a.has_dark);
    if (dualDiff !== 0) return dualDiff;
    return a.slug.localeCompare(b.slug);
  });
  const lines = [
    lang === 'zh' ? '| 排名 | 主题包下载 | 热度 |' : '| Rank | Download | Popularity |',
    '| :---: | :--- | ---: |',
  ];
  ranked.slice(0, 5).forEach((t, idx) => {
    const title = escapeMd(lang === 'zh' && t.display_name_zh ? t.display_name_zh : t.display_name);
    lines.push(`| ${idx + 1} | [${title}](${t.archive_path}) | ${formatCount(t.downloads)} |`);
  });
  return lines.join('\n');
}

function renderThemeGallery(themes, lang) {
  const lines = [];
  const heading = lang === 'zh'
    ? `共 **${themes.length}** 套主题。点壁纸看原图，点主题名看配置。[如何安装](#安装主题)`
    : `Browse **${themes.length}** themes. Click a wallpaper to view the image or a theme name to see its files. [How to install](#install-a-theme)`;
  lines.push(heading);
  lines.push('');

  // 2 列视觉卡片画廊
  lines.push('<table>');
  for (let i = 0; i < themes.length; i += 2) {
    lines.push('  <tr>');
    for (const t of themes.slice(i, i + 2)) {
      const title = lang === 'zh' && t.display_name_zh ? t.display_name_zh : t.display_name;
      const desc = escapeMd(lang === 'zh' && t.description_zh ? t.description_zh : t.description);
      const cover = escapeHtmlAttr(t.cover_path);
      const swatches = collectSwatches(t);
      const downloadLabel = lang === 'zh' ? '下载' : 'Download';
      lines.push(
        `    <td width="50%" valign="top">` +
        `${cover ? `<a href="${cover}"><img src="${cover}" width="420" alt="${escapeHtmlAttr(title)}"/></a><br/>` : ''}` +
        `<strong><a href="${escapeHtmlAttr(t.source_path)}">${escapeMd(title)}</a></strong> · ${modeText(t, lang)} ${swatches}<br/>` +
        `${desc}<br/>` +
        `<a href="${escapeHtmlAttr(t.archive_path)}">${downloadLabel} v${escapeMd(t.version)}</a> · ${authorLabel(t.author, true)}` +
        `</td>`,
      );
    }
    if (i + 1 >= themes.length) {
      lines.push('    <td width="50%"></td>');
    }
    lines.push('  </tr>');
  }
  lines.push('</table>');
  return lines.join('\n');
}

function replaceBetweenMarkers(content, markerName, replacement) {
  const startTag = `<!-- AUTO:${markerName}:START -->`;
  const endTag = `<!-- AUTO:${markerName}:END -->`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    return content;
  }
  return `${content.slice(0, startIdx + startTag.length)}\n${replacement}\n${content.slice(endIdx)}`;
}

export function updateReadmeSections(readmePath, { themes, contributors, submitUrl }) {
  if (!fs.existsSync(readmePath)) return false;
  const original = fs.readFileSync(readmePath, 'utf8');
  let next = original;
  next = replaceBetweenMarkers(next, 'CREATORS_ZH', renderCreatorWall(contributors, 'zh', submitUrl));
  next = replaceBetweenMarkers(next, 'HOT_ZH', renderHotRanking(themes, 'zh'));
  next = replaceBetweenMarkers(next, 'GALLERY_ZH', renderThemeGallery(themes, 'zh'));
  next = replaceBetweenMarkers(next, 'CREATORS_EN', renderCreatorWall(contributors, 'en', submitUrl));
  next = replaceBetweenMarkers(next, 'HOT_EN', renderHotRanking(themes, 'en'));
  next = replaceBetweenMarkers(next, 'GALLERY_EN', renderThemeGallery(themes, 'en'));
  if (next === original) return false;
  fs.writeFileSync(readmePath, next, 'utf8');
  return true;
}

/**
 * 校验并计算单套主题核心配色对比度（供 PR 预览机器人展示可读性报告）。
 */
export function computeContrastRatio(hexA, hexB) {
  const parse = (raw) => {
    const clean = String(raw || '').trim().replace(/^#/, '');
    const full = clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean.slice(0, 6);
    if (!/^[0-9a-f]{6}$/i.test(full)) return null;
    const rgb = [
      parseInt(full.slice(0, 2), 16) / 255,
      parseInt(full.slice(2, 4), 16) / 255,
      parseInt(full.slice(4, 6), 16) / 255,
    ].map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = parse(hexA);
  const l2 = parse(hexB);
  if (l1 === null || l2 === null) return null;
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * 生成 PR 自动评审摘要 Markdown（对比度自检、色卡预览、合并后唯一 ID 与积分预览）。
 */
export function buildPrPreviewMarkdown(parsedPacks, changedFiles) {
  const changedDirs = new Set();
  for (const f of changedFiles) {
    const clean = String(f || '').replace(/\\/g, '/').trim();
    const parts = clean.split('/');
    if (parts[0] !== 'themes' || parts.length < 3) continue;
    changedDirs.add(`themes/${parts[1]}`);
    if (parts.length >= 4) changedDirs.add(`themes/${parts[1]}/${parts[2]}`);
  }
  const matched = parsedPacks.filter((p) => changedDirs.has(p.candidate.sourcePath));
  if (matched.length === 0) {
    return [
      '<!-- antigravity-theme-pr-preview -->',
      '### ✅ Antigravity Theme Validation Passed',
      '',
      `全部 ${parsedPacks.length} 套主题包已通过 \`node scripts/build-registry.mjs --check\` 安全与 Schema 校验。`,
    ].join('\n');
  }

  const lines = [
    '<!-- antigravity-theme-pr-preview -->',
    '### 🎨 Antigravity Theme PR Preview & Check Report',
    '',
    '校验已全部通过！合并后 GitHub Actions 将自动打包 `.agtheme`、更新 `registry.json` 并把创作者头像同步到 `README.md` 贡献墙与 Antigravity Studio 广场。',
    '',
  ];

  for (const p of matched) {
    const { entry, variantDocs, authorObj, identity } = p;
    const isDual = entry.has_light && entry.has_dark;
    const gainScore = 100 + (isDual ? 25 : 0);
    lines.push(`#### ${escapeMd(entry.display_name_zh ? `${entry.display_name_zh} · ${entry.display_name}` : entry.display_name)} (\`v${escapeMd(entry.version)}\`)`);
    lines.push('');
    lines.push(`- **唯一标识 (UID)**: \`${entry.uid}\` → 安装 ID \`${identity.installId}\``);
    lines.push(`- **创作者**: ${authorLabel(authorObj)} · 合并预计新增积分 **+${gainScore}**${isDual ? '（含双模式奖励 +25）' : ''}`);
    lines.push(`- **归档体积**: ${(entry.size_bytes / 1024).toFixed(1)} KB · **模式**: ${modeText(entry, 'zh')}`);
    lines.push('');
    lines.push('| 变体 | 模式 | 主色板预览 | 正文对比度 (fg/bg) | 按钮对比度 (onPrimary/primary) | 壁纸 |');
    lines.push('| :--- | :---: | :--- | :---: | :---: | :---: |');
    for (const vd of variantDocs) {
      const s = vd.doc.seeds || {};
      const fgBg = computeContrastRatio(s.foreground, s.background);
      const btn = computeContrastRatio(s.primaryForeground, s.primary);
      const fgText = fgBg ? `${fgBg >= 4.5 ? '✅' : '⚠️'} ${fgBg.toFixed(2)}:1` : '—';
      const btnText = btn ? `${btn >= 4.5 ? '✅' : '⚠️'} ${btn.toFixed(2)}:1` : '—';
      const sw = [s.background, s.card, s.primary, s.foreground].filter(Boolean).map(swatchImg).join(' ');
      const wpSlots = Object.keys(vd.doc.wallpapers || {}).filter((k) => vd.doc.wallpapers?.[k]?.src);
      lines.push(
        `| \`${escapeMd(vd.rawVariantId)}\` | ${vd.mode} | ${sw} | ${fgText} | ${btnText} | ${wpSlots.length > 0 ? wpSlots.join(', ') : 'none'} |`,
      );
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function writePrReportFile(reportPath, markdown) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${markdown}\n`, 'utf8');
}
