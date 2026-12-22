# Contributing to Antigravity Themes

[简体中文](CONTRIBUTING.md) · **English**

Share your Antigravity `/theme` pack with the community. You can hand-craft the JSON, generate one with an AI coding agent, or export a `.agtheme` from Antigravity Studio—once CI passes, it can be merged and published automatically.

---

## What You Get When Merged

Every theme merged via PR is packaged and published automatically by CI:

1. **Live showcase page & Studio store listing**: Published straight to **Antigravity Studio** (one-click preview, remix, and install) and the **[interactive Theme Showcase](https://yuzhiqiang1993.github.io/antigravity-themes/)** with a shareable permalink (`.../#<github-handle>/<theme-slug>`) showing your animated wallpapers, Light/Dark modes, and live pixel pet.
2. **7-day new-arrival spotlight & community leaderboard**: Newly merged community themes automatically receive a **New** badge and up to **7 days of front-row spotlight** on the default Studio Discover page plus the **Newest** feed, so fresh work never gets buried. Your GitHub avatar, profile link, and works sync across both READMEs, the showcase creator wall, and Studio. Maintainers are listed separately so community creators compete for **🥇 / 🥈 / 🥉**, and **4 of the 6 README featured gallery slots** are reserved for community themes.
3. **Live installs, likes & automatic update alerts**: Studio aggregates deduplicated installs, likes, and saves into your creator score (`Themes × 100 + Dual-mode × 25 + Composer Pet × 35 + Installs + Likes × 3 + Saves × 2`). Themes with an interactive `composerPet` also get a dedicated badge and filter in Studio. Bumping `version` (e.g. `1.0.0 → 1.1.0`) in a follow-up PR notifies all installed users automatically.
4. **Full contributor credit & automated review**: PR merges count toward GitHub Contributors; CI runs security and WCAG AA checks, posts a visual side-by-side preview card with wallpaper & pet sprites, builds `.agtheme`, and purges the CDN automatically.

---

## Three Ways to Contribute

### 1. Build & open a PR with an AI coding agent (recommended)

This repo ships machine-readable [AGENTS.md](AGENTS.md) and [COMPOSER_PET_SPEC.en.md](docs/COMPOSER_PET_SPEC.en.md) guides for Antigravity, Claude Code, Codex, Cursor, etc. Fill in the **3 brackets** below and paste the prompt to your agent to design a dual-mode theme with a custom pixel pet and open a PR end to end:

```markdown
Create a dual-mode (Light & Dark) Antigravity theme with an interactive Composer Pet for https://github.com/yuzhiqiang1993/antigravity-themes and open a Pull Request.

My customization:
- GitHub handle: [your-github-handle]
- Theme scene & mood: [e.g. Rainy Ramen Alley — warm sunlit wooden shop by day, glowing red lanterns and misty neon rain by night]
- Composer Pet character: [e.g. Pixel Shiba Inu wearing a red scarf, loves napping and drops playful quips while I code]

Workflow & quality requirements:
1. Clone or fork the repo, read `AGENTS.md` and `docs/COMPOSER_PET_SPEC.en.md`, and reference `themes/yuzhiqiang1993/antigravity-studio/`, `themes/yuzhiqiang1993/shiba-on-duty/`, and `themes/msynannan/forest-calico/`.
2. Place all files strictly under `themes/<my-github-handle>/<kebab-case-slug>/`. Do NOT edit `dist/`, `i18n/`, `registry.json`, `README.md`, `README.zh-CN.md`, or other authors' directories.
3. Dual-mode palette (`themes/light.json` + `themes/dark.json`): craft genuine day/night lighting contrast rather than a simple inversion; fill `seeds` and all 18 `syntax` tokens, verify WCAG AA contrast via script (target >= 7:1 body, >= 3.5:1 comments), and avoid reserved preset labels.
4. Animated SVGs (`assets/home-{light,dark}.svg`, `assets/chat-{light,dark}.svg`): keep hero artwork in the upper half (`y: 40..420`) fading smoothly into background, keep home SVGs ideally <= 64 KiB with subtle CSS `@keyframes` and `prefers-reduced-motion`; keep chat wallpaper details along left/right edges so the reading center stays clean; forbid scripts, foreignObject, and external URLs.
5. Composer Pet (`composerPet`): script-generate a `512×256` (`single-4x8`, 64×64 cells, transparent PNG, <= 64 KiB) pixel sprite sheet with feet near `y ≈ 55..56` covering all 32 frames (Row 0 idle, Row 1 walk/dash, Row 2 work/wave, Row 3 sleep/error/6-frame 1→2→3 thinking dots); configure Light/Dark bubble palettes, appropriate effect flags, and all 22 natural bilingual (`en` & `zh-CN`) captions (keep `{sec}`/`{tps}`, <= 28 chars each).
6. Self-check & PR: visually inspect rendered wallpapers and sprite frames, run `node scripts/build-registry.mjs --check` until 0 errors, confirm `author.url` and `i18n`, then fork and open a PR.
```

> Already exported a `.agtheme` from Studio? Just point your agent to `AGENTS.md` to extract it into `themes/<your-github-handle>/<theme-slug>/`, verify with `--check`, and open a PR.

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
8. **Optional declarative Composer Pet**: See [Composer Pet Specification](docs/COMPOSER_PET_SPEC.en.md), `themes/yuzhiqiang1993/antigravity-studio/`, and `themes/yuzhiqiang1993/shiba-on-duty/` to add an interactive pixel/illustrated companion with zero JavaScript.

---

## Local Preview, Real App Testing & Validation

```bash
# 1. Launch the zero-dependency local interactive previewer (Light/Dark, wallpapers, all pet states, live reload)
node scripts/preview-local.mjs themes/<your-github-handle>/<theme-slug>

# 2. Run all CI checks locally (Node 18+, zero npm dependencies)
node scripts/build-registry.mjs --check

# 3. Optional: Hot-install into local Antigravity App via Antigravity Studio (then press ⌘R in App)
# Run from the repo root, or pass the absolute path to your theme directory
studioctl theme install --host --activate --mode light ./themes/<your-github-handle>/<theme-slug> --json
```

Commit **only** `themes/<your-github-handle>/<theme-slug>/`. After merge, GitHub Actions builds the `.agtheme` package, updates `registry.json`, `i18n/`, `README.md`, and `README.zh-CN.md`, and purges the jsDelivr cache.

---

## Fallback: Submit via Issue (Not Recommended)

Issue submissions bypass automated CI checks and visual preview cards, require manual maintainer handling, and make future version bumps cumbersome. Only if you genuinely cannot use Git or an AI agent, open the [fallback issue form](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) with your exported `.agtheme` (renamed to `.agtheme.zip`) or a public repository link.
