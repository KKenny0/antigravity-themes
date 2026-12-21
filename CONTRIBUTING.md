# Contributing to Antigravity Themes

**简体中文** · [English](CONTRIBUTING.en.md)

欢迎把你设计的 Antigravity `/theme` 主题分享到社区广场。无论你是手写配色、用 **AI 助手协作生成**，还是通过 **Antigravity Studio 主题工坊** 可视化导出，只要通过自动校验即可合并上线。

---

## 投稿上榜与创作者激励

每一份被合并的主题都会自动获得全站曝光与长期数据同步：

1. **自动上架 Antigravity Studio 主题广场**：全球 Studio 用户可在客户端一键预览、二创和安装你的作品。
2. **登上社区创作者贡献墙 & 排行榜**：`README.md` 与 Studio 客户端都会展示你的 **GitHub 头像、昵称、个人主页链接、作品数与实时安装数**。
3. **社区独立争榜（不与官方抢位）**：官方首发精选单独标注展示，社区创作者独立竞争 **🥇 / 🥈 / 🥉 社区榜席位**；热门主题榜按真实安装量全站排序，单靠一套高质量爆款主题同样可以登顶。
4. **实时安装统计与版本推送**：Studio 客户端安装后会自动去重上报安装数，CI 定时汇总回写到 `registry.json` 与 `README.md`；日后调高 `version`（如 `1.0.0 → 1.1.0`）提 PR，所有已安装用户都会收到升级提醒。

### 积分与排名规则

```text
创作者积分 = 收录主题数 × 100 + 日夜双模式主题数 × 25 + 累计安装数 × 1
```

- 相同积分时，依次按累计安装数、主题数与名称排序。
- 双模式（同时提供 `light` 与 `dark`）体验更完整，额外奖励 `+25` 分。
- 记得在 `plugin.json` 的 `author.url` 填入你的 GitHub 主页地址（如 `https://github.com/your-handle`），系统会自动关联头像与主页链接。

---

## 三种参与方式

### 方式一：让 AI 助手帮你创作并提 PR（最快）

本仓库根目录提供了机器友好的 [AGENTS.md](AGENTS.md)，主流 AI 编程工具（Antigravity、Claude Code、Codex、Cursor 等）都能直接读懂并严格按规范生成主题。

Fork 并克隆仓库后，直接对你的 AI 助手说：

> 请先阅读本仓库的 `AGENTS.md` 和 `themes/iron-pink/` 作为参考，在 `themes/<你的GitHub用户名>/<主题英文名>/` 下为我设计一套「xxx 风格」的日夜双模式 Antigravity 主题（含完整 18 项 syntax 高亮和 `home`/`chat`/`chatColumn` 动态 SVG 壁纸），用脚本验算所有配色达到 WCAG AA 对比度，并跑通 `node scripts/build-registry.mjs --check`。不要改动 `dist/`、`registry.json` 和 `README.md`。

### 方式二：用 Antigravity Studio 主题工坊可视化调校

打开 **Antigravity Studio → 应用定制 → 外观主题**，1:1 实时预览配色与壁纸，调校完成后导出 `.agtheme`（标准 ZIP），解压放到 `themes/<your-github-handle>/<theme-slug>/` 提 PR，或直接走 [Submit a Theme Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) 上传附件。

### 方式三：手工编写标准目录

在 `themes/` 下按**作者命名空间 + 主题名**建两层目录（全部仅允许小写字母、数字和 `-`），这样即使多位作者投稿同名主题，也不会在仓库目录、安装包或 Antigravity 宿主里互相覆盖：

```text
themes/<your-github-handle>/<theme-slug>/
├── plugin.json           # 必填：主题包元信息与 SemVer 版本号
├── meta.json             # 推荐：补充中文名、中文简介与标签
├── themes/
│   ├── light.json        # 必填：必须同时提供 light 和 dark 双模式
│   └── dark.json
└── assets/               # 可选：SVG / WebP / PNG / JPEG 壁纸
    ├── home-dark.svg
    └── home-light.svg
```

> **唯一标识与防冲突机制**：构建脚本会联合你的作者标识（优先 GitHub 用户名）与目录 `theme-slug` 自动生成全局唯一的逻辑标识 `uid`（`<author>/<theme-slug>`）和安装 ID（`<theme-slug>-<8位指纹>`），并在打包 `.agtheme` 时自动隔离变体 `id` 与跨作者同名 `label`。

#### `plugin.json` 示例

```json
{
  "name": "my-theme",
  "displayName": "我的主题 · My Theme",
  "description": "Short English description for your theme.",
  "version": "1.0.0",
  "author": {
    "name": "Your Name",
    "url": "https://github.com/your-handle"
  }
}
```

#### `meta.json` 示例（仅允许中英文 `en` / `zh-CN`）

```json
{
  "i18n": {
    "en": {
      "displayName": "My Theme",
      "description": "Short English description for your theme.",
      "labels": { "light": "My Theme", "dark": "My Theme" }
    },
    "zh-CN": {
      "displayName": "我的主题",
      "description": "一句简短自然的中文说明。",
      "labels": { "light": "我的主题", "dark": "我的主题" }
    }
  },
  "tags": ["dual", "light", "dark"]
}
```

> 多语言键仅接受中文（`zh-CN`）与英文（`en`），其他语种键会在 CI 校验阶段报错；未提供中文时默认以英文展示。构建时会自动把规范化的 `i18n` 写入 `.agtheme` 内的 `plugin.json`，让主题在 Studio 中离线随语言切换。

---

## 规范与安全检查

PR 提交后，CI（`node scripts/build-registry.mjs --check`）会自动运行校验并生成主题预览报告，检查以下红线：

1. **目录边界与所有权保护**：社区 PR 仅允许修改你本人 GitHub 用户名对应的 `themes/<your-github-handle>/<theme-slug>/`，且 `plugin.json` 的 `author.url` 必须指向你的 GitHub 主页。严禁修改他人主题、官方主题、`scripts/`、`.github/` 或 `dist/`/`registry.json`/`README.md`/`README.zh-CN.md` 等自动生成文件，CI 会直接拦截。
2. **强制日夜双模式**：每套投稿主题都必须同时提供 `light` 和 `dark` 两个变体。
3. **纯主题包**：只允许 `plugin.json`、`meta.json`、`themes/*.json(c)` 和 `assets/*`，不接受脚本、MCP、hooks 或可执行文件。
4. **避免占用内置保留名**：`themes/*.json` 中的 `label` 不能与 Antigravity 官方内置预设同名（例如 `Default`、`Catppuccin`、`Everforest`、`Gruvbox Material`、`One Dark Pro`、`Tokyo Night`、`Solarized Dark` 等）。
5. **壁纸与体积限制**：
   - 允许 `svg`、`png`、`webp`、`jpg`、`jpeg`；图片魔数需与扩展名匹配。
   - 单张 SVG 不超过 512 KB，光栅图不超过 4 MB，单个主题包归档不超过 20 MB。
   - SVG 内严禁包含 `<script>`、`javascript:`、`foreignObject`、`on*=` 事件、`<!DOCTYPE` 或外部资源 `href`/`url(...)`（仅允许静态图形与纯 CSS `@keyframes` 动画，推荐配合 `@media (prefers-reduced-motion: reduce)`）。
6. **必须有合法色板与 WCAG AA 对比度（CI 硬门禁）**：`seeds` 需提供有效的不透明十六进制 `background`、`foreground`、`primary`（建议完整补齐 `primaryForeground`、`codeForeground` 与 18 项 `syntax` token）。CI 强制检查正文对比度 `>= 4.5:1`、按钮对比度 `>= 4.5:1`、注释对比度 `>= 3.0:1`。
7. **语义化版本号递增**：`plugin.json` 中的 `version` 需采用 `major.minor.patch` 格式（如 `1.0.0`）。更新已有主题时必须调高版本号，否则 CI 会拦截。
8. **可选：输入框互动伙伴（`composerPet`）**：想要像官方 Studio 主题一样在输入框上沿拥有随思考/编辑文件/飙速输出/等待确认/多子代理实时联动的专属像素伙伴，只需按 [Composer Pet 制作规范](docs/COMPOSER_PET_SPEC.md) 提供 1 张 4×8 或 8×8 透明 PNG/WebP 精灵图（`≤ 128 KiB`）并在 `plugin.json` 声明 `composerPet`，零 JS 即可获得全套细化动效。参考样板：`themes/antigravity-studio/`。

---

## 本地校验与提 PR

```bash
# 校验所有主题（无需安装 npm 依赖，Node 18+ 直接运行）
node scripts/build-registry.mjs --check
```

PR 里**只需提交 `themes/<your-github-handle>/<theme-slug>/`**，**不需要**手动修改 `dist/*.agtheme`、`i18n/*.json`、`registry.json`、`README.md` 或 `README.zh-CN.md` 自动生成区块。合并到 `main` 后，GitHub Actions 会自动重新打包、更新索引与静态语言包、刷新中英文 README 创作者榜与画廊，并清理 CDN 缓存。

---

## 不熟悉 Git？

直接填写 [Submit a Theme Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml)，附上你在 Antigravity Studio 导出的 `.agtheme` 文件或你的公开仓库链接，维护者会帮你审核收录并署上你的 GitHub 账号。
