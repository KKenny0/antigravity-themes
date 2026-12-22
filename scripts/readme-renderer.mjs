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

function themeHotScore(t) {
  return (
    Number(t?.downloads || 0) +
    Number(t?.recent_downloads || 0) * 2 +
    Number(t?.likes || 0) * 3 +
    Number(t?.favorites || 0) * 2 +
    (t?.has_composer_pet ? 4 : 0)
  );
}

function themePublishedMs(t) {
  const ms = Date.parse(String(t?.published_at || ''));
  return Number.isFinite(ms) ? ms : 0;
}

function renderHotRanking(themes, lang) {
  const ranked = [...themes].sort((a, b) => {
    const hotDiff = themeHotScore(b) - themeHotScore(a);
    if (hotDiff !== 0) return hotDiff;
    if ((b.downloads || 0) !== (a.downloads || 0)) return (b.downloads || 0) - (a.downloads || 0);
    return themePublishedMs(b) - themePublishedMs(a) || a.slug.localeCompare(b.slug);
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
 * 2. 接着优先展示最多 2 套近期新上架的社区主题 + 其余热门社区主题（社区共占最多 4 席）；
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
  const byHot = (a, b) =>
    themeHotScore(b) - themeHotScore(a) ||
    themePublishedMs(b) - themePublishedMs(a) ||
    a.slug.localeCompare(b.slug);
  const byNewest = (a, b) => themePublishedMs(b) - themePublishedMs(a) || byHot(a, b);

  pushOne(officialAll.find((t) => t.slug === 'antigravity-studio') || officialAll[0]);
  const freshCommunity = [...communityAll].sort(byNewest).slice(0, 2);
  for (const t of freshCommunity) pushOne(t);
  const communityTarget = Math.min(4, limit - 1);
  for (const t of [...communityAll].sort(byHot)) {
    if (picked.length >= 1 + communityTarget) break;
    pushOne(t);
  }
  for (const t of [...officialAll].sort(byHot)) {
    pushOne(t);
  }
  for (const t of [...communityAll].sort(byHot)) {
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
/** 针对已通过硬性校验的主题生成非阻塞可选建议（中英分开返回，语气友好不强求）。 */
function collectThemeSuggestions(parsed) {
  const { entry, variantDocs } = parsed;
  const en = [];
  const zh = [];

  // 1. 亮暗变体共用同一张壁纸
  const lightDoc = variantDocs.find((vd) => vd.mode === 'light');
  const darkDoc = variantDocs.find((vd) => vd.mode === 'dark');
  if (lightDoc && darkDoc) {
    const sharedEn = [];
    const sharedZh = [];
    for (const slot of ['home', 'chat']) {
      const lSrc = lightDoc.wallpaperFiles?.find((w) => w.slot === slot)?.src;
      const dSrc = darkDoc.wallpaperFiles?.find((w) => w.slot === slot)?.src;
      if (lSrc && dSrc && lSrc === dSrc) {
        sharedEn.push(`\`${slot}\`: \`${escapeMd(lSrc)}\``);
        sharedZh.push(`\`${slot}\`：\`${escapeMd(lSrc)}\``);
      }
    }
    if (sharedEn.length > 0) {
      en.push(
        `Light and dark modes currently share the same wallpaper (${sharedEn.join(', ')}). Adding a lighter wallpaper for light mode later would make it stand out more in light UI and the gallery (just bump \`version\` when updating).`,
      );
      zh.push(
        `亮暗两个模式现在用的是同一张壁纸（${sharedZh.join('，')}）。后面有空给浅色版单独配一张浅底壁纸的话，浅色界面和画廊预览会更有区分度，更新时顺手把 \`version\` 升一位就行。`,
      );
    }
  }

  // 2. 单个 SVG 壁纸逼近 512 KiB 上限（>= 400 KiB）
  const seenLargeSvg = new Set();
  for (const vd of variantDocs) {
    for (const wf of vd.wallpaperFiles || []) {
      if (wf.ext === '.svg' && wf.size >= 400 * 1024 && !seenLargeSvg.has(wf.src)) {
        seenLargeSvg.add(wf.src);
        const kib = (wf.size / 1024).toFixed(1);
        const safeSrc = escapeMd(wf.src);
        en.push(
          `\`${safeSrc}\` sits at ${kib} KiB, right under the 512 KiB limit. Compressing embedded images or trimming paths next time will leave more room for edits and help it load faster.`,
        );
        zh.push(
          `\`${safeSrc}\` 目前 ${kib} KiB，离 512 KiB 的硬上限只剩一点空间了。下次再改图可以顺手压一下内嵌位图或精简路径，加载更轻快，也不怕微调一下就超线。`,
        );
      }
    }
  }

  // 3. 双模式主题的 tags 仅写了单侧明暗标签
  const tags = Array.isArray(entry.tags) ? entry.tags.map((t) => String(t).toLowerCase()) : [];
  if (entry.has_light && entry.has_dark && tags.length > 0) {
    const hasDarkTag = tags.includes('dark');
    const hasLightTag = tags.includes('light');
    const hasDualTag = tags.includes('dual');
    if (hasDarkTag !== hasLightTag && !hasDualTag) {
      const existingTag = hasDarkTag ? '`dark`' : '`light`';
      const missingEn = hasDarkTag ? '`light` or `dual`' : '`dark` or `dual`';
      const missingZh = hasDarkTag ? '`light` 或 `dual`' : '`dark` 或 `dual`';
      en.push(
        `\`tags\` lists ${existingTag} without ${missingEn}. Adding either one helps people find the theme when filtering the gallery.`,
      );
      zh.push(
        `\`tags\` 里只写了 ${existingTag}，没带 ${missingZh}。补上一个的话，大家在画廊按标签筛选时更容易翻到。`,
      );
    }
  }

  // 4. 语义强调色对比度明显偏低（< 4.0:1）
  const lowSemantic = [];
  for (const vd of variantDocs) {
    const s = vd.doc.seeds || {};
    for (const key of ['codeForeground', 'link', 'success', 'warning', 'error']) {
      const r = computeContrastRatio(s[key], s.background);
      if (r !== null && r < 4.0) {
        lowSemantic.push(`\`${vd.mode}.${key}\` (${r.toFixed(2)}:1)`);
      }
    }
  }
  if (lowSemantic.length > 0) {
    en.push(
      `A few accent colors have fairly low contrast against \`background\` (${lowSemantic.join(', ')}; 4.5:1+ is recommended). Nudging their lightness a bit would make them easier to read.`,
    );
    zh.push(
      `有几个语义色在背景上的对比度偏低（${lowSemantic.join('、')}，一般建议 4.5:1 以上），稍微调亮或压深一点会更好认。`,
    );
  }

  // 5. Prism 语法高亮 token 未补齐 18 项
  const partialSyntax = variantDocs
    .map((vd) => ({ mode: vd.mode, count: Object.keys(vd.doc.syntax || {}).length }))
    .filter((item) => item.count < 18);
  if (partialSyntax.length > 0) {
    const detail = partialSyntax.map((x) => `${x.mode}: ${x.count}/18`).join(', ');
    en.push(
      `The optional Prism \`syntax\` palette is only partially filled (${detail}). Filling out all 18 tokens gives code blocks a bit more polish.`,
    );
    zh.push(
      `可选的 18 项代码高亮配色现在只填了一部分（${detail}），有空补齐的话代码块看着会更舒服。`,
    );
  }

  return { en, zh };
}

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
      lines.push(
        "Thanks for the PR! A couple of checks didn't pass yet. Once you fix the items below and push again, CI will re-run automatically (you can also run `node scripts/build-registry.mjs --check` locally).",
        '',
        '感谢提 PR！还有几项校验没过，改完下面这些问题直接再推就行，CI 会自动重跑（本地也可以先跑一下 `node scripts/build-registry.mjs --check`）。',
        '',
      );
      for (const item of failureEntries) {
        lines.push(`#### \`${escapeMd(item.sourcePath)}\``);
        for (const err of item.errors || []) {
          lines.push(`- ${escapeMd(err)}`);
        }
        lines.push('');
      }
    } else {
      lines.push(
        'Thanks for the PR! The theme itself passed, though a few files outside your theme folder (or an unbumped `version`) tripped the guard above. Reverting those edits and pushing again will clear it.',
        '',
        '感谢提 PR！主题本身已经过审，但上面的权限或版本号检查没过。把范围外的改动撤掉（或更新已有主题时升一下 `version`）再推一次就可以了。',
      );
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
    lines.push(
      `Thanks for the PR! All ${parsedPacks.length} theme packs passed \`node scripts/build-registry.mjs --check\` (security, dual-mode & WCAG AA contrast).`,
      '',
      `感谢提 PR！全部 ${parsedPacks.length} 套主题都通过了安全扫描、双模式和 WCAG AA 对比度校验。`,
    );
    return lines.join('\n');
  }

  const primaryAuthor = matched[0]?.authorObj;
  const authorMention = primaryAuthor?.github
    ? `@${primaryAuthor.github}`
    : (primaryAuthor?.name ? escapeMd(primaryAuthor.name) : '');
  const themeSubjectEn =
    matched.length === 1
      ? `**${escapeMd(matched[0].entry.display_name)}**`
      : `these ${matched.length} themes`;
  const themeSubjectZh =
    matched.length === 1
      ? `**${escapeMd(matched[0].entry.display_name_zh || matched[0].entry.display_name)}**`
      : `这 ${matched.length} 套主题`;

  const lines = [
    '<!-- antigravity-theme-pr-preview -->',
    '### 🎨 Antigravity Theme PR Review Card',
    '',
    `Thanks for sharing ${themeSubjectEn}${authorMention ? `, ${authorMention}` : ''}! All automated checks passed (light & dark modes, security scan, and WCAG AA contrast). Once merged, CI will package \`.agtheme\` and publish it to the gallery and Studio.`,
    '',
    `感谢${authorMention ? ` ${authorMention} ` : ''}贡献 ${themeSubjectZh}！自动校验已经全部通过（明暗双模式、安全扫描和 WCAG AA 对比度都没问题），合入后会自动打包上线到画廊和 Studio。`,
    '',
  ];
  if (guardMarkdown) {
    lines.push(guardMarkdown.trim(), '');
  }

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

    const suggestions = collectThemeSuggestions(p);
    if (suggestions.en.length > 0) {
      lines.push(
        '#### Optional ideas for future updates (no action needed to merge)',
        '',
        'Everything here already meets the repo requirements. Just a few small ideas if you ever feel like tweaking it later:',
        '',
        ...suggestions.en.map((tip) => `- ${tip}`),
        '',
        '#### 可选优化建议（不影响合入，完全不强求）',
        '',
        '现有内容已经完全符合仓库规范了。后面有空想继续打磨的话，可以顺手参考这几点：',
        '',
        ...suggestions.zh.map((tip) => `- ${tip}`),
        '',
      );
    }
  }

  lines.push('---', 'Maintainer check / 维护者确认：视觉效果和版权没问题即可直接合入。');
  return lines.join('\n');
}

export function writePrReportFile(reportPath, markdown) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `${markdown}\n`, 'utf8');
}
