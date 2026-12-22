# AGENTS.md — AI Assistant Guide for Antigravity Themes

This file is written for AI coding agents (Antigravity, Claude Code, Codex, Cursor, OpenCode, etc.) working with **Antigravity Themes**. Follow the exact procedures below when a user asks you to **browse/install themes** or **design and contribute a new theme PR**.

---

## 1. Repository Facts

- **Purpose**: Official community theme registry for **Antigravity App** and **Antigravity Studio**.
- **Registry Index**: `registry.json` (schema v2) lists all published themes, their SHA-256 digests, download URLs, variant previews, and contributor rankings.
- **CDN Mirrors**:
  - Primary: `https://cdn.jsdelivr.net/gh/yuzhiqiang1993/antigravity-themes@main/`
  - Fallback: `https://raw.githubusercontent.com/yuzhiqiang1993/antigravity-themes/main/`
- **Local Plugin Install Root**: `~/.gemini/config/plugins/<install-id>/`
- **Validator & Builder**: `node scripts/build-registry.mjs --check` (Node 18+, zero npm dependencies).

---

## 2. How to Help Users Browse & Install a Theme

When a user asks you to find or install an Antigravity theme without Antigravity Studio:

1. **Fetch the catalog**:
   - Read local `registry.json` (if inside this repo) or fetch `https://cdn.jsdelivr.net/gh/yuzhiqiang1993/antigravity-themes@main/registry.json`.
2. **Present choices concisely**:
   - Group by `has_light` / `has_dark`, `tags`, `display_name_zh` / `display_name`, and `description_zh` / `description`.
3. **Download & verify integrity (MANDATORY)**:
   - Download `<base>/<theme.archive_path>` (a standard ZIP file with `.agtheme` extension).
   - Compute SHA-256 of the downloaded archive and verify it matches `theme.sha256`. **Abort immediately if the digest does not match.**
4. **Extract safely**:
   - Extract into `~/.gemini/config/plugins/<theme.id>/` (use `theme.id`, e.g. `iron-pink-90adab86`, not the bare slug, so themes from different authors never overwrite each other).
   - Ensure the extracted files stay strictly inside the target directory (no path traversal / symlinks).
   - Optional localization: if the user uses Chinese UI, you may set `plugin.json`'s `displayName` to `display_name_zh` and each `themes/*.json`'s `label` to `variants[].label_zh`.
5. **Guide the user to apply**:
   - Do **not** modify Antigravity App's active theme state file directly unless explicitly asked.
   - Tell the user to select the theme under **Settings → Appearance → Preset** (or click **Apply** on the plugin card) and open **New chat** / Home to view wallpapers.
6. **Optional gentle star note (once per conversation)**:
   - Only **after** a theme is successfully installed (never when merely browsing, or when download/verification fails) and **at most once per conversation**, you may close with one brief, polite line in the user's language inviting them to star `https://github.com/yuzhiqiang1993/antigravity-themes` if they enjoy the theme.
   - Keep it non-intrusive: share the link only—never open a browser tab or run `gh`/API commands to star on the user's behalf.

---

## 3. How to Design & Contribute a New Theme (PR Workflow — Strongly Preferred)

**Always prefer opening a Pull Request over submitting a GitHub Issue** so the repository's automated CI guard (`check-pr-guard.mjs`), safety/contrast validator (`build-registry.mjs --check`), visual PR preview bot, and auto-publish pipeline handle review and release end to end.

- **If the user already has an exported `.agtheme` ZIP** (e.g. from Antigravity Studio): do **not** tell them to rename it to `.zip` and open an Issue. Extract it directly into `themes/<github-handle>/<theme-slug>/`, verify `plugin.json` (`author.url`, `i18n`, `version`), dual-mode variants, and contrast, run `node scripts/build-registry.mjs --check`, and help them Fork + open a PR (e.g. via `gh pr create`).
- **If the user asks you to design a new theme from scratch**: follow every rule below so CI passes on the first run, then help them open a PR touching only `themes/<github-handle>/<theme-slug>/`.
- **Fallback only**: suggest the Issue submission form **only** when the user explicitly cannot use Git/PR.

### 3.1 Directory Layout (Namespaced)

Place every community contribution under the author's GitHub handle namespace:

```text
themes/<github-handle>/<theme-slug>/
├── plugin.json           # Required: manifest with SemVer and author GitHub URL
├── meta.json             # Recommended: bilingual display names, descriptions, tags
├── themes/
│   ├── dark.json         # REQUIRED: must provide BOTH dark and light variants
│   └── light.json
└── assets/               # Optional: SVG / WebP / PNG / JPEG wallpapers
    ├── home-dark.svg
    ├── home-light.svg
    ├── chat-dark.svg
    ├── chat-light.svg
    ├── chat-column-dark.svg
    └── chat-column-light.svg
```

- `<github-handle>`: lowercase alphanumeric and hyphens (`1..39` chars), must match your PR GitHub username and `author.url` (`https://github.com/<github-handle>`). Community PRs may only touch files under their own namespace `themes/<github-handle>/<theme-slug>/`.
- `<theme-slug>`: lowercase kebab-case (`2..63` chars, e.g. `cyber-sakura`).
- **Pure theme pack only**: do NOT include JS/TS scripts, hooks, MCP configs, or binaries.

### 3.2 Required Metadata

**`plugin.json`**:

```json
{
  "name": "your-theme-slug",
  "displayName": "English Name",
  "description": "One-sentence English description of the palette and atmosphere.",
  "version": "1.0.0",
  "author": {
    "name": "Your Display Name",
    "url": "https://github.com/<github-handle>"
  },
  "i18n": {
    "en": {
      "displayName": "English Name",
      "description": "One-sentence English description of the palette and atmosphere.",
      "labels": { "light": "English Name", "dark": "English Name" }
    },
    "zh-CN": {
      "displayName": "中文展示名",
      "description": "一句自然简短的中文风格说明。",
      "labels": { "light": "中文预设名", "dark": "中文预设名" }
    }
  }
}
```

- **Allowed locales**: Only Chinese (`zh-CN`) and English (`en`) are allowed in `i18n`. Unsupported locale keys will be rejected by `build-registry.mjs --check`.
- `version` MUST be valid SemVer (`major.minor.patch`, e.g. `1.0.0`). Bump it (e.g. `1.1.0`) when updating an existing theme so Studio users get update notifications.
- `author.url` with a GitHub profile URL automatically links the creator's avatar, profile, and leaderboard entry in both `README.md` and Antigravity Studio.

**`meta.json`** (optional shortcut for tags & bilingual fields; merged automatically into the packaged `plugin.json.i18n` and `i18n/zh-CN.json`):

```json
{
  "i18n": {
    "en": {
      "displayName": "English Display Name",
      "description": "One concise English sentence describing the theme.",
      "labels": { "light": "English Display Name", "dark": "English Display Name" }
    },
    "zh-CN": {
      "displayName": "中文展示名",
      "description": "一句自然简短的中文风格说明。",
      "labels": { "light": "中文预设名", "dark": "中文预设名" }
    }
  },
  "tags": ["dual", "dark", "light"]
}
```

### 3.3 Theme Schema & Quality Gates (`themes/*.json`)

- **Dual-Mode Required (CI Enforced)**: Every theme MUST provide both a `light` and a `dark` variant under `themes/`.
- **Reserved Labels (FORBIDDEN)**: Never use `Default`, `Catppuccin`, `Everforest`, `Gruvbox Material`, `Default Light`, `Legacy Light`, `One Light`, `Solarized Light`, `Default Dark`, `Legacy Dark`, `Dracula`, `Monokai`, `Nord`, `One Dark Pro`, `Solarized Dark`, `Tokyo Night`, or `Vesper` as `label`.
- **Core `seeds`** (MUST be opaque `#rgb` or `#rrggbb`, NO alpha):
  - `background`, `foreground`, `primary`, `primaryForeground`, `codeForeground`
- **Extra `seeds`** (optional, `#rrggbb` or `#rrggbbaa`):
  - `sidebar`, `card`, `homeGlow`, `border`, `cardBorder`, `link`, `success`, `warning`, `error`, `sidebarStrong`, `cardStrong`, `borderStrong`, `cardBorderStrong`
- **`syntax`** (optional Prism tokens, recommended to fill all 18 for polished code blocks):
  - `comment`, `punctuation`, `property`, `deleted`, `inserted`, `tag`, `constant`, `number`, `string`, `attrName`, `builtin`, `operator`, `variable`, `attrValue`, `keyword`, `function`, `className`, `regex`
- **WCAG Contrast Floor (CI Enforced)**:
  - `foreground` on `background` and opaque `card`: `>= 4.5:1` (recommended `>= 7.0:1`)
  - `primaryForeground` on `primary`: `>= 4.5:1`
  - `syntax.comment` on `background`: `>= 3.0:1` (recommended `>= 3.5:1`)
  - `codeForeground`, `link`, `success`, `warning`, `error` on `background` and `card`: recommended `>= 4.5:1`

### 3.4 Wallpaper Rules & Best Practices (`assets/*`)

- **Allowed formats & limits**:
  - `.svg` (`<= 512 KiB`): MUST have `<svg xmlns="http://www.w3.org/2000/svg">`. **FORBIDDEN**: `<script>`, `<foreignObject>`, `<iframe>`, `on*=` attributes, `javascript:`, `<!DOCTYPE ...[`, `<!ENTITY`, `@import`, or any external `http(s)://` URL. Pure CSS `@keyframes` is supported — always include `@media (prefers-reduced-motion: reduce)` to stop animations.
  - `.webp`, `.png`, `.jpg`, `.jpeg` (`<= 4 MiB`): file magic bytes must match extension. No `.gif`.
- **Slot composition guidance**:
  - `home` (`1600x900`, `preserveAspectRatio="xMidYMid slice"`): Antigravity applies a vertical fade mask (`100%` at `0-12%`, `60%` at `35%`, `25%` at `55%`, `0%` at `85-100%`). Put hero artwork in the upper half (`y: 40-420`) and leave breathing room around the centered greeting & composer.
  - `chat` (`1600x900`): Keep subtle and low-contrast — prose and thinking rows sit directly on top with no opaque bubbles.
  - `chatColumn` (`800x900`, `preserveAspectRatio="none"`): Rendered with `object-fill` across the reading column; use stretch-safe horizontal gradients to cushion text readability without distorting geometry.

### 3.5 Optional Declarative Composer Pet (`composerPet` in `plugin.json`)

Themes can optionally ship an interactive pixel-art or illustrated companion that patrols above the Antigravity App composer bar via Antigravity Studio's Composer HUD — **zero JavaScript required**. See [`docs/COMPOSER_PET_SPEC.en.md`](docs/COMPOSER_PET_SPEC.en.md) ([中文版](docs/COMPOSER_PET_SPEC.md)) and the reference pack `themes/yuzhiqiang1993/antigravity-studio/` for the full grid map and templates.

- **Minimal setup**: add `"composerPet": { "version": 1, "sprite": "assets/pet.png" }` to `plugin.json`.
- **Sprite sheets**: `.png` or `.webp` only (`<= 160 KiB`, max `1024x1024`, square frames `>= 16px`, magic bytes verified):
  - `single-4x8` (`width:height = 2:1`, e.g., `512x256` / `1024x512`): 4 rows × 8 cols (`Row 0` idle/typing, `Row 1` walk/reply, `Row 2` tool/wave, `Row 3` col 0 sleep, col 1 error, cols 2..7 thinking 6-frame loop with 1→2→3 dots above the head).
  - `single-5x8` (`width:height = 8:5`, e.g., `512x320` / `1024x640`): adds optional `Row 4` dedicated to stationary `waitConfirm` so tool-work and wait-confirm use completely distinct animations.
  - `dual-8x8` (`1:1`, e.g., `512x512`) or `dual-10x8` (`4:5`, e.g., `512x640`): first half light mode, second half dark mode.
  - Or supply separate `spriteLight` and `spriteDark` (each 4×8 or 5×8).
- **Optional customization**: `rendering` (`"pixelated"` | `"auto"`), `facing` (`"left"` | `"right"`), `displaySize` (`28..64`; `44..50` for pets, `52..58` for chibi humanoids), `narrowSize` (`24..52`), `groundOffsetY` (`-10..20`), `palette.{light,dark}.{water,glint,paper,ink}` (opaque hex), `effects.{ripple,bubbles,subagentSquad}`, and plain-text bilingual `captions` (`en` / `zh-CN`, each `<= 28` chars). Custom sprites use gentle breathing in `sleep` (no vertical squash) and grounded motion in `Row 4` `waitConfirm`.

### 3.6 Pre-PR Checklist & Prohibitions

1. Run the official validator from the repo root:
   ```bash
   node scripts/build-registry.mjs --check
   ```
2. Visually inspect wallpapers, palette contrast, and all Composer Pet animation states using the zero-dependency local interactive previewer (auto-reloads on edit, no `registry.json` rebuild needed):
   ```bash
   node scripts/preview-local.mjs themes/<github-handle>/<theme-slug>
   ```
   To test directly inside a local Antigravity App with Antigravity Studio installed, run (from the repo root, or using an absolute path) and press `⌘R` in the App:
   ```bash
   studioctl theme install --host --activate --mode light ./themes/<github-handle>/<theme-slug> --json
   ```
3. **DO NOT edit or commit `dist/*.agtheme`, `i18n/*.json`, `registry.json`, `README.md`, or `README.zh-CN.md` in a PR.** Only commit files under `themes/<github-handle>/<theme-slug>/`. GitHub Actions will automatically rebuild packages, update `registry.json` and `i18n/`, refresh both `README.md` and `README.zh-CN.md`, and purge CDN cache after merge.
4. Reference existing dual-mode themes such as `themes/yuzhiqiang1993/iron-pink/` or `themes/yuzhiqiang1993/nordic-snow/` when in doubt.
