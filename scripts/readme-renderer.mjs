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
    if (lang === 'zh') {
      lines.push('> 👑 **社区榜首虚位以待！** 官方首发团队仅单独标注、不占用社区争榜席位。提交仓库的 **第 1 套社区主题** 即可锁定 **🥇 社区 #1** 与首任社区创作者席位，头像将同步登上本页贡献墙与 Antigravity Studio 客户端。');
      lines.push('');
      lines.push(`> 立即参与：[通过 PR 投稿](CONTRIBUTING.md) · [让 AI 帮你生成主题](AGENTS.md) · [用 Issue 投稿](${submitUrl})`);
    } else {
      lines.push('> 👑 **Community #1 Seat Is Open!** Official starter themes are badged separately and never block community rankings. Submit the **first community theme** to claim **🥇 Community #1** on both this Contributors Wall and the Antigravity Studio client.');
      lines.push('');
      lines.push(`> Join now: [Submit via PR](CONTRIBUTING.md) · [Create with AI](AGENTS.md) · [Submit via Issue](${submitUrl})`);
    }
  } else {
    // 社区创作者头像网格（每行 5 人）
    lines.push('<table>');
    const cols = 5;
    for (let i = 0; i < community.length; i += cols) {
      lines.push('  <tr>');
      for (const c of community.slice(i, i + cols)) {
        const sub = lang === 'zh'
          ? `${rankMedal(c.community_rank)} · ${c.theme_count} 套 · ${formatCount(c.downloads)} 安装`
          : `${rankMedal(c.community_rank)} · ${c.theme_count} themes · ${formatCount(c.downloads)} installs`;
        lines.push(`    ${renderAvatarCell(c, sub, submitUrl)}`);
      }
      lines.push('  </tr>');
    }
    lines.push('</table>');
    lines.push('');
    // 社区创作者排行榜明细表（Top 20）
    if (lang === 'zh') {
      lines.push('| 社区排名 | 创作者 | 收录主题 | 累计安装 | 积分 | 代表作品 |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    } else {
      lines.push('| Rank | Creator | Themes | Installs | Score | Highlights |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    }
    for (const c of community.slice(0, 20)) {
      const topIds = (c.themes || []).slice(0, 3).map((id) => `\`${id.replace(/-[0-9a-f]{8}$/i, '')}\``).join(', ');
      lines.push(
        `| ${rankMedal(c.community_rank)} | ${authorLabel(c)} | ${c.theme_count} | ${formatCount(c.downloads)} | ${formatCount(c.score)} | ${topIds} |`,
      );
    }
  }

  if (officials.length > 0) {
    lines.push('');
    lines.push(lang === 'zh' ? '#### 官方首发与维护者（独立标注，不占社区榜席位）' : '#### Official Maintainers (Badged Separately)');
    lines.push('');
    lines.push('<table><tr>');
    for (const c of officials) {
      const sub = lang === 'zh'
        ? `✨ 官方精选 · ${c.theme_count} 套 · ${formatCount(c.downloads)} 安装`
        : `✨ Official · ${c.theme_count} themes · ${formatCount(c.downloads)} installs`;
      lines.push(`  ${renderAvatarCell(c, sub, submitUrl)}`);
    }
    const ctaText = lang === 'zh' ? '成为下一位创作者 →' : 'Join the Wall →';
    const ctaSub = lang === 'zh' ? 'PR 合并自动上墙' : 'Auto-listed on merge';
    lines.push(`  <td align="center" width="150"><a href="${escapeHtmlAttr(submitUrl)}"><b>+ ${ctaText}</b></a><br/><sub>${ctaSub}</sub></td>`);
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
  const top = ranked.slice(0, 5);
  const lines = [];
  if (lang === 'zh') {
    lines.push('| 热度 | 主题 | 模式 | 创作者 | 累计安装 | 归档 |');
    lines.push('| :---: | :--- | :---: | :--- | :---: | :--- |');
  } else {
    lines.push('| Rank | Theme | Mode | Creator | Installs | Archive |');
    lines.push('| :---: | :--- | :---: | :--- | :---: | :--- |');
  }
  top.forEach((t, idx) => {
    const title = lang === 'zh' && t.display_name_zh
      ? `**${escapeMd(t.display_name_zh)}** · ${escapeMd(t.display_name)}`
      : `**${escapeMd(t.display_name)}**`;
    const badge = isOfficialContributor({ id: t.author_key, github: t.author?.github })
      ? (lang === 'zh' ? ' ✨' : ' ✨')
      : '';
    lines.push(
      `| ${rankMedal(idx + 1)} | ${title} | ${modeText(t, lang)} | ${authorLabel(t.author)}${badge} | ${formatCount(t.downloads)} | [\`${t.id}.agtheme\`](${t.archive_path}) |`,
    );
  });
  return lines.join('\n');
}

function renderThemeGallery(themes, lang) {
  const lines = [];
  const heading = lang === 'zh'
    ? `共收录 **${themes.length}** 套社区与官方精选主题（均含 SHA-256 校验与可一键安装的 \`.agtheme\` 归档）：`
    : `**${themes.length}** curated & community themes indexed in [\`registry.json\`](registry.json) with SHA-256 digests and prebuilt \`.agtheme\` packages:`;
  lines.push(heading);
  lines.push('');

  // 2 列视觉卡片画廊
  lines.push('<table>');
  for (let i = 0; i < themes.length; i += 2) {
    lines.push('  <tr>');
    for (const t of themes.slice(i, i + 2)) {
      const title = lang === 'zh' && t.display_name_zh
        ? `${escapeMd(t.display_name_zh)} · ${escapeMd(t.display_name)}`
        : escapeMd(t.display_name);
      const desc = escapeMd(lang === 'zh' && t.description_zh ? t.description_zh : t.description);
      const cover = t.cover_path
        ? `<img src="${escapeHtmlAttr(t.cover_path)}" width="420" alt="${escapeHtmlAttr(title)}"/>`
        : '';
      const swatches = collectSwatches(t);
      const installCount = Number(t.downloads || 0);
      const installLabel = lang === 'zh' ? '安装' : (installCount === 1 ? 'install' : 'installs');
      const downloadLabel = lang === 'zh' ? '下载 .agtheme' : 'Download .agtheme';
      const creatorTag = isOfficialContributor({ id: t.author_key, github: t.author?.github })
        ? `${authorLabel(t.author, true)} ✨`
        : authorLabel(t.author, true);
      lines.push(
        `    <td width="50%" valign="top">` +
        `${cover ? `<a href="${escapeHtmlAttr(t.source_path)}">${cover}</a><br/>` : ''}` +
        `<strong><a href="${escapeHtmlAttr(t.source_path)}">${title}</a></strong> ` +
        `<code>v${escapeMd(t.version)}</code><br/>` +
        `${swatches} · ${modeText(t, lang)} · ${creatorTag} · ${formatCount(installCount)} ${installLabel}<br/>` +
        `<sub>${desc}</sub><br/>` +
        `<sub><code>${escapeMd(t.uid)}</code> · <a href="${escapeHtmlAttr(t.archive_path)}">${downloadLabel}</a></sub>` +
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
