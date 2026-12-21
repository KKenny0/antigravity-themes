import fs from 'node:fs';
import path from 'node:path';

export const OFFICIAL_AUTHOR_KEYS = new Set(['yuzhiqiang1993']);
const README_GALLERY_LIMIT = 6;
const README_CREATOR_LIMIT = 10;
const DEFAULT_SITE_URL = 'https://yuzhiqiang1993.github.io/antigravity-themes/';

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

function renderCreatorWall(contributors, lang, submitUrl, siteUrl = DEFAULT_SITE_URL) {
  const community = contributors.filter((c) => !isOfficialContributor(c));
  const officials = contributors.filter((c) => isOfficialContributor(c));
  const lines = [];

  if (community.length > 0) {
    const visibleCommunity = community.slice(0, README_CREATOR_LIMIT);
    // 社区创作者头像网格（每行 5 人，最多展示 Top 10）
    lines.push('<table>');
    const cols = 5;
    for (let i = 0; i < visibleCommunity.length; i += cols) {
      lines.push('  <tr>');
      for (const c of visibleCommunity.slice(i, i + cols)) {
        const sub = lang === 'zh'
          ? `${rankMedal(c.community_rank)} · ${formatCount(c.score)} 分`
          : `${rankMedal(c.community_rank)} · ${formatCount(c.score)} pts`;
        lines.push(`    ${renderAvatarCell(c, sub, submitUrl)}`);
      }
      lines.push('  </tr>');
    }
    lines.push('</table>');
    lines.push('');
    // 社区创作者排行榜明细表（Top 10）
    if (lang === 'zh') {
      lines.push('| 排名 | 创作者 | 主题 | 安装 | 积分 | 代表作 |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    } else {
      lines.push('| Rank | Creator | Themes | Installs | Score | Highlights |');
      lines.push('| :--- | :--- | :---: | :---: | :---: | :--- |');
    }
    for (const c of visibleCommunity) {
      const topIds = (c.themes || []).slice(0, 3).map((id) => `\`${id.replace(/-[0-9a-f]{8}$/i, '')}\``).join(', ');
      lines.push(
        `| ${c.community_rank} | ${authorLabel(c)} | ${c.theme_count} | ${formatCount(c.downloads)} | ${formatCount(c.score)} | ${topIds} |`,
      );
    }
    if (community.length > README_CREATOR_LIMIT) {
      const creatorsUrl = `${siteUrl}#creators`;
      lines.push('');
      lines.push(
        lang === 'zh'
          ? `共 ${community.length} 位社区创作者，前往 [在线主题广场](${creatorsUrl}) 查看完整榜单。`
          : `${community.length} community creators in total — see the full leaderboard on the [Theme Showcase](${creatorsUrl}).`,
      );
    }
  }

  if (officials.length > 0) {
    if (community.length > 0) {
      lines.push('');
      lines.push(lang === 'zh' ? '### 维护者' : '### Maintainers');
      lines.push('');
    }
    lines.push('<table><tr>');
    for (const c of officials) {
      const sub = lang === 'zh'
        ? `${c.theme_count} 套主题`
        : `${c.theme_count} ${c.theme_count === 1 ? 'theme' : 'themes'}`;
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
    lang === 'zh' ? '| # | 主题 | 安装 |' : '| # | Theme | Installs |',
    '| :---: | :--- | ---: |',
  ];
  ranked.slice(0, 5).forEach((t, idx) => {
    const title = escapeMd(lang === 'zh' && t.display_name_zh ? t.display_name_zh : t.display_name);
    lines.push(`| ${idx + 1} | [${title}](${t.archive_path}) | ${formatCount(t.downloads)} |`);
  });
  return lines.join('\n');
}

function isOfficialTheme(theme) {
  const key = String(theme?.author_key || '').toLowerCase();
  const gh = String(theme?.author?.github || '').toLowerCase();
  return OFFICIAL_AUTHOR_KEYS.has(key) || (gh && OFFICIAL_AUTHOR_KEYS.has(gh));
}

/**
 * 为 README 挑出固定数量（默认 6 套）的精选门面主题：
 * 1. 第 1 位保留官方招牌主题（antigravity-studio）；
 * 2. 接着优先展示最多 4 套社区主题（按热门安装 + 名称排序），给社区创作者主舞台；
 * 3. 剩余槽位由热门官方主题补齐，保证 README 永远定高不膨胀。
 */
function pickFeaturedThemes(themes, limit = README_GALLERY_LIMIT) {
  if (themes.length <= limit) return [...themes];
  const picked = [];
  const pickedIds = new Set();
  const pushOne = (t) => {
    if (!t || pickedIds.has(t.id) || picked.length >= limit) return;
    pickedIds.add(t.id);
    picked.push(t);
  };

  const officialAll = themes.filter((t) => isOfficialTheme(t));
  const communityAll = themes.filter((t) => !isOfficialTheme(t));
  const byPopularity = (a, b) => {
    if ((b.downloads || 0) !== (a.downloads || 0)) return (b.downloads || 0) - (a.downloads || 0);
    if (Number(Boolean(b.has_composer_pet)) !== Number(Boolean(a.has_composer_pet))) {
      return Number(Boolean(b.has_composer_pet)) - Number(Boolean(a.has_composer_pet));
    }
    return a.slug.localeCompare(b.slug);
  };

  pushOne(officialAll.find((t) => t.slug === 'antigravity-studio') || officialAll[0]);
  const communityQuota = Math.min(4, limit - picked.length);
  for (const t of [...communityAll].sort(byPopularity).slice(0, communityQuota)) {
    pushOne(t);
  }
  for (const t of [...officialAll].sort(byPopularity)) {
    pushOne(t);
  }
  for (const t of [...communityAll].sort(byPopularity)) {
    pushOne(t);
  }
  return picked;
}

function renderThemeGallery(themes, lang, siteUrl = DEFAULT_SITE_URL) {
  const featured = pickFeaturedThemes(themes, README_GALLERY_LIMIT);
  const remaining = Math.max(0, themes.length - featured.length);
  const lines = [];
  const safeSite = escapeHtmlAttr(siteUrl);

  if (lang === 'zh') {
    lines.push(
      `精选展示 ${featured.length} / 共 **${themes.length}** 套双模式主题 · **[打开在线主题广场，筛选并实时预览全部 ${themes.length} 套 →](${siteUrl})**`,
    );
  } else {
    lines.push(
      `Featuring ${featured.length} of **${themes.length}** dual-mode themes · **[Browse, filter & live-preview all ${themes.length} themes →](${siteUrl})**`,
    );
  }
  lines.push('');

  // 2 列精选视觉卡片（固定最多 3 行，防止主题增多后 README 无限拉长）
  lines.push('<table>');
  for (let i = 0; i < featured.length; i += 2) {
    lines.push('  <tr>');
    for (const t of featured.slice(i, i + 2)) {
      const title = lang === 'zh' && t.display_name_zh ? t.display_name_zh : t.display_name;
      const desc = escapeMd(lang === 'zh' && t.description_zh ? t.description_zh : t.description);
      const cover = escapeHtmlAttr(t.cover_path);
      const previewHref = escapeHtmlAttr(`${siteUrl}#${t.uid || t.slug}`);
      const downloadLabel = lang === 'zh' ? '下载' : 'Download';
      const previewLabel = lang === 'zh' ? '实时预览' : 'Live preview';
      const petTag = t.has_composer_pet ? (lang === 'zh' ? ' · 互动宠物' : ' · Pet') : '';
      lines.push(
        `    <td width="50%" valign="top">` +
        `${cover ? `<a href="${previewHref}"><img src="${cover}" width="420" alt="${escapeHtmlAttr(title)}"/></a><br/>` : ''}` +
        `<strong><a href="${escapeHtmlAttr(t.source_path)}">${escapeMd(title)}</a></strong> · ${modeText(t, lang)}${petTag}<br/>` +
        `${desc}<br/>` +
        `<a href="${previewHref}">${previewLabel}</a> · <a href="${escapeHtmlAttr(t.archive_path)}">${downloadLabel} v${escapeMd(t.version)}</a> · ${authorLabel(t.author, true)}` +
        `</td>`,
      );
    }
    if (i + 1 >= featured.length) {
      lines.push('    <td width="50%"></td>');
    }
    lines.push('  </tr>');
  }
  lines.push('</table>');

  if (remaining > 0) {
    lines.push('');
    lines.push(
      lang === 'zh'
        ? `<p align="center"><a href="${safeSite}"><strong>查看其余 ${remaining} 套主题 · 前往在线主题广场搜索、筛选与实时预览 →</strong></a></p>`
        : `<p align="center"><a href="${safeSite}"><strong>Explore ${remaining} more themes on the interactive Theme Showcase →</strong></a></p>`,
    );
  }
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

export function updateReadmeSections(readmePath, { themes, contributors, submitUrl, siteUrl = DEFAULT_SITE_URL }) {
  if (!fs.existsSync(readmePath)) return false;
  const original = fs.readFileSync(readmePath, 'utf8');
  let next = original;
  next = replaceBetweenMarkers(next, 'CREATORS_ZH', renderCreatorWall(contributors, 'zh', submitUrl, siteUrl));
  next = replaceBetweenMarkers(next, 'HOT_ZH', renderHotRanking(themes, 'zh'));
  next = replaceBetweenMarkers(next, 'GALLERY_ZH', renderThemeGallery(themes, 'zh', siteUrl));
  next = replaceBetweenMarkers(next, 'CREATORS_EN', renderCreatorWall(contributors, 'en', submitUrl, siteUrl));
  next = replaceBetweenMarkers(next, 'HOT_EN', renderHotRanking(themes, 'en'));
  next = replaceBetweenMarkers(next, 'GALLERY_EN', renderThemeGallery(themes, 'en', siteUrl));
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
 * 生成 PR 自动评审摘要 Markdown（权限守卫结果、壁纸并排预览、对比度自检、唯一 ID 与积分预览）。
 */
export function buildPrPreviewMarkdown(parsedPacks, changedFiles, options = {}) {
  const {
    headRepo = '',
    headSha = '',
    guardMarkdown = '',
    guardFailed = false,
    failureEntries = [],
  } = options;

  const safeHeadRepo = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(String(headRepo)) ? headRepo : '';
  const safeHeadSha = /^[0-9a-f]{40}$/i.test(String(headSha)) ? headSha : '';
  const rawBase = safeHeadRepo && safeHeadSha
    ? `https://raw.githubusercontent.com/${safeHeadRepo}/${safeHeadSha}`
    : '';

  if (failureEntries.length > 0 || guardFailed) {
    const lines = [
      '<!-- antigravity-theme-pr-preview -->',
      '### ❌ Antigravity Theme PR Check Failed',
      '',
    ];
    if (guardMarkdown) {
      lines.push(guardMarkdown.trim(), '');
    }
    if (failureEntries.length > 0) {
      lines.push('Please fix the theme errors below and push again (run `node scripts/build-registry.mjs --check` locally) / 以下主题校验未通过，请修复后重新推送：', '');
      for (const item of failureEntries) {
        lines.push(`#### \`${escapeMd(item.sourcePath)}\``);
        for (const err of item.errors || []) {
          lines.push(`- ${escapeMd(err)}`);
        }
        lines.push('');
      }
    } else {
      lines.push('Theme validation passed, but the PR failed the ownership or version bump guard above. Please revert out-of-scope edits / 主题格式通过，但存在上述权限或版本号违规，请清理越权改动后重推。');
    }
    return lines.join('\n').trim();
  }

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
    const lines = [
      '<!-- antigravity-theme-pr-preview -->',
      '### ✅ Antigravity Theme Validation Passed',
      '',
    ];
    if (guardMarkdown) {
      lines.push(guardMarkdown.trim(), '');
    }
    lines.push(`All ${parsedPacks.length} theme packs passed \`node scripts/build-registry.mjs --check\` (security, dual-mode & WCAG AA contrast).`);
    return lines.join('\n');
  }

  const lines = [
    '<!-- antigravity-theme-pr-preview -->',
    '### 🎨 Antigravity Theme PR Review Card',
    '',
  ];
  if (guardMarkdown) {
    lines.push(guardMarkdown.trim(), '');
  }
  lines.push('All automated checks passed (pure theme pack, Light & Dark modes, WCAG AA contrast). Merging will build `.agtheme` and publish to the gallery & Studio. / 自动校验通过，合并后将自动打包上线。', '');

  for (const p of matched) {
    const { entry, variantDocs, authorObj, identity, manifest } = p;
    const isDual = entry.has_light && entry.has_dark;
    const gainScore = 100 + (isDual ? 25 : 0);
    lines.push(`#### ${escapeMd(entry.display_name_zh ? `${entry.display_name_zh} · ${entry.display_name}` : entry.display_name)} (\`v${escapeMd(entry.version)}\`)`);
    lines.push('');
    lines.push(`- **UID**: \`${entry.uid}\` → Install ID \`${identity.installId}\``);
    lines.push(`- **Author**: ${authorLabel(authorObj)} · Score **+${gainScore}**${isDual ? ' (dual-mode +25)' : ''}`);
    lines.push(`- **Archive**: ${(entry.size_bytes / 1024).toFixed(1)} KB · **Mode**: ${modeText(entry, 'en')}${entry.has_composer_pet ? ' · **Composer Pet**' : ''}`);
    lines.push('');

    // 直接在 PR 评论内嵌 Light / Dark 主页壁纸预览（维护者无需切到 Files Changed 即可看图审核）
    if (rawBase) {
      const lightDoc = variantDocs.find((vd) => vd.mode === 'light' && vd.doc.wallpapers?.home?.src);
      const darkDoc = variantDocs.find((vd) => vd.mode === 'dark' && vd.doc.wallpapers?.home?.src);
      const previewItems = [];
      if (lightDoc) {
        const rel = `${entry.source_path}/${String(lightDoc.doc.wallpapers.home.src).replace(/^\.?\//, '')}`;
        previewItems.push({ label: 'Light Home Wallpaper', url: `${rawBase}/${rel}` });
      }
      if (darkDoc) {
        const rel = `${entry.source_path}/${String(darkDoc.doc.wallpapers.home.src).replace(/^\.?\//, '')}`;
        previewItems.push({ label: 'Dark Home Wallpaper', url: `${rawBase}/${rel}` });
      }
      if (previewItems.length > 0) {
        lines.push('<table><tr>');
        for (const item of previewItems) {
          const safeUrl = escapeHtmlAttr(item.url);
          lines.push(
            `  <td align="center" width="50%"><a href="${safeUrl}"><img src="${safeUrl}" width="380" alt="${escapeHtmlAttr(item.label)}"/></a><br/><sub>${escapeMd(item.label)}</sub></td>`,
          );
        }
        lines.push('</tr></table>');
        lines.push('');
      }
      const pet = manifest?.composerPet;
      if (pet && typeof pet === 'object') {
        const sprites = [
          pet.sprite ? { label: 'Pet Sprite', src: pet.sprite } : null,
          pet.spriteLight ? { label: 'Pet Sprite (Light)', src: pet.spriteLight } : null,
          pet.spriteDark ? { label: 'Pet Sprite (Dark)', src: pet.spriteDark } : null,
        ].filter(Boolean);
        if (sprites.length > 0) {
          lines.push('<details><summary>Composer Pet Sprite Preview</summary><br/>');
          for (const sp of sprites) {
            const spUrl = escapeHtmlAttr(`${rawBase}/${entry.source_path}/${String(sp.src).replace(/^\.?\//, '')}`);
            lines.push(`<p><strong>${escapeMd(sp.label)}</strong><br/><img src="${spUrl}" width="320" alt="${escapeHtmlAttr(sp.label)}"/></p>`);
          }
          lines.push('</details>', '');
        }
      }
    }

    lines.push('| Variant | Mode | Palette | Text (fg/bg) | Button (onPrimary/primary) | Comment (comment/bg) | Wallpapers |');
    lines.push('| :--- | :---: | :--- | :---: | :---: | :---: | :---: |');
    for (const vd of variantDocs) {
      const s = vd.doc.seeds || {};
      const syn = vd.doc.syntax || {};
      const fgBg = computeContrastRatio(s.foreground, s.background);
      const btn = computeContrastRatio(s.primaryForeground, s.primary);
      const cmt = computeContrastRatio(syn.comment, s.background);
      const fgText = fgBg ? `${fgBg >= 4.5 ? '✅' : '❌'} ${fgBg.toFixed(2)}:1` : '—';
      const btnText = btn ? `${btn >= 4.5 ? '✅' : '❌'} ${btn.toFixed(2)}:1` : '—';
      const cmtText = cmt ? `${cmt >= 3.0 ? '✅' : '❌'} ${cmt.toFixed(2)}:1` : '—';
      const sw = [s.background, s.card, s.primary, s.foreground].filter(Boolean).map(swatchImg).join(' ');
      const wpSlots = Object.keys(vd.doc.wallpapers || {}).filter((k) => vd.doc.wallpapers?.[k]?.src);
      lines.push(
        `| \`${escapeMd(vd.rawVariantId)}\` | ${vd.mode} | ${sw} | ${fgText} | ${btnText} | ${cmtText} | ${wpSlots.length > 0 ? wpSlots.join(', ') : 'none'} |`,
      );
    }
    lines.push('');
  }

  lines.push('---', '**Maintainer quick check / 维护者速审**: Visual quality & copyright look good → Approve & Merge.');
  return lines.join('\n');
}

export function writePrReportFile(reportPath, markdown) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${markdown}\n`, 'utf8');
}
