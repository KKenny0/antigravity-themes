# Contributing to Antigravity Themes

欢迎把你做的 Antigravity `/theme` 主题分享到广场。无论你是用 Antigravity Studio 主题工坊导出，还是自己手写配置，按下面几步就能通过自动化校验并上线。

---

## 目录结构

推荐在 `themes/` 下按**作者命名空间 + 主题名**建两层目录（全部仅允许小写字母、数字和 `-`），这样即使多位作者投稿同名主题，也不会在仓库目录、安装包或 Antigravity 宿主里互相覆盖：

```text
themes/<your-github-handle>/<theme-slug>/
├── plugin.json           # 必填：主题包元信息
├── meta.json             # 可选：补充中文名、中文简介与标签
├── themes/
│   ├── light.json        # 至少提供 1 个暗色或浅色主题 JSON/JSONC
│   └── dark.json
└── assets/               # 可选：SVG / WebP / PNG / JPEG 壁纸
    └── home.webp
```

> **唯一标识与防冲突机制**：构建脚本会联合你的作者标识（优先 GitHub 用户名）与目录 `theme-slug` 自动生成全局唯一的逻辑标识 `uid`（`<author>/<theme-slug>`）和安装 ID（`<theme-slug>-<8位指纹>`），并在打包 `.agtheme` 时自动为变体 `id` 与跨作者同名 `label` 做隔离，同时独立统计下载量与创作者榜积分。

### `plugin.json` 示例

在 `author.url` 中填入你的 GitHub 主页地址后，Antigravity Studio 主题广场会自动展示你的头像、作者名片链接，并将你的作品计入**创作者榜**。

```json
{
  "name": "my-theme",
  "displayName": "My Theme",
  "description": "Short English description for your theme.",
  "version": "1.0.0",
  "author": {
    "name": "Your Name",
    "url": "https://github.com/your-handle"
  }
}
```

### `meta.json`（可选，方便中文用户）

如果不提供，广场会直接展示 `plugin.json` 中的内容；提供后会自动在中英文界面间切换展示：

```json
{
  "label_zh": "我的主题",
  "display_name_zh": "我的主题",
  "display_name_en": "My Theme",
  "description_zh": "一句简短的中文说明。",
  "description_en": "Short English description for your theme.",
  "tags": ["light", "minimal"]
}
```

---

## 规范与安全检查

CI（`node scripts/build-registry.mjs --check`）会对每个主题目录执行以下检查：

1. **纯主题包**：只允许 `plugin.json`、`meta.json`、`themes/*.json(c)` 和 `assets/*`，不接受脚本、MCP、hooks 或可执行文件。
2. **避免占用内置保留名**：`themes/*.json` 中的 `label` 不能与 Antigravity 官方内置预设同名（例如 `Default`、`Catppuccin`、`Everforest`、`Gruvbox Material`、`One Dark`、`Solarized` 等）。
3. **壁纸与体积限制**：
   - 允许 `svg`、`png`、`webp`、`jpg`、`jpeg`；图片魔数需与扩展名匹配。
   - 单张壁纸不超过 4 MB，单个主题包总计不超过 10 MB。
   - SVG 内严禁包含 `<script>`、`javascript:`、`foreignObject`、`on*=` 事件或外部资源 `href`/`url(...)`（只允许静态图形与纯 CSS `@keyframes` 动画）。
4. **必须有合法色板**：`seeds` 需提供有效的十六进制 `background`、`foreground`、`primary`、`primaryForeground`、`codeForeground`。
5. **语义化版本号**：`plugin.json` 中的 `version` 需采用 `major.minor.patch` 格式（如 `1.0.0`）。后续优化主题配色或壁纸时，只需调高版本号（例如 `1.0.0` → `1.1.0`）提 PR，已装该主题的用户会在 Studio 中看到「有新版 / 更新 v1.1.0」提示并可一键升级。

---

## 本地校验与提 PR

```bash
# 校验所有主题（无需安装 npm 依赖，Node 18+ 直接跑）
node scripts/build-registry.mjs --check
```

PR 里**不需要**手动提交 `dist/*.agtheme` 或修改 `registry.json`（只改 `themes/<your-github-handle>/<theme-slug>/` 即可）。PR 合并到 `main` 后，GitHub Actions 会自动重新打包并提交最新的 `dist/` 与 `registry.json`。

---

## 不熟悉 Git？

可以直接填写 [Submit a Theme Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml)，附上你在 Antigravity Studio 里导出的 `.agtheme` 文件或你的公开仓库地址。
