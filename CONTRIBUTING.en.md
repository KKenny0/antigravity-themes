# Contributing to Antigravity Themes

[简体中文](CONTRIBUTING.md) · **English**

Share your Antigravity `/theme` pack with the community. You can hand-craft the JSON, generate one with an AI coding agent, or export a `.agtheme` from Antigravity Studio—once CI passes, it can be merged and published automatically.

---

## How Submissions Appear

Every merged theme is packaged and published automatically:

1. **Listed in the gallery & Antigravity Studio**: Users can install via AI agent, manual `.agtheme` unzip, or one-click inside Studio.
2. **Creators leaderboard**: Your GitHub avatar, profile link, theme count, and installs sync to `README.md`, `README.zh-CN.md`, and Studio. Maintainers are listed separately so community creators compete for the top spots (`Score = Themes × 100 + Dual-mode × 25 + Installs`).
3. **Update notifications**: Bumping `version` (e.g. `1.0.0 → 1.1.0`) in a follow-up PR triggers update prompts for installed users.

---

## Three Ways to Contribute

### 1. Build & validate with an AI coding agent (fastest)

This repo ships a machine-readable [AGENTS.md](AGENTS.md) for Antigravity, Claude Code, Codex, Cursor, etc. Fork and clone the repo, then prompt your agent:

> Read `AGENTS.md` and `themes/iron-pink/` as a reference, then create a dual-mode (light & dark) Antigravity theme under `themes/<your-github-handle>/<theme-slug>/` with full 18-token syntax colors and animated `home`/`chat`/`chatColumn` SVGs. Verify WCAG AA contrast and run `node scripts/build-registry.mjs --check`. Do not modify `dist/`, `registry.json`, `README.md`, or `README.zh-CN.md`.

### 2. Design visually in Antigravity Studio

Open **Antigravity Studio → Customize → Themes** to preview and tune colors and wallpapers live, export a `.agtheme` ZIP, extract it into `themes/<your-github-handle>/<theme-slug>/`, and open a PR—or attach the `.agtheme` to a [Submit a Theme Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml).

### 3. Hand-craft the directory layout

Place every community pack under your own GitHub handle namespace (`lowercase`, digits, and `-` only) so themes from different authors never collide:

```text
themes/<your-github-handle>/<theme-slug>/
├── plugin.json           # Required: manifest, SemVer version, and author GitHub URL
├── meta.json             # Recommended: bilingual displayName / description & tags
├── themes/
│   ├── light.json        # Required: MUST provide BOTH light and dark variants
│   └── dark.json
└── assets/               # Optional: SVG / WebP / PNG / JPEG wallpapers (+ optional pet sprite)
    ├── home-light.svg
    └── home-dark.svg
```

#### Example `plugin.json`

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

#### Example `meta.json` (`en` / `zh-CN` only)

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

> Only `en` and `zh-CN` locale keys are accepted by CI; Chinese fields are optional (English is used as fallback).

---

## Automated Checks (CI Hard Gates)

Every PR runs `check-pr-guard.mjs` and `node scripts/build-registry.mjs --check`, then posts a visual review card with wallpaper previews and contrast scores:

1. **Ownership & path boundary**: Community PRs may only modify files under `themes/<your-github-handle>/<theme-slug>/`, and `plugin.json` `author.url` must match `<your-github-handle>`. Editing other authors' themes, `scripts/`, `.github/`, `dist/`, `registry.json`, `i18n/`, `README.md`, or `README.zh-CN.md` is rejected automatically.
2. **Dual-mode required**: Every theme must include both a `light` and a `dark` variant under `themes/`.
3. **Pure theme pack**: Only `plugin.json`, `meta.json`, `themes/*.json(c)`, and `assets/*` are allowed—no scripts, hooks, MCP configs, or executables.
4. **No reserved labels**: `label` must not collide with built-in Antigravity presets (`Default`, `Catppuccin`, `Everforest`, `Gruvbox Material`, `One Dark Pro`, `Tokyo Night`, `Solarized Dark`, `Dracula`, `Monokai`, `Nord`, `Vesper`, etc.).
5. **Wallpaper limits & SVG safety**:
   - Allowed formats: `svg`, `png`, `webp`, `jpg`, `jpeg` (magic bytes must match extension; no `.gif`).
   - Limits: `<= 512 KiB` per SVG, `<= 4 MiB` per raster, `<= 20 MiB` per archive.
   - SVGs must not contain `<script>`, `javascript:`, `<foreignObject>`, `<iframe>`, `on*=` attributes, `<!DOCTYPE`, or external `http(s)://` URLs. Pure CSS `@keyframes` with `@media (prefers-reduced-motion: reduce)` is supported.
6. **WCAG AA contrast floor**:
   - `foreground` on `background` (and opaque `card`): `>= 4.5:1`
   - `primaryForeground` on `primary`: `>= 4.5:1`
   - `syntax.comment` on `background`: `>= 3.0:1`
7. **SemVer bump on updates**: `version` must follow `major.minor.patch` (e.g. `1.0.0`). Updating an existing theme requires incrementing `version`.
8. **Optional declarative Composer Pet**: See [Composer Pet Specification](docs/COMPOSER_PET_SPEC.en.md) and `themes/antigravity-studio/` to add an interactive pixel/illustrated companion with zero JavaScript.

---

## Local Validation & PR

```bash
# Node.js 18+, zero npm dependencies
node scripts/build-registry.mjs --check
```

Commit **only** `themes/<your-github-handle>/<theme-slug>/`. After merge, GitHub Actions builds the `.agtheme` package, updates `registry.json`, `i18n/`, `README.md`, and `README.zh-CN.md`, and purges the jsDelivr cache.

---

## Prefer Not to Use Git?

Open a [Submit a Theme Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) with your exported `.agtheme` archive or public repository link.
