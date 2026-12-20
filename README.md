# Antigravity Themes

[English](#english) | [中文](#中文)

Community theme registry for **Antigravity App** and **Antigravity Studio**.

Every theme here follows the official Antigravity `/theme` plugin specification (`plugin.json` + `themes/*.json` + `assets/*`, zero scripts). You can browse and install any theme with one click inside **Antigravity Studio**, or drop its `.agtheme` package straight into `~/.gemini/config/plugins/`.

---

## 中文

### 怎么用

- **在 Antigravity Studio 里一键安装（推荐）**
  打开 **宿主增强 → 宿主主题 → 社区主题广场**，点 **预览编辑** 可以直接进 1:1 主题工坊实时试看或微调，点 **安装** 会校验 SHA-256 与安全规则后写入 `~/.gemini/config/plugins/`，随后在 Antigravity App「设置 → 外观 → 预设」中切换。
- **手动安装**
  下载本仓库 `dist/<id>.agtheme`（标准 ZIP），解压到 `~/.gemini/config/plugins/<id>/` 即可。

### 收录主题（10 套）

| 主题 | 唯一标识 | 模式 | 风格简介 | 归档 |
| :--- | :--- | :--- | :--- | :--- |
| 樱雪和纸 · Sakura Washi | `yuzhiqiang1993/sakura-washi` | 浅色 | 暖白宣纸底色配水彩樱花，参考 Rosé Pine Dawn | [`sakura-washi-ca7795f4.agtheme`](dist/sakura-washi-ca7795f4.agtheme) |
| 拿铁云窗 · Latte Cloud | `yuzhiqiang1993/latte-cloud` | 浅色 | Catppuccin Latte 雾灰底色与晴天积云插画 | [`latte-cloud-4fc6a70a.agtheme`](dist/latte-cloud-4fc6a70a.agtheme) |
| 抹茶晨雾 · Matcha Mist | `yuzhiqiang1993/matcha-mist` | 浅色 | 米白纸底配晨雾竹林，走 Everforest Light 路线 | [`matcha-mist-0c0fa1f6.agtheme`](dist/matcha-mist-0c0fa1f6.agtheme) |
| 初雪极境 · Nordic Snow | `yuzhiqiang1993/nordic-snow` | 日夜双模式 | 白天北欧雪岭，夜晚极光与落雪动效 | [`nordic-snow-1ad724f4.agtheme`](dist/nordic-snow-1ad724f4.agtheme) |
| 浮空温室 · Floating Greenhouse | `yuzhiqiang1993/floating-greenhouse` | 日夜双模式 | 16-bit 像素浮空玻璃温室，晴空流云 / 夜空萤火 | [`floating-greenhouse-a5df1555.agtheme`](dist/floating-greenhouse-a5df1555.agtheme) |
| 青花山岚 · Porcelain Ink | `yuzhiqiang1993/porcelain-ink` | 日夜双模式 | 宣纸釉青与月下墨山水墨配色 | [`porcelain-ink-ee73972c.agtheme`](dist/porcelain-ink-ee73972c.agtheme) |
| 猛男粉 · Iron Pink | `yuzhiqiang1993/iron-pink` | 日夜双模式 | 暗夜钛黑与冷瓷白骨架配电光猛男粉、冰青撞色及机甲棱晶壁纸 | [`iron-pink-90adab86.agtheme`](dist/iron-pink-90adab86.agtheme) |
| 京都夜雨 · Kyoto Midnight Rain | `yuzhiqiang1993/kyoto-midnight-rain` | 暗色 | 深夜雨幕、暖黄灯笼与飘落樱花 | [`kyoto-midnight-rain-0f63387e.agtheme`](dist/kyoto-midnight-rain-0f63387e.agtheme) |
| 深渊荧光 · Abyssal Biolume | `yuzhiqiang1993/abyssal-biolume` | 暗色 | 深海青蓝暗底，带荧光水母与光束动效 | [`abyssal-biolume-dc40e06a.agtheme`](dist/abyssal-biolume-dc40e06a.agtheme) |
| 沉渊火龙 · Sunken Dragon | `yuzhiqiang1993/sunken-dragon` | 暗色 | Monokai 炭黑熔岩配色，古堡与喷火巨龙壁纸 | [`sunken-dragon-e141d72c.agtheme`](dist/sunken-dragon-e141d72c.agtheme) |

### 分享你的主题

你做好一套主题后，可以通过两种方式进广场：

1. **直接提 PR（最快）**：把主题目录放到 `themes/<your-github-handle>/<theme-slug>/`（不同作者可自由使用相同主题名，CI 会联合你的作者标识与主题名自动生成全局唯一 ID 并隔离安装与计数），本地跑一遍 `node scripts/build-registry.mjs --check` 确认无报错即可提 PR。合并到 `main` 后，GitHub Actions 会自动打包 `.agtheme` 并更新 `registry.json`。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。
2. **用 Issue 投稿**：不想折腾 Git，可以直接用 [Submit a Theme Issue 模板](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) 附上 `.agtheme` 或你的公开仓库链接。

---

## English

### Usage

- **One-click inside Antigravity Studio (Recommended)**
  Open **Host Enhancements → Host Themes → Community Themes**. Click **Preview** to inspect or tweak the theme in the 1:1 workbench, or click **Install** to verify SHA-256 + security rules and write it into `~/.gemini/config/plugins/`. Then select it in Antigravity App (**Settings → Appearance → Preset**).
- **Manual install**
  Download any `dist/<id>.agtheme` archive (standard ZIP) and extract it to `~/.gemini/config/plugins/<id>/`.

### Included Themes

All 10 curated themes above are indexed in [`registry.json`](registry.json) with SHA-256 digests and prebuilt `.agtheme` packages under [`dist/`](dist/).

### Submitting Your Theme

1. **Pull Request**: Add your `/theme` folder under `themes/<your-github-handle>/<theme-slug>/` (different authors can safely share the same theme name—CI derives a deterministic author+slug unique ID for packaging, install isolation, and stats) and run `node scripts/build-registry.mjs --check`. Merging into `main` triggers CI to build `dist/*.agtheme` and update `registry.json` automatically. See [CONTRIBUTING.md](CONTRIBUTING.md).
2. **Issue Submission**: Open a [Submit a Theme issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) with your `.agtheme` package or public repository link.

## License

MIT — see [LICENSE](LICENSE).
