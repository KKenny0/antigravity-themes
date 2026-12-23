# Composer Pet Specification (v1)

[简体中文](COMPOSER_PET_SPEC.md) · **English**

> Declarative companion protocol for the Antigravity App composer bar: theme authors write **zero JavaScript**—just ship **1 sprite sheet + a few lines in `plugin.json`** to get a character that reacts live to session activity (typing prompts, slower movement while thinking, faster movement during tool calls, turbo streaming sprint, confirm-needed wave, account-switch retries, typed errors, 1:1 subagent mini-squad, auto-hide when scrolling history, and reduced-motion support).

---

## 1. Quick Start (Minimal Config)

Add the optional `composerPet` block to your theme's `plugin.json`:

```json
{
  "composerPet": {
    "version": 1,
    "sprite": "assets/pet.png"
  }
}
```

As long as `assets/pet.png` follows the 4×8 (or combined 8×8) transparent sprite grid below, size, facing, palette, effects, and bilingual captions all fall back to sensible defaults.

---

## 2. Sprite Sheet Format

### 2.1 Three Ways to Supply Sprites

| Option | Fields | Recommended Size (64px cell) | Best For |
| :--- | :--- | :--- | :--- |
| **A. Single sheet** | `"sprite": "assets/pet.png"` | `512 × 256` (4 rows × 8 cols) | One sprite shared by both Light & Dark |
| **B. Split sheets** | `"spriteLight": "assets/pet-light.png"` + `"spriteDark": "assets/pet-dark.png"` | `512 × 256` each (4 rows × 8 cols) | Separate lighting/outfits per mode |
| **C. Combined dual sheet** | `"sprite": "assets/pet.png"` (optional `"sheetLayout": "dual-8x8"`) | `512 × 512` (8 rows × 8 cols) | Single file: rows 0..3 Light, rows 4..7 Dark (see `themes/yuzhiqiang1993/antigravity-studio/`) |

> **Auto layout detection**: When `sheetLayout` is omitted, both Studio and CI infer it from aspect ratio:
> - `width : height == 2 : 1` (e.g. `512 × 256`) → `single-4x8`
> - `width : height == 1 : 1` (e.g. `512 × 512`) → `dual-8x8` (rows 0..3 Light, rows 4..7 Dark)

### 2.2 Grid Animation Map (4 Rows × 8 Columns)

Every cell must be a **square** (`>= 16px`, recommended `64 × 64 px`; full image `<= 1024 × 1024 px`).

```text
Column (col)    0       1       2       3       4       5       6       7
            ┌───────┬───────┬───────┬───────┬───────┬───────┬───────┬───────┐
Row 0 Idle  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8-frame loop: idle / typing peek; col 0 = static frame
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 1 Walk  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8-frame loop: patrol / reply / turbo sprint
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 2 Tool  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8-frame loop: tool call / confirm-needed wave
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 3 Mood  │ Sleep │ Error │ Thk 0 │ Thk 1 │ Thk 2 │ Thk 3 │ Thk 4 │ Thk 5 │  col 0 sleep / col 1 error / col 2..7 6-frame thinking
            └───────┴───────┴───────┴───────┴───────┴───────┴───────┴───────┘
(In dual-8x8 mode, Rows 4..7 mirror Rows 0..3 for Dark mode.)
```

### 2.3 Drawing Guidelines (64×64 Cell Reference)

- **Safe area**: Draw the body within `x: 4..60, y: 9..56` with feet around `y ≈ 55..56` so default `groundOffsetY: 9` sits naturally on top of the composer border.
- **Headroom (`y: 0..8`)**: Reserve for the 1→2→3 thinking dots in **Row 3 Col 2..7** (e.g. cols 2..3 show 1 dot, cols 4..5 show 2 dots, cols 6..7 show 3 dots) while keeping a subtle 6-frame sway.
- **Facing**: Default is `"left"` (engine mirrors horizontally with `scale(-1, 1)` when moving right). Set `"facing": "right"` if your base art faces right.
- **Reduced motion**: Active state freezes on `Row 0 Col 0`, idle/sleep freezes on `Row 3 Col 0`.

---

## 3. Full Field Reference

```json
{
  "composerPet": {
    "version": 1,
    "name": "Studio Octopus",
    "sprite": "assets/octopus.png",
    "sheetLayout": "dual-8x8",
    "rendering": "pixelated",
    "displaySize": 44,
    "narrowSize": 36,
    "facing": "left",
    "groundOffsetY": 9,
    "palette": {
      "light": { "water": "#3894ea", "glint": "#076ed0", "paper": "#f4faff", "ink": "#1259a4" },
      "dark":  { "water": "#52dafa", "glint": "#86f9ff", "paper": "#102944", "ink": "#acf4ff" }
    },
    "effects": { "ripple": true, "bubbles": true, "subagentSquad": true },
    "captions": {
      "en": { "sleep": "On a break…", "typing": "Got big plans?", "thinking": "Thinking…", "idea": "Got it, on it!" },
      "zh-CN": { "sleep": "摸鱼中…", "typing": "准备干点什么大事？", "thinking": "思考中…", "idea": "想到了，开干" }
    }
  }
}
```

| Field | Type | Required | Default | Allowed Range / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `version` | `number` | No | `1` | Fixed to `1` |
| `name` | `string` | No | Theme name | Plain text, `<= 48` chars |
| `sprite` | `string` | One of 3 | `""` | Relative path under `assets/` (`.png` or `.webp`) |
| `spriteLight` | `string` | One of 3 | `""` | Light-only 4×8 sprite (takes precedence over `sprite`) |
| `spriteDark` | `string` | One of 3 | `""` | Dark-only 4×8 sprite (takes precedence over `sprite`) |
| `sheetLayout` | `string` | No | Auto | `"single-4x8"`, `"single-5x8"` (dedicated Row 4 for `waitConfirm`), `"dual-8x8"`, or `"dual-10x8"` |
| `rendering` | `string` | No | `"pixelated"` | `"pixelated"` (crisp pixel art) or `"auto"` (smooth illustration) |
| `displaySize` | `number` | No | `44` | Display CSS px (`28..64`; recommended `44..50` for pets, `52..58` for 2–2.5-head chibi humanoids) |
| `narrowSize` | `number` | No | `36` | Narrow composer (`<= 420px`) CSS px (`24..52`; recommended `40..46` for humanoids) |
| `facing` | `string` | No | `"left"` | `"left"` or `"right"` |
| `groundOffsetY` | `number` | No | `9` | Vertical offset percentage (`-10..20`) |
| `palette.{light,dark}` | `object` | No | Studio blue | 4 opaque hex colors (`#rgb`/`#rrggbb`): `water`, `glint`, `paper`, `ink` |
| `effects.ripple` | `boolean` | No | `true` | Ground ripple / soft shadow |
| `effects.bubbles` | `boolean` | No | `true` | Trailing bubbles while moving (set `false` for land pets) |
| `effects.subagentSquad` | `boolean` | No | `true` | Spawn 1:1 mini-clones behind the pet when subagents run |
| `stationaryPoses` | `string[]` | No | `[]` | Optional pose whitelist (`"think"`, `"walk"`, `"reply"`, `"tool"`, `"subagent"`): pauses horizontal patrol, disables vertical bobbing, and hides travel bubbles. Also supported per stage inside `stages[]` (omit to inherit top-level, or pass `[]` to make that stage fully mobile) |
| `captions` | `object` | No | Studio defaults | Keys restricted to `"en"` and `"zh-CN"`; plain text, `<= 28` chars each |
| `stages` | `array` | No | `[]` | Optional evolution stages (up to 4): auto-switch sprite & captions by conversation turns (`minTurns`) or context usage (`minContextPct`), plus optional `stageUp` toast; resets on new chat |

---

## 4. Caption Keys (22 States)

Set `sleep` to show a caption while the pet rests. Omit it to keep the bubble hidden at rest. Error messages take priority. The `typing` greeting appears while the user types and the pet returns to rest after 1.35 seconds of inactivity or when the input is cleared. Thinking and deep thinking run at `0.4x`, while tool calls run at `1.1x`.

All keys under `captions.en` and `captions["zh-CN"]` are optional. Braces mark placeholders.

- **Rest, input and execution** · `sleep`, `typing`, `thinking`, `deepThinking` (`{sec}`), `idea`, `stageUp`, `working`, `toolFallback`, `compacting`
- Streaming & retries: `replying`, `replySpeed` (`{tps}`), `replyTurbo` (`{tps}`), `waitConfirm`, `switching`, `switched`, `retrying`
- Errors: `errQuota`, `errRate`, `errCtx`, `errAuth`, `errBusy`, `errNet`, `errGeneric`

---

## 5. Security & CI Limits

1. **Zero script / plain text only**: `captions` render via `textContent`; control characters are rejected and each caption must be `<= 28` chars.
2. **Format & magic bytes**: `.png` or `.webp` only (`<= 160 KiB`, width & height `<= 1024 px`), magic bytes must match extension, and dimensions must divide cleanly into square frames (`>= 16px`, 4/5/8/10 rows × 8 cols). State transitions and turnarounds automatically play subtle squash-and-stretch spring transitions in the engine (disabled when `prefers-reduced-motion` is on).
3. **Path confinement**: Relative paths under `assets/` only (no `..`, absolute paths, URLs, or symlinks).
4. **Validate locally**: Run `node scripts/build-registry.mjs --check`. Reference samples: [`themes/yuzhiqiang1993/antigravity-studio/`](../themes/yuzhiqiang1993/antigravity-studio/) and [`themes/yuzhiqiang1993/shiba-on-duty/`](../themes/yuzhiqiang1993/shiba-on-duty/).

---

## 6. Local Interactive Preview & Real App Testing

Before opening a PR, test every animation state, wallpaper, and layout parameter locally without touching `registry.json`:

### Option A: Zero-Dependency Browser Previewer (Auto-Reloads on Save)

```bash
# Run from the repository root (Node 18+, no npm install needed)
node scripts/preview-local.mjs themes/<your-github-handle>/<theme-slug>
```

- Switch Light/Dark modes and Home/Chat scenes live straight from `themes/`.
- Simulate all Composer Pet states (Sleep, live Typing → 1.35s idle sleep, Thinking `0.4x` walk, Cruise, Turbo glow sprint, Tool Work, Wait Confirm, Error, Subagent Squad, and Reduced Motion).
- Click any cell in the 4×8 / 8×8 sprite inspector to lock a single frame and check the ground baseline.
- Tweak `displaySize`, `groundOffsetY`, `rendering`, and `facing` with live sliders, then copy the tuned JSON snippet.

### Option B: Hot-Install into Local Antigravity App (via Antigravity Studio)

```bash
# Run from the repo root (or pass the absolute path to your theme folder)
studioctl theme install --host --activate --mode light ./themes/<your-github-handle>/<theme-slug> --json
```

Then switch to Antigravity App and press **`⌘R`** to reload the window and test the real theme & Composer Pet HUD live (make sure Composer HUD is enabled in Studio). The local previewer also provides a one-click copy button with the exact absolute path command.
