# Antigravity Themes

<p align="center">
  <strong>Official Community Theme Registry for Antigravity App &amp; Antigravity Studio</strong><br/>
  纯主题包 · 零脚本 · 日夜双模式 · 动态 SVG 壁纸 · SHA-256 校验 · 自动同步创作者贡献墙
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.0-red?style=flat-square" alt="License: MITNC-1.0"/></a>
</p>

<p align="center">
  <a href="#中文">中文指南</a> ·
  <a href="#english">English</a> ·
  <a href="#创作者贡献墙与排行榜">创作者贡献墙</a> ·
  <a href="#主题画廊">主题画廊</a> ·
  <a href="#ai-助手使用与贡献指南">AI 助手指南</a> ·
  <a href="CONTRIBUTING.md">投稿规则</a> ·
  <a href="AGENTS.md">AGENTS.md</a>
</p>

Every theme here follows the official Antigravity `/theme` plugin specification (`plugin.json` + `themes/*.json` + `assets/*`, zero scripts). Browse and install any theme with one click inside **[Antigravity Studio](https://github.com/yuzhiqiang1993/antigravity-studio)**, let an AI coding agent install or craft one for you via **[AGENTS.md](AGENTS.md)**, or extract its `.agtheme` package directly into `~/.gemini/config/plugins/`.

---

## 中文

### 怎么使用

1. **在 Antigravity Studio 一键安装（推荐）**
   打开 **宿主增强 → 宿主主题 → 社区主题广场**：
   - 点 **预览编辑**：进入 1:1 主题工坊实时查看首页/对话壁纸、配色与代码高亮，支持直接二创；
   - 点 **安装**：自动完成 SHA-256 与安全规则校验并写入 `~/.gemini/config/plugins/`，随后在 Antigravity App「设置 → 外观 → 预设」中一键切换；
   - 作者发布新版（调高 `version`）后，广场自动弹出升级提示，一键覆盖更新。
2. **让 AI 助手帮你挑选和安装**
   直接把本仓库地址或下方提示词丢给 Antigravity / Claude Code / Codex / Cursor（详见下方「AI 助手使用与贡献指南」与 [AGENTS.md](AGENTS.md)）。
3. **手动安装**
   下载本仓库 `dist/<id>.agtheme`（标准 ZIP 归档），校验 `registry.json` 中的 `sha256` 后解压到 `~/.gemini/config/plugins/<id>/`，在 Antigravity App 的 **设置 → 外观 → 预设** 里选用即可。

---

### 创作者贡献墙与排行榜

每一套被合并的主题都会自动上架 **Antigravity Studio 社区主题广场**，并将你的 **GitHub 头像、主页链接、作品数与实时安装数** 自动同步到本贡献墙与 Studio 客户端。

- **社区独立争榜**：官方首发精选单独标注（✨），不占用社区排行榜名次；社区创作者独立竞争 **🥇 / 🥈 / 🥉** 席位。
- **积分公式**：`积分 = 收录主题数 × 100 + 日夜双模式主题数 × 25 + 累计安装数 × 1`（同分优先比累计安装数）。
- **数据来源**：合并自 Antigravity Studio 云端去重安装统计与 jsDelivr CDN 下载统计，每日由 GitHub Actions 自动刷新。

<!-- AUTO:CREATORS_ZH:START -->
> 👑 **社区榜首虚位以待！** 官方首发团队仅单独标注、不占用社区争榜席位。提交仓库的 **第 1 套社区主题** 即可锁定 **🥇 社区 #1** 与首任社区创作者席位，头像将同步登上本页贡献墙与 Antigravity Studio 客户端。

> 立即参与：[通过 PR 投稿](CONTRIBUTING.md) · [让 AI 帮你生成主题](AGENTS.md) · [用 Issue 投稿](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml)

#### 官方首发与维护者（独立标注，不占社区榜席位）

<table><tr>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993"><img src="https://avatars.githubusercontent.com/yuzhiqiang1993?s=128" width="58" height="58" alt="@yuzhiqiang1993"/><br/><sub><b>@yuzhiqiang1993</b></sub></a><br/><sub>✨ 官方精选 · 10 套 · 4 安装</sub></td>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml"><b>+ 成为下一位创作者 →</b></a><br/><sub>PR 合并自动上墙</sub></td>
</tr></table>
<!-- AUTO:CREATORS_ZH:END -->

#### 热门主题榜（Top 5）

<!-- AUTO:HOT_ZH:START -->
| 热度 | 主题 | 模式 | 创作者 | 累计安装 | 归档 |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 🥇 #1 | **浮空温室** · Floating Greenhouse | 日夜双模式 | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`floating-greenhouse-a5df1555.agtheme`](dist/floating-greenhouse-a5df1555.agtheme) |
| 🥈 #2 | **京都夜雨** · Kyoto Midnight Rain | 暗色 | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`kyoto-midnight-rain-0f63387e.agtheme`](dist/kyoto-midnight-rain-0f63387e.agtheme) |
| 🥉 #3 | **抹茶晨雾** · Matcha Mist | 浅色 | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`matcha-mist-0c0fa1f6.agtheme`](dist/matcha-mist-0c0fa1f6.agtheme) |
| #4 | **沉渊火龙** · Sunken Dragon | 暗色 | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`sunken-dragon-e141d72c.agtheme`](dist/sunken-dragon-e141d72c.agtheme) |
| #5 | **猛男粉** · Iron Pink | 日夜双模式 | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 0 | [`iron-pink-90adab86.agtheme`](dist/iron-pink-90adab86.agtheme) |
<!-- AUTO:HOT_ZH:END -->

---

### 主题画廊

<!-- AUTO:GALLERY_ZH:START -->
共收录 **10** 套社区与官方精选主题（均含 SHA-256 校验与可一键安装的 `.agtheme` 归档）：

<table>
  <tr>
    <td width="50%" valign="top"><a href="themes/sakura-washi"><img src="themes/sakura-washi/assets/home.webp" width="420" alt="樱雪和纸 · Sakura Washi"/></a><br/><strong><a href="themes/sakura-washi">樱雪和纸 · Sakura Washi</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/faf5f2/faf5f2.png" width="12" height="12" alt="#faf5f2"/> <img src="https://placehold.co/12x12/a83e58/a83e58.png" width="12" height="12" alt="#a83e58"/> <img src="https://placehold.co/12x12/3c2d31/3c2d31.png" width="12" height="12" alt="#3c2d31"/> · 浅色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>暖白宣纸底色，顶部垂着两枝水彩樱花，配色偏柔，参考了 Rosé Pine Dawn。</sub><br/><sub><code>yuzhiqiang1993/sakura-washi</code> · <a href="dist/sakura-washi-ca7795f4.agtheme">下载 .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/latte-cloud"><img src="themes/latte-cloud/assets/home.webp" width="420" alt="拿铁云窗 · Latte Cloud"/></a><br/><strong><a href="themes/latte-cloud">拿铁云窗 · Latte Cloud</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/eff1f5/eff1f5.png" width="12" height="12" alt="#eff1f5"/> <img src="https://placehold.co/12x12/4f5bd5/4f5bd5.png" width="12" height="12" alt="#4f5bd5"/> <img src="https://placehold.co/12x12/383b52/383b52.png" width="12" height="12" alt="#383b52"/> · 浅色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>Catppuccin Latte 风格的雾灰底色，配晴天积云插画，白天看着不刺眼。</sub><br/><sub><code>yuzhiqiang1993/latte-cloud</code> · <a href="dist/latte-cloud-4fc6a70a.agtheme">下载 .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/matcha-mist"><img src="themes/matcha-mist/assets/home.webp" width="420" alt="抹茶晨雾 · Matcha Mist"/></a><br/><strong><a href="themes/matcha-mist">抹茶晨雾 · Matcha Mist</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/f5f2e6/f5f2e6.png" width="12" height="12" alt="#f5f2e6"/> <img src="https://placehold.co/12x12/3f6f46/3f6f46.png" width="12" height="12" alt="#3f6f46"/> <img src="https://placehold.co/12x12/364035/364035.png" width="12" height="12" alt="#364035"/> · 浅色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 安装<br/><sub>米白纸底配晨雾竹林，走 Everforest Light 路子，适合长时间看代码。</sub><br/><sub><code>yuzhiqiang1993/matcha-mist</code> · <a href="dist/matcha-mist-0c0fa1f6.agtheme">下载 .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/nordic-snow"><img src="themes/nordic-snow/assets/home-light.webp" width="420" alt="初雪极境 · Nordic Snow"/></a><br/><strong><a href="themes/nordic-snow">初雪极境 · Nordic Snow</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/141b26/141b26.png" width="12" height="12" alt="#141b26"/> <img src="https://placehold.co/12x12/7cc4e6/7cc4e6.png" width="12" height="12" alt="#7cc4e6"/> <img src="https://placehold.co/12x12/e7eef7/e7eef7.png" width="12" height="12" alt="#e7eef7"/> <img src="https://placehold.co/12x12/f6f8fb/f6f8fb.png" width="12" height="12" alt="#f6f8fb"/> · 日夜双模式 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>日夜双模式：白天是浅灰蓝的北欧雪岭，晚上切到深蓝极夜，带动态极光和落雪。</sub><br/><sub><code>yuzhiqiang1993/nordic-snow</code> · <a href="dist/nordic-snow-1ad724f4.agtheme">下载 .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/floating-greenhouse"><img src="themes/floating-greenhouse/assets/greenhouse-daylight.svg" width="420" alt="浮空温室 · Floating Greenhouse"/></a><br/><strong><a href="themes/floating-greenhouse">浮空温室 · Floating Greenhouse</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0a151c/0a151c.png" width="12" height="12" alt="#0a151c"/> <img src="https://placehold.co/12x12/34d399/34d399.png" width="12" height="12" alt="#34d399"/> <img src="https://placehold.co/12x12/e3f4ec/e3f4ec.png" width="12" height="12" alt="#e3f4ec"/> <img src="https://placehold.co/12x12/eaf2ea/eaf2ea.png" width="12" height="12" alt="#eaf2ea"/> · 日夜双模式 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 安装<br/><sub>像素风浮空玻璃温室，自带日夜两套配色：白天晴空流云，夜里星空萤火。</sub><br/><sub><code>yuzhiqiang1993/floating-greenhouse</code> · <a href="dist/floating-greenhouse-a5df1555.agtheme">下载 .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/porcelain-ink"><img src="themes/porcelain-ink/assets/porcelain-day.svg" width="420" alt="青花山岚 · Porcelain Ink"/></a><br/><strong><a href="themes/porcelain-ink">青花山岚 · Porcelain Ink</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0b1018/0b1018.png" width="12" height="12" alt="#0b1018"/> <img src="https://placehold.co/12x12/60a5fa/60a5fa.png" width="12" height="12" alt="#60a5fa"/> <img src="https://placehold.co/12x12/e8edf5/e8edf5.png" width="12" height="12" alt="#e8edf5"/> <img src="https://placehold.co/12x12/f5f3ec/f5f3ec.png" width="12" height="12" alt="#f5f3ec"/> · 日夜双模式 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>水墨青花日夜双模式，白天是宣纸釉青，夜里是月下墨山，比较素净。</sub><br/><sub><code>yuzhiqiang1993/porcelain-ink</code> · <a href="dist/porcelain-ink-ee73972c.agtheme">下载 .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/iron-pink"><img src="themes/iron-pink/assets/home-light.svg" width="420" alt="猛男粉 · Iron Pink"/></a><br/><strong><a href="themes/iron-pink">猛男粉 · Iron Pink</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/0f0c12/0f0c12.png" width="12" height="12" alt="#0f0c12"/> <img src="https://placehold.co/12x12/ff4d94/ff4d94.png" width="12" height="12" alt="#ff4d94"/> <img src="https://placehold.co/12x12/f5eef3/f5eef3.png" width="12" height="12" alt="#f5eef3"/> <img src="https://placehold.co/12x12/f8f4f7/f8f4f7.png" width="12" height="12" alt="#f8f4f7"/> · 日夜双模式 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>硬核反差猛男粉日夜双模式：暗夜钛黑与冷瓷白骨架配高纯度电光猛男粉与冰青撞色，附机甲棱晶动态壁纸。</sub><br/><sub><code>yuzhiqiang1993/iron-pink</code> · <a href="dist/iron-pink-90adab86.agtheme">下载 .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/kyoto-midnight-rain"><img src="themes/kyoto-midnight-rain/assets/kyoto-rain.svg" width="420" alt="京都夜雨 · Kyoto Midnight Rain"/></a><br/><strong><a href="themes/kyoto-midnight-rain">京都夜雨 · Kyoto Midnight Rain</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0c0e17/0c0e17.png" width="12" height="12" alt="#0c0e17"/> <img src="https://placehold.co/12x12/f59e0b/f59e0b.png" width="12" height="12" alt="#f59e0b"/> <img src="https://placehold.co/12x12/ece7df/ece7df.png" width="12" height="12" alt="#ece7df"/> · 暗色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 安装<br/><sub>深夜雨幕配暖黄灯笼和飘落的樱花，暗色偏温润，晚上看屏幕很舒服。</sub><br/><sub><code>yuzhiqiang1993/kyoto-midnight-rain</code> · <a href="dist/kyoto-midnight-rain-0f63387e.agtheme">下载 .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/abyssal-biolume"><img src="themes/abyssal-biolume/assets/abyssal-biolume.svg" width="420" alt="深渊荧光 · Abyssal Biolume"/></a><br/><strong><a href="themes/abyssal-biolume">深渊荧光 · Abyssal Biolume</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/040d18/040d18.png" width="12" height="12" alt="#040d18"/> <img src="https://placehold.co/12x12/22d3ee/22d3ee.png" width="12" height="12" alt="#22d3ee"/> <img src="https://placehold.co/12x12/e2f5fb/e2f5fb.png" width="12" height="12" alt="#e2f5fb"/> · 暗色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 安装<br/><sub>深海青蓝暗底，背景有游动的荧光水母和光束，整体偏冷色调。</sub><br/><sub><code>yuzhiqiang1993/abyssal-biolume</code> · <a href="dist/abyssal-biolume-dc40e06a.agtheme">下载 .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/sunken-dragon"><img src="themes/sunken-dragon/assets/sunken-dragon.svg" width="420" alt="沉渊火龙 · Sunken Dragon"/></a><br/><strong><a href="themes/sunken-dragon">沉渊火龙 · Sunken Dragon</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/131117/131117.png" width="12" height="12" alt="#131117"/> <img src="https://placehold.co/12x12/f97316/f97316.png" width="12" height="12" alt="#f97316"/> <img src="https://placehold.co/12x12/f4f1ea/f4f1ea.png" width="12" height="12" alt="#f4f1ea"/> · 暗色 · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 安装<br/><sub>偏 Monokai 风格的深炭黑配色，熔岩橙红做高亮，背景画着古堡和喷火巨龙。</sub><br/><sub><code>yuzhiqiang1993/sunken-dragon</code> · <a href="dist/sunken-dragon-e141d72c.agtheme">下载 .agtheme</a></sub></td>
  </tr>
</table>
<!-- AUTO:GALLERY_ZH:END -->

---

### AI 助手使用与贡献指南

本仓库自带机器可读的 **[AGENTS.md](AGENTS.md)**，主流 AI 编程助手（Antigravity、Claude Code、Codex、Cursor 等）读完即可独立完成「选装主题」或「从零设计并提交合规 PR」。

#### 1. 让 AI 帮你选装主题

直接复制发送给你的 AI 助手：

```text
请读取 https://cdn.jsdelivr.net/gh/yuzhiqiang1993/antigravity-themes@main/registry.json，
按我的偏好（如：暗色护眼 / 浅色极简 / 日夜双模式）推荐 2-3 套 Antigravity 主题；
我选定后，下载对应 dist/*.agtheme，核对 SHA-256 摘要，安全解压到 ~/.gemini/config/plugins/<theme.id>/，
完成后告诉我如何在 Antigravity 里启用。
```

#### 2. 让 AI 帮你设计新主题并提 PR 上榜

Fork 并克隆本仓库后，直接对 AI 助手说：

```text
请先阅读本仓库的 AGENTS.md 和 themes/iron-pink/ 作为参考，
在 themes/<你的GitHub用户名>/<主题英文slug>/ 下为我创作一套「<风格描述>」日夜双模式 Antigravity 主题：
1. 提供 plugin.json（填写我的 GitHub 主页用于贡献墙头像）、meta.json（中英双语）与 dark.json / light.json（含完整 18 项 syntax）；
2. 编写纯 SVG 动态壁纸（home / chat / chatColumn，不含脚本和外链，带 prefers-reduced-motion）；
3. 用脚本验算所有正文、按钮与高亮色满足 WCAG AA 对比度；
4. 运行 node scripts/build-registry.mjs --check 确认全部通过，不要修改 dist/、registry.json 和 README.md。
```

---

### 分享你的主题（上墙只需 3 分钟）

1. **提 PR（最快，自动进榜）**：
   - 把主题目录放到 `themes/<your-github-handle>/<theme-slug>/`（不同作者可自由使用相同主题名，CI 会联合你的 GitHub ID 与 slug 生成全局唯一标识并隔离安装与下载统计）；
   - 在 `plugin.json` 的 `author.url` 填上你的 GitHub 主页地址（自动拉取头像与名片链接）；
   - 本地运行 `node scripts/build-registry.mjs --check` 确认无报错后提 PR（PR 评论区会自动生成色卡预览、对比度检测与预计积分报告）；
   - 合并到 `main` 后，GitHub Actions 自动打包 `.agtheme`、更新 `registry.json`、刷新本页贡献墙与画廊并清理 CDN 缓存。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。
2. **用 Issue 投稿（零 Git 门槛）**：
   不想操作 Git，可以直接使用 [Submit a Theme Issue 模板](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) 拖入你在 Studio 导出的 `.agtheme` 或贴出主题仓库地址。

---

## English

### Usage

- **One-click inside Antigravity Studio (Recommended)**
  Open **Host Enhancements → Host Themes → Community Themes**. Click **Preview** to inspect or remix any theme in the 1:1 workbench, or click **Install** to verify SHA-256 + security rules and extract it into `~/.gemini/config/plugins/`. Then select it in Antigravity App (**Settings → Appearance → Preset**).
- **Via an AI Coding Agent**
  Point your AI assistant (Antigravity, Claude Code, Codex, Cursor, etc.) to **[AGENTS.md](AGENTS.md)** to browse, verify SHA-256, and install themes—or to design and validate a brand-new PR from scratch.
- **Manual install**
  Download any `dist/<id>.agtheme` archive (standard ZIP), verify its `sha256` against [`registry.json`](registry.json), and extract it to `~/.gemini/config/plugins/<id>/`.

### Contributors Wall & Leaderboard

Every merged theme goes live inside **Antigravity Studio** and puts your **GitHub avatar, profile link, theme count, and live install count** on this wall. Official starter packs are badged separately (✨) so community creators compete fairly for **🥇 / 🥈 / 🥉** spots (`Score = Themes × 100 + Dual-Mode × 25 + Installs`).

<!-- AUTO:CREATORS_EN:START -->
> 👑 **Community #1 Seat Is Open!** Official starter themes are badged separately and never block community rankings. Submit the **first community theme** to claim **🥇 Community #1** on both this Contributors Wall and the Antigravity Studio client.

> Join now: [Submit via PR](CONTRIBUTING.md) · [Create with AI](AGENTS.md) · [Submit via Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml)

#### Official Maintainers (Badged Separately)

<table><tr>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993"><img src="https://avatars.githubusercontent.com/yuzhiqiang1993?s=128" width="58" height="58" alt="@yuzhiqiang1993"/><br/><sub><b>@yuzhiqiang1993</b></sub></a><br/><sub>✨ Official · 10 themes · 4 installs</sub></td>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml"><b>+ Join the Wall →</b></a><br/><sub>Auto-listed on merge</sub></td>
</tr></table>
<!-- AUTO:CREATORS_EN:END -->

#### Top Themes by Installs

<!-- AUTO:HOT_EN:START -->
| Rank | Theme | Mode | Creator | Installs | Archive |
| :---: | :--- | :---: | :--- | :---: | :--- |
| 🥇 #1 | **Floating Greenhouse** | Light & Dark | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`floating-greenhouse-a5df1555.agtheme`](dist/floating-greenhouse-a5df1555.agtheme) |
| 🥈 #2 | **Kyoto Midnight Rain** | Dark | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`kyoto-midnight-rain-0f63387e.agtheme`](dist/kyoto-midnight-rain-0f63387e.agtheme) |
| 🥉 #3 | **Matcha Mist** | Light | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`matcha-mist-0c0fa1f6.agtheme`](dist/matcha-mist-0c0fa1f6.agtheme) |
| #4 | **Sunken Dragon** | Dark | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 1 | [`sunken-dragon-e141d72c.agtheme`](dist/sunken-dragon-e141d72c.agtheme) |
| #5 | **Iron Pink** | Light & Dark | [@yuzhiqiang1993](https://github.com/yuzhiqiang1993) ✨ | 0 | [`iron-pink-90adab86.agtheme`](dist/iron-pink-90adab86.agtheme) |
<!-- AUTO:HOT_EN:END -->

### Theme Gallery

<!-- AUTO:GALLERY_EN:START -->
**10** curated & community themes indexed in [`registry.json`](registry.json) with SHA-256 digests and prebuilt `.agtheme` packages:

<table>
  <tr>
    <td width="50%" valign="top"><a href="themes/sakura-washi"><img src="themes/sakura-washi/assets/home.webp" width="420" alt="Sakura Washi"/></a><br/><strong><a href="themes/sakura-washi">Sakura Washi</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/faf5f2/faf5f2.png" width="12" height="12" alt="#faf5f2"/> <img src="https://placehold.co/12x12/a83e58/a83e58.png" width="12" height="12" alt="#a83e58"/> <img src="https://placehold.co/12x12/3c2d31/3c2d31.png" width="12" height="12" alt="#3c2d31"/> · Light · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>Warm washi paper with soft sakura branches overhead, inspired by Rosé Pine Dawn.</sub><br/><sub><code>yuzhiqiang1993/sakura-washi</code> · <a href="dist/sakura-washi-ca7795f4.agtheme">Download .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/latte-cloud"><img src="themes/latte-cloud/assets/home.webp" width="420" alt="Latte Cloud"/></a><br/><strong><a href="themes/latte-cloud">Latte Cloud</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/eff1f5/eff1f5.png" width="12" height="12" alt="#eff1f5"/> <img src="https://placehold.co/12x12/4f5bd5/4f5bd5.png" width="12" height="12" alt="#4f5bd5"/> <img src="https://placehold.co/12x12/383b52/383b52.png" width="12" height="12" alt="#383b52"/> · Light · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>Soft misty grey palette inspired by Catppuccin Latte with sunny clouds, easy on the eyes.</sub><br/><sub><code>yuzhiqiang1993/latte-cloud</code> · <a href="dist/latte-cloud-4fc6a70a.agtheme">Download .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/matcha-mist"><img src="themes/matcha-mist/assets/home.webp" width="420" alt="Matcha Mist"/></a><br/><strong><a href="themes/matcha-mist">Matcha Mist</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/f5f2e6/f5f2e6.png" width="12" height="12" alt="#f5f2e6"/> <img src="https://placehold.co/12x12/3f6f46/3f6f46.png" width="12" height="12" alt="#3f6f46"/> <img src="https://placehold.co/12x12/364035/364035.png" width="12" height="12" alt="#364035"/> · Light · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 install<br/><sub>Warm cream paper with misty bamboo groves, following Everforest Light for long reading sessions.</sub><br/><sub><code>yuzhiqiang1993/matcha-mist</code> · <a href="dist/matcha-mist-0c0fa1f6.agtheme">Download .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/nordic-snow"><img src="themes/nordic-snow/assets/home-light.webp" width="420" alt="Nordic Snow"/></a><br/><strong><a href="themes/nordic-snow">Nordic Snow</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/141b26/141b26.png" width="12" height="12" alt="#141b26"/> <img src="https://placehold.co/12x12/7cc4e6/7cc4e6.png" width="12" height="12" alt="#7cc4e6"/> <img src="https://placehold.co/12x12/e7eef7/e7eef7.png" width="12" height="12" alt="#e7eef7"/> <img src="https://placehold.co/12x12/f6f8fb/f6f8fb.png" width="12" height="12" alt="#f6f8fb"/> · Light & Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>Light &amp; Dark pair: pale Nordic snow ridges by day, animated aurora and snowfall by night.</sub><br/><sub><code>yuzhiqiang1993/nordic-snow</code> · <a href="dist/nordic-snow-1ad724f4.agtheme">Download .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/floating-greenhouse"><img src="themes/floating-greenhouse/assets/greenhouse-daylight.svg" width="420" alt="Floating Greenhouse"/></a><br/><strong><a href="themes/floating-greenhouse">Floating Greenhouse</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0a151c/0a151c.png" width="12" height="12" alt="#0a151c"/> <img src="https://placehold.co/12x12/34d399/34d399.png" width="12" height="12" alt="#34d399"/> <img src="https://placehold.co/12x12/e3f4ec/e3f4ec.png" width="12" height="12" alt="#e3f4ec"/> <img src="https://placehold.co/12x12/eaf2ea/eaf2ea.png" width="12" height="12" alt="#eaf2ea"/> · Light & Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 install<br/><sub>16-bit pixel floating greenhouse in Light and Dark: drifting clouds by day, fireflies by night.</sub><br/><sub><code>yuzhiqiang1993/floating-greenhouse</code> · <a href="dist/floating-greenhouse-a5df1555.agtheme">Download .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/porcelain-ink"><img src="themes/porcelain-ink/assets/porcelain-day.svg" width="420" alt="Porcelain Ink"/></a><br/><strong><a href="themes/porcelain-ink">Porcelain Ink</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0b1018/0b1018.png" width="12" height="12" alt="#0b1018"/> <img src="https://placehold.co/12x12/60a5fa/60a5fa.png" width="12" height="12" alt="#60a5fa"/> <img src="https://placehold.co/12x12/e8edf5/e8edf5.png" width="12" height="12" alt="#e8edf5"/> <img src="https://placehold.co/12x12/f5f3ec/f5f3ec.png" width="12" height="12" alt="#f5f3ec"/> · Light & Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>Porcelain-blue ink wash in Light and Dark: glazed paper daylight and moonlit ink peaks.</sub><br/><sub><code>yuzhiqiang1993/porcelain-ink</code> · <a href="dist/porcelain-ink-ee73972c.agtheme">Download .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/iron-pink"><img src="themes/iron-pink/assets/home-light.svg" width="420" alt="Iron Pink"/></a><br/><strong><a href="themes/iron-pink">Iron Pink</a></strong> <code>v1.0.1</code><br/><img src="https://placehold.co/12x12/0f0c12/0f0c12.png" width="12" height="12" alt="#0f0c12"/> <img src="https://placehold.co/12x12/ff4d94/ff4d94.png" width="12" height="12" alt="#ff4d94"/> <img src="https://placehold.co/12x12/f5eef3/f5eef3.png" width="12" height="12" alt="#f5eef3"/> <img src="https://placehold.co/12x12/f8f4f7/f8f4f7.png" width="12" height="12" alt="#f8f4f7"/> · Light & Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>High-contrast tactical pink in Light and Dark: obsidian &amp; cool porcelain shells paired with electric hot pink, icy cyan accents, and an animated mecha prism wallpaper.</sub><br/><sub><code>yuzhiqiang1993/iron-pink</code> · <a href="dist/iron-pink-90adab86.agtheme">Download .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/kyoto-midnight-rain"><img src="themes/kyoto-midnight-rain/assets/kyoto-rain.svg" width="420" alt="Kyoto Midnight Rain"/></a><br/><strong><a href="themes/kyoto-midnight-rain">Kyoto Midnight Rain</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/0c0e17/0c0e17.png" width="12" height="12" alt="#0c0e17"/> <img src="https://placehold.co/12x12/f59e0b/f59e0b.png" width="12" height="12" alt="#f59e0b"/> <img src="https://placehold.co/12x12/ece7df/ece7df.png" width="12" height="12" alt="#ece7df"/> · Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 install<br/><sub>Midnight shrine rain with warm amber lanterns and drifting petals on a soft dark canvas.</sub><br/><sub><code>yuzhiqiang1993/kyoto-midnight-rain</code> · <a href="dist/kyoto-midnight-rain-0f63387e.agtheme">Download .agtheme</a></sub></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/abyssal-biolume"><img src="themes/abyssal-biolume/assets/abyssal-biolume.svg" width="420" alt="Abyssal Biolume"/></a><br/><strong><a href="themes/abyssal-biolume">Abyssal Biolume</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/040d18/040d18.png" width="12" height="12" alt="#040d18"/> <img src="https://placehold.co/12x12/22d3ee/22d3ee.png" width="12" height="12" alt="#22d3ee"/> <img src="https://placehold.co/12x12/e2f5fb/e2f5fb.png" width="12" height="12" alt="#e2f5fb"/> · Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 0 installs<br/><sub>Deep-sea blue-teal dark theme with glowing jellyfish and drifting caustic light beams.</sub><br/><sub><code>yuzhiqiang1993/abyssal-biolume</code> · <a href="dist/abyssal-biolume-dc40e06a.agtheme">Download .agtheme</a></sub></td>
    <td width="50%" valign="top"><a href="themes/sunken-dragon"><img src="themes/sunken-dragon/assets/sunken-dragon.svg" width="420" alt="Sunken Dragon"/></a><br/><strong><a href="themes/sunken-dragon">Sunken Dragon</a></strong> <code>v1.0.0</code><br/><img src="https://placehold.co/12x12/131117/131117.png" width="12" height="12" alt="#131117"/> <img src="https://placehold.co/12x12/f97316/f97316.png" width="12" height="12" alt="#f97316"/> <img src="https://placehold.co/12x12/f4f1ea/f4f1ea.png" width="12" height="12" alt="#f4f1ea"/> · Dark · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a> ✨ · 1 install<br/><sub>Monokai-inspired charcoal dark palette with lava-orange accents, citadel silhouettes, and dragon fire.</sub><br/><sub><code>yuzhiqiang1993/sunken-dragon</code> · <a href="dist/sunken-dragon-e141d72c.agtheme">Download .agtheme</a></sub></td>
  </tr>
</table>
<!-- AUTO:GALLERY_EN:END -->

### For AI Agents & Contributors

- **AI Agent Instructions**: Read **[AGENTS.md](AGENTS.md)** for the full schema, contrast floors, SVG security rules, SHA-256 install flow, and PR checklist.
- **Pull Request**: Add your `/theme` folder under `themes/<your-github-handle>/<theme-slug>/` and run `node scripts/build-registry.mjs --check` (do not edit `dist/`, `registry.json`, or `README.md`). Our PR bot posts an automatic palette swatch & WCAG contrast preview report; merging into `main` triggers CI to build `.agtheme` archives, update `registry.json`, refresh this `README.md`, and purge jsDelivr cache. See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Issue Submission**: Prefer not to use Git? Open a [Submit a Theme issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) with your `.agtheme` package or repository link.

## License

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) — source-available; MIT-style permissive terms for everyone except Anthropic, PBC.
