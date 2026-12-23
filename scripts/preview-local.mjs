#!/usr/bin/env node
/**
 * Local Interactive Theme & Composer Pet Previewer (zero npm dependencies, Node 18+).
 *
 * Usage:
 *   node scripts/preview-local.mjs                                  # auto-pick or switch any theme under themes/
 *   node scripts/preview-local.mjs themes/yuzhiqiang1993/shiba-on-duty
 *   node scripts/preview-local.mjs shiba-on-duty --port 4173 --no-open
 *
 * Features:
 *   - Discovers every theme directly from themes/ (no registry.json rebuild required)
 *   - Live 1:1 Home / Chat wallpaper + palette + syntax preview in Light & Dark modes
 *   - Full Composer Pet state machine simulator:
 *       Sleep (R3C0) / Typing Idle (R0) / Thinking 0.4x Walk (R3C2..7) /
 *       Replying Trot (R1) / Turbo Sprint (R1 2.15x) / Tool Work (R2) /
 *       Wait Confirm (R2 stationary) / Error (R3C1) + Subagent Squad toggle
 *   - Live sliders for displaySize, narrowSize, groundOffsetY, FPS, rendering, facing, patrol
 *   - Full 4x8 / 8x8 sprite sheet grid inspector with frame scrubber & baseline guide
 *   - Live file auto-reload (polls mtime every 1s so editing sprite/SVG/JSON refreshes instantly)
 *   - One-click copy of `composerPet` tuning snippet & `studioctl` local install command
 */

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const THEMES_DIR = path.join(REPO_ROOT, 'themes');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jsonc': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function stripJsonc(text) {
  return String(text || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
    .replace(/,\s*([}\]])/g, '$1');
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(stripJsonc(fs.readFileSync(filePath, 'utf8')));
  } catch {
    return null;
  }
}

function discoverThemePacks() {
  const packs = [];
  if (!fs.existsSync(THEMES_DIR)) return packs;

  const visit = (dir, depth) => {
    const manifestPath = path.join(dir, 'plugin.json');
    if (fs.existsSync(manifestPath)) {
      const rel = path.relative(REPO_ROOT, dir).replace(/\\/g, '/');
      const manifest = readJsonSafe(manifestPath) || {};
      const meta = readJsonSafe(path.join(dir, 'meta.json')) || {};
      const zhName = meta?.i18n?.['zh-CN']?.displayName || manifest?.i18n?.['zh-CN']?.displayName || '';
      const enName = meta?.i18n?.en?.displayName || manifest?.i18n?.en?.displayName || manifest.displayName || path.basename(dir);
      packs.push({
        relPath: rel,
        absPath: dir,
        slug: path.basename(dir),
        name: enName,
        nameZh: zhName,
        version: manifest.version || '1.0.0',
        hasPet: Boolean(manifest.composerPet && typeof manifest.composerPet === 'object'),
      });
      return;
    }
    if (depth >= 2) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isDirectory() && !ent.name.startsWith('.')) {
        visit(path.join(dir, ent.name), depth + 1);
      }
    }
  };

  visit(THEMES_DIR, 0);
  packs.sort((a, b) => {
    if (a.hasPet !== b.hasPet) return a.hasPet ? -1 : 1;
    return a.relPath.localeCompare(b.relPath);
  });
  return packs;
}

function getLatestMtimeMs(dir) {
  let max = 0;
  const walk = (cur) => {
    if (!fs.existsSync(cur)) return;
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.name.startsWith('.')) continue;
      const full = path.join(cur, ent.name);
      try {
        const st = fs.statSync(full);
        if (st.isDirectory()) walk(full);
        else if (st.mtimeMs > max) max = st.mtimeMs;
      } catch {
        // ignore transient file writes
      }
    }
  };
  walk(dir);
  return Math.floor(max);
}

function loadThemeBundle(relPath) {
  const safeRel = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const absDir = path.resolve(REPO_ROOT, safeRel);
  const themesRoot = path.resolve(THEMES_DIR);
  if (!absDir.startsWith(themesRoot + path.sep) || !fs.existsSync(path.join(absDir, 'plugin.json'))) {
    return null;
  }

  const manifest = readJsonSafe(path.join(absDir, 'plugin.json')) || {};
  const meta = readJsonSafe(path.join(absDir, 'meta.json')) || {};
  const variants = { light: null, dark: null };
  const tDir = path.join(absDir, 'themes');
  if (fs.existsSync(tDir)) {
    for (const fname of fs.readdirSync(tDir)) {
      if (!/\.jsonc?$/i.test(fname)) continue;
      const doc = readJsonSafe(path.join(tDir, fname));
      if (!doc || typeof doc !== 'object') continue;
      const mode = String(doc.mode || doc.type || (/light/i.test(fname) ? 'light' : 'dark')).toLowerCase();
      if (mode === 'light') variants.light = doc;
      else if (mode === 'dark') variants.dark = doc;
    }
  }

  // Inspect sprite file sizes for quick budget visibility (including optional growth stages)
  const spriteMeta = {};
  const pet = manifest.composerPet;
  const collectSpriteSize = (metaKey, rel) => {
    if (typeof rel !== 'string' || !rel.trim()) return;
    const sp = path.resolve(absDir, rel.trim());
    if (sp.startsWith(absDir + path.sep) && fs.existsSync(sp)) {
      const st = fs.statSync(sp);
      spriteMeta[metaKey] = { path: rel.trim(), bytes: st.size };
    }
  };
  if (pet && typeof pet === 'object') {
    for (const key of ['sprite', 'spriteLight', 'spriteDark']) {
      collectSpriteSize(key, pet[key]);
    }
    if (Array.isArray(pet.stages)) {
      for (const st of pet.stages) {
        if (!st || typeof st !== 'object' || !st.id) continue;
        for (const key of ['sprite', 'spriteLight', 'spriteDark']) {
          collectSpriteSize(`stage:${st.id}:${key}`, st[key]);
        }
      }
    }
  }

  return {
    relPath: safeRel,
    absPath: absDir,
    mtime: getLatestMtimeMs(absDir),
    manifest,
    meta,
    variants,
    spriteMeta,
  };
}

function parseCliArgs(argv) {
  let target = '';
  let port = 4173;
  let openBrowser = true;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log(`Antigravity Local Theme & Composer Pet Previewer

Usage:
  node scripts/preview-local.mjs [theme-dir-or-slug] [--port 4173] [--no-open]

Examples:
  node scripts/preview-local.mjs
  node scripts/preview-local.mjs themes/yuzhiqiang1993/shiba-on-duty
  node scripts/preview-local.mjs shiba-on-duty --port 4200
`);
      process.exit(0);
    } else if (a === '--no-open') {
      openBrowser = false;
    } else if (a === '--port' && argv[i + 1]) {
      port = Number(argv[++i]) || 4173;
    } else if (a.startsWith('--port=')) {
      port = Number(a.slice(7)) || 4173;
    } else if (!a.startsWith('-') && !target) {
      target = a;
    }
  }
  return { target, port, openBrowser };
}

function resolveInitialPack(packs, target) {
  if (!packs.length) return '';
  if (!target) return packs[0].relPath;
  const norm = target.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
  const abs = path.resolve(process.cwd(), target);
  const relFromRepo = path.relative(REPO_ROOT, abs).replace(/\\/g, '/');
  const exact = packs.find(
    (p) => p.relPath === norm || p.relPath === relFromRepo || p.slug === norm || p.relPath.endsWith(`/${norm}`),
  );
  return exact ? exact.relPath : packs[0].relPath;
}

function tryOpenBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  execFile(cmd, args, () => {});
}

function renderHtml(initialPack) {
  const safeInitial = JSON.stringify(initialPack || '');
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Antigravity Local Theme &amp; Pet Studio</title>
  <style>
    :root {
      --bg: #0e1117;
      --panel: #161b22;
      --panel-2: #1e2530;
      --border: rgba(255,255,255,0.1);
      --text: #edf2f7;
      --muted: #93a1b5;
      --accent: #4fa3ff;
      --ok: #34d399;
      --warn: #fbbf24;
      --err: #f87171;
      --radius: 12px;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--sans);
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px 18px;
      background: var(--panel);
      border-bottom: 1px solid var(--border);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 14px;
      letter-spacing: 0.2px;
    }
    .badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(79,163,255,0.15);
      color: #8cc4ff;
      font-weight: 600;
    }
    .badge.ok { background: rgba(52,211,153,0.16); color: #6ee7b7; }
    .badge.warn { background: rgba(251,191,36,0.16); color: #fcd34d; }
    .top-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    select, button, input[type="range"] { font: inherit; }
    select, .btn {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 13px;
      cursor: pointer;
    }
    select:hover, .btn:hover { border-color: rgba(255,255,255,0.28); }
    .btn.active {
      background: var(--accent);
      color: #09131f;
      border-color: var(--accent);
      font-weight: 600;
    }
    .btn-sm { padding: 4px 9px; font-size: 12px; }
    .seg {
      display: inline-flex;
      background: #0d1118;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 2px;
      gap: 2px;
    }
    .seg button {
      border: none;
      background: transparent;
      color: var(--muted);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
    }
    .seg button.active {
      background: var(--panel-2);
      color: var(--text);
      font-weight: 600;
    }

    main {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      gap: 16px;
      padding: 16px 18px 24px;
      max-width: 1520px;
      width: 100%;
      margin: 0 auto;
    }
    @media (max-width: 1080px) {
      main { grid-template-columns: 1fr; }
    }

    .col-left {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }

    /* Simulated Antigravity App Stage */
    .stage-window {
      --ag-bg: #fffdf8;
      --ag-fg: #2b211a;
      --ag-primary: #d9772a;
      --ag-primary-fg: #ffffff;
      --ag-sidebar: #f6ede0;
      --ag-card: #ffffff;
      --ag-border: rgba(43,33,26,0.14);
      position: relative;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: var(--ag-bg);
      color: var(--ag-fg);
      box-shadow: 0 18px 50px rgba(0,0,0,0.45);
      min-height: 490px;
      display: flex;
      flex-direction: column;
    }
    .stage-titlebar {
      position: relative;
      z-index: 3;
      height: 32px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      background: color-mix(in srgb, var(--ag-sidebar) 88%, transparent);
      border-bottom: 1px solid var(--ag-border);
      backdrop-filter: blur(8px);
    }
    .dots { display: flex; gap: 6px; }
    .dots i { width: 10px; height: 10px; border-radius: 50%; display: block; opacity: 0.85; }
    .stage-body {
      position: relative;
      flex: 1;
      display: flex;
      min-height: 458px;
      overflow: hidden;
    }
    .wp-layer {
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .wp-layer img.wp-home {
      width: 100%;
      height: 100%;
      object-fit: cover;
      -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 12%, rgba(0,0,0,0.6) 35%, rgba(0,0,0,0.25) 55%, transparent 88%);
      mask-image: linear-gradient(to bottom, #000 0%, #000 12%, rgba(0,0,0,0.6) 35%, rgba(0,0,0,0.25) 55%, transparent 88%);
    }
    .wp-layer img.wp-chat {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .wp-layer img.wp-column {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: fill;
    }
    .stage-sidebar {
      position: relative;
      z-index: 2;
      width: 160px;
      background: color-mix(in srgb, var(--ag-sidebar) 84%, transparent);
      border-right: 1px solid var(--ag-border);
      padding: 12px 10px;
      font-size: 12px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    @media (max-width: 720px) { .stage-sidebar { display: none; } }
    .sb-item {
      padding: 6px 8px;
      border-radius: 7px;
      opacity: 0.78;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sb-item.active {
      background: color-mix(in srgb, var(--ag-primary) 18%, transparent);
      color: var(--ag-primary);
      opacity: 1;
      font-weight: 600;
    }
    .stage-main {
      position: relative;
      z-index: 2;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      padding: 20px 20px 22px;
      gap: 16px;
      min-width: 0;
    }
    .scene-content {
      width: 100%;
      max-width: 640px;
      margin-bottom: auto;
      padding-top: 24px;
    }
    .home-hero {
      text-align: center;
      padding-top: 32px;
    }
    .home-hero h1 {
      margin: 0 0 6px;
      font-size: 24px;
      font-weight: 700;
    }
    .home-hero p {
      margin: 0;
      font-size: 13px;
      opacity: 0.75;
    }
    .chat-sample {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 13px;
    }
    .chat-user {
      align-self: flex-end;
      background: color-mix(in srgb, var(--ag-primary) 16%, var(--ag-card));
      border: 1px solid var(--ag-border);
      padding: 8px 12px;
      border-radius: 12px;
      max-width: 82%;
    }
    .chat-code {
      background: color-mix(in srgb, var(--ag-card) 86%, transparent);
      border: 1px solid var(--ag-border);
      border-radius: 10px;
      padding: 10px 12px;
      font-family: var(--mono);
      font-size: 12px;
      line-height: 1.55;
      overflow-x: auto;
      white-space: pre;
    }

    /* Composer Bar + Live Pet Track */
    .composer-wrap {
      position: relative;
      width: 100%;
      max-width: 640px;
      transition: max-width 0.2s ease;
    }
    .composer-wrap.narrow { max-width: 390px; }

    .pet-track {
      position: relative;
      width: 100%;
      height: 92px;
      pointer-events: none;
      overflow: visible;
    }
    .pet-actor {
      position: absolute;
      bottom: 0;
      left: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      will-change: transform;
    }
    .pet-body {
      position: relative;
      transform-origin: 50% 92%;
      will-change: transform;
    }
    .pet-body[data-trans='wake']  { animation: petTransWake .28s cubic-bezier(.22,1,.36,1); }
    .pet-body[data-trans='sleep'] { animation: petTransSleep .26s cubic-bezier(.22,1,.36,1); }
    .pet-body[data-trans='wait']  { animation: petTransWait .26s cubic-bezier(.22,1,.36,1); }
    .pet-body[data-trans='boost'] { animation: petTransBoost .22s cubic-bezier(.22,1,.36,1); }
    .pet-body[data-trans='turn']  { animation: petTransTurn .2s cubic-bezier(.22,1,.36,1); }
    .pet-body[data-trans='shift'] { animation: petTransShift .21s cubic-bezier(.22,1,.36,1); }
    @keyframes petTransWake {
      0%   { transform: scale(1.1, .84); }
      45%  { transform: translateY(-4.5px) scale(.93, 1.09); }
      78%  { transform: translateY(.5px) scale(1.03, .97); }
      100% { transform: none; }
    }
    @keyframes petTransSleep {
      0%   { transform: translateY(-2px) scale(.96, 1.05); }
      55%  { transform: translateY(1.5px) scale(1.08, .88); }
      100% { transform: none; }
    }
    @keyframes petTransWait {
      0%   { transform: scale(1.07, .91); }
      42%  { transform: translateY(-5px) scale(.94, 1.08); }
      100% { transform: none; }
    }
    @keyframes petTransBoost {
      0%   { transform: scale(1.09, .88); }
      50%  { transform: translateY(-3px) scale(.96, 1.06); }
      100% { transform: none; }
    }
    @keyframes petTransTurn {
      0%   { transform: scale(.9, 1.06); }
      55%  { transform: translateY(-1.5px) scale(1.04, .96); }
      100% { transform: none; }
    }
    @keyframes petTransShift {
      0%   { transform: scale(1.05, .93); }
      52%  { transform: translateY(-2.5px) scale(.97, 1.04); }
      100% { transform: none; }
    }
    .pet-bubble {
      position: absolute;
      bottom: calc(100% + 4px);
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.35;
      border: 1px solid rgba(128,128,128,0.22);
      box-shadow: 0 4px 12px rgba(0,0,0,0.16);
      transition: opacity 0.18s ease;
    }
    .pet-bubble.err {
      background: #fee2e2 !important;
      color: #991b1b !important;
      border-color: rgba(220,38,38,0.35);
    }
    .pet-bubble.warn {
      box-shadow: 0 0 0 2px rgba(245,158,11,0.35), 0 4px 12px rgba(0,0,0,0.16);
    }
    .pet-sprite-wrap {
      position: relative;
      overflow: hidden;
      flex-shrink: 0;
    }
    .pet-sprite-wrap.turbo {
      filter: drop-shadow(0 0 8px var(--pet-glint, #f59e0b));
    }
    .pet-sprite-wrap img {
      display: block;
      max-width: none;
      user-select: none;
      -webkit-user-drag: none;
    }
    .pet-ripple {
      position: absolute;
      bottom: 1px;
      left: 50%;
      transform: translateX(-50%);
      width: 72%;
      height: 6px;
      border-radius: 50%;
      background: var(--pet-water, #d9772a);
      opacity: 0.28;
      filter: blur(2px);
    }
    .pet-clone {
      position: absolute;
      bottom: 0;
      left: 0;
      opacity: 0.82;
      will-change: transform;
    }
    .pet-clone-dot {
      position: absolute;
      top: -4px;
      right: -2px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--pet-glint, #f59e0b);
    }

    .composer-box {
      position: relative;
      z-index: 2;
      background: var(--ag-card);
      border: 1px solid var(--ag-border);
      border-radius: 14px;
      padding: 10px 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    }
    .composer-input-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .composer-input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      color: var(--ag-fg);
      font-size: 13px;
      padding: 4px 2px;
    }
    .composer-send {
      background: var(--ag-primary);
      color: var(--ag-primary-fg);
      border: none;
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .composer-hint {
      margin-top: 6px;
      font-size: 11px;
      opacity: 0.62;
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }

    /* Sprite Sheet Inspector */
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
    }
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .card-title {
      font-size: 13px;
      font-weight: 700;
      margin: 0;
    }
    .sheet-viewport {
      position: relative;
      border-radius: 10px;
      overflow: auto;
      border: 1px solid var(--border);
      padding: 8px;
      background-image:
        linear-gradient(45deg, rgba(255,255,255,0.04) 25%, transparent 25%),
        linear-gradient(-45deg, rgba(255,255,255,0.04) 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.04) 75%),
        linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.04) 75%);
      background-size: 16px 16px;
      background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    }
    .sheet-viewport.light-bg {
      background-color: #f8f2e7;
      background-image:
        linear-gradient(45deg, rgba(0,0,0,0.04) 25%, transparent 25%),
        linear-gradient(-45deg, rgba(0,0,0,0.04) 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.04) 75%),
        linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.04) 75%);
    }
    .sheet-canvas-wrap {
      position: relative;
      display: inline-block;
      line-height: 0;
    }
    .sheet-canvas-wrap img {
      display: block;
      width: 100%;
      max-width: 768px;
      height: auto;
    }
    .sheet-grid-overlay {
      position: absolute;
      inset: 0;
      display: grid;
      grid-template-columns: repeat(8, 1fr);
    }
    .sheet-cell {
      border: 1px solid rgba(79,163,255,0.22);
      position: relative;
      cursor: pointer;
    }
    .sheet-cell:hover {
      background: rgba(79,163,255,0.12);
    }
    .sheet-cell.current {
      outline: 2px solid #fbbf24;
      outline-offset: -2px;
      background: rgba(251,191,36,0.14);
    }
    .sheet-cell .baseline {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 12.5%;
      border-bottom: 1px dashed rgba(248,113,113,0.55);
      pointer-events: none;
    }

    /* Right Control Panel */
    .col-right {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .state-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }
    .state-btn {
      text-align: left;
      padding: 8px 9px;
      border-radius: 9px;
      background: var(--panel-2);
      border: 1px solid var(--border);
      color: var(--text);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .state-btn:hover { border-color: rgba(255,255,255,0.28); }
    .state-btn.active {
      border-color: var(--accent);
      background: rgba(79,163,255,0.16);
    }
    .state-btn b { font-size: 12px; }
    .state-btn small { font-size: 10px; color: var(--muted); }

    .ctrl-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 10px;
    }
    .ctrl-label {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--muted);
    }
    .ctrl-label strong { color: var(--text); font-family: var(--mono); }
    input[type="range"] { width: 100%; accent-color: var(--accent); }
    .check-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      padding: 4px 0;
    }
    .cmd-box {
      background: #0b0f16;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 10px;
      font-family: var(--mono);
      font-size: 11px;
      line-height: 1.5;
      color: #c9d7ea;
      word-break: break-all;
      white-space: pre-wrap;
      margin: 6px 0;
    }
    .meta-kv {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 4px 10px;
      font-size: 12px;
    }
    .meta-kv span:nth-child(odd) { color: var(--muted); }
    .meta-kv span:nth-child(even) { font-family: var(--mono); text-align: right; }
    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      background: #1f2937;
      color: #fff;
      border: 1px solid rgba(255,255,255,0.16);
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 12px;
      opacity: 0;
      transform: translateY(8px);
      transition: all 0.2s ease;
      pointer-events: none;
      z-index: 99;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <span>Antigravity Local Theme &amp; Pet Studio</span>
      <span class="badge ok" id="liveBadge">热重载监控中</span>
    </div>
    <div class="top-controls">
      <select id="packSelect" title="选择本地主题"></select>
      <div class="seg" id="modeSeg">
        <button data-mode="light" class="active">浅色 Light</button>
        <button data-mode="dark">深色 Dark</button>
      </div>
      <div class="seg" id="sceneSeg">
        <button data-scene="home" class="active">Home 主页</button>
        <button data-scene="chat">Chat 对话</button>
      </div>
      <div class="seg" id="langSeg">
        <button data-lang="zh-CN" class="active">中文</button>
        <button data-lang="en">EN</button>
      </div>
      <button class="btn btn-sm" id="btnReload">刷新文件</button>
    </div>
  </header>

  <main>
    <section class="col-left">
      <div class="stage-window" id="stageWindow">
        <div class="stage-titlebar">
          <div class="dots">
            <i style="background:#ff5f56"></i>
            <i style="background:#ffbd2e"></i>
            <i style="background:#27c93f"></i>
          </div>
          <span id="stageTitle">Antigravity App</span>
          <span id="stageStateTag" style="opacity:.75"></span>
        </div>
        <div class="stage-body">
          <div class="wp-layer" id="wpLayer"></div>
          <aside class="stage-sidebar">
            <div class="sb-item active">New chat</div>
            <div class="sb-item">shiba-on-duty</div>
            <div class="sb-item">preview-local.mjs</div>
            <div class="sb-item">COMPOSER_PET_SPEC</div>
          </aside>
          <div class="stage-main">
            <div class="scene-content" id="sceneContent"></div>
            <div class="composer-wrap" id="composerWrap">
              <div class="pet-track" id="petTrack"></div>
              <div class="composer-box">
                <div class="composer-input-row">
                  <input class="composer-input" id="simInput" placeholder="在这里随便打字，实测打字探头 → 停打 1.35s 自动回休眠…"/>
                  <button class="composer-send" id="btnSendSim">模拟发送</button>
                </div>
                <div class="composer-hint">
                  <span id="composerHintLeft">提示：直接在上方打字可真实触发 typing → sleep 切换</span>
                  <span id="composerFrameInfo"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card" id="sheetCard">
        <div class="card-head">
          <h3 class="card-title">精灵图逐帧检视器（点击任意格子单帧锁定，红虚线 = 脚底参考线）</h3>
          <div style="display:flex;gap:6px;align-items:center">
            <button class="btn btn-sm" id="btnSheetBg">切换底色</button>
            <button class="btn btn-sm" id="btnPause">暂停 / 播放</button>
            <button class="btn btn-sm" id="btnResumeState" hidden>解除单帧锁定</button>
          </div>
        </div>
        <div class="sheet-viewport light-bg" id="sheetViewport">
          <div class="sheet-canvas-wrap" id="sheetCanvasWrap"></div>
        </div>
      </div>
    </section>

    <aside class="col-right">
      <div class="card">
        <div class="card-head">
          <h3 class="card-title">宠物状态机模拟</h3>
          <span class="badge" id="petStatusBadge">无宠物配置</span>
        </div>
        <div id="stageSwitchWrap" hidden style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--border)">
          <div class="ctrl-label" style="margin-bottom:6px"><span>成长阶段演进（stages）</span><strong id="stageRuleTag">基础形态</strong></div>
          <div class="seg" id="stageSeg" style="width:100%;display:flex;margin-bottom:8px"></div>
          <div class="ctrl-label"><span>模拟上下文占用（拖低测试压缩回春）</span><strong id="valSimCtx">0 %</strong></div>
          <input type="range" id="rngSimCtx" min="0" max="100" step="1" value="0"/>
        </div>
        <div class="state-grid" id="stateGrid"></div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3 class="card-title">实时参数微调</h3>
          <button class="btn btn-sm" id="btnResetTune">重置为配置值</button>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>displaySize（宠物 44~50 / 人形 52~58）</span><strong id="valDisplaySize">48 px</strong></div>
          <input type="range" id="rngDisplaySize" min="28" max="64" step="1" value="48"/>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>groundOffsetY</span><strong id="valGroundY">9 %</strong></div>
          <input type="range" id="rngGroundY" min="-10" max="20" step="1" value="9"/>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>动画倍速</span><strong id="valSpeed">1.0x</strong></div>
          <input type="range" id="rngSpeed" min="0.25" max="2.5" step="0.05" value="1"/>
        </div>
        <div class="check-row">
          <label><input type="checkbox" id="chkPatrol" checked/> 开启左右巡游走动</label>
          <label><input type="checkbox" id="chkNarrow"/> 窄窗模式 (≤420px)</label>
        </div>
        <div class="check-row">
          <label><input type="checkbox" id="chkSquad"/> 模拟 2 个子代理小队</label>
          <label><input type="checkbox" id="chkReduced"/> 减少动态效果</label>
        </div>
        <div class="check-row">
          <span>渲染模式</span>
          <div class="seg" id="renderSeg">
            <button data-render="pixelated">pixelated</button>
            <button data-render="auto">auto</button>
          </div>
        </div>
        <div class="check-row">
          <span>原画朝向</span>
          <div class="seg" id="facingSeg">
            <button data-facing="left">left</button>
            <button data-facing="right">right</button>
          </div>
        </div>
        <div style="margin-top:8px;display:flex;gap:6px">
          <button class="btn btn-sm" id="btnCopyTune" style="flex:1">复制调优后的 JSON 片段</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3 class="card-title">资源体检 &amp; 真机热装</h3>
        </div>
        <div class="meta-kv" id="metaKv"></div>
        <div style="margin-top:10px;font-size:12px;color:var(--muted)">一键装入本机 Antigravity App 真机实测（任意目录执行均可）：</div>
        <div class="cmd-box" id="studioCmdBox"></div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm" id="btnCopyCmd" style="flex:1">复制 Studio 热装命令</button>
          <button class="btn btn-sm" id="btnCopyCheck">复制校验命令</button>
        </div>
      </div>
    </aside>
  </main>

  <div class="toast" id="toast"></div>

  <script>
    const INITIAL_PACK = ${safeInitial};
    const STATES = [
      { id: 'sleep',       pose: 'sleep',  row: 3, cols: [0],             fps: 1.0, move: 0,    captionKey: 'sleep',        zh: '休眠休息',   en: 'Sleep',        sub: 'Row 3 · Col 0' },
      { id: 'typing',      pose: 'typing', row: 0, cols: [0,1,2,3,4,5,6,7], fps: 5.2, move: 0,  captionKey: 'typing',       zh: '待机 / 打字', en: 'Idle/Typing',  sub: 'Row 0 · 8帧' },
      { id: 'thinking',    pose: 'think',  row: 3, cols: [2,3,4,5,6,7],   fps: 4.0, move: 0.4,  captionKey: 'thinking',     zh: '思考慢走',   en: 'Thinking 0.4x', sub: 'Row 3 · C2..7' },
      { id: 'replying',    pose: 'reply',  row: 1, cols: [0,1,2,3,4,5,6,7], fps: 8.0, move: 1.45, captionKey: 'replySpeed',   zh: '常规输出',   en: 'Reply 1.45x',  sub: 'Row 1 · 8帧' },
      { id: 'turbo',       pose: 'reply',  row: 1, cols: [0,1,2,3,4,5,6,7], fps: 12.0, move: 2.15, captionKey: 'replyTurbo',  zh: '飙速冲刺',   en: 'Turbo 2.15x',  sub: 'Row 1 · 发光' },
      { id: 'working',     pose: 'tool',   row: 2, cols: [0,1,2,3,4,5,6,7], fps: 6.8, move: 1.1, captionKey: 'toolFallback', zh: '工具干活',   en: 'Tool Work',    sub: 'Row 2 · 1.1x' },
      { id: 'waitConfirm', pose: 'wait',   row: 'wait', cols: [0,1,2,3,4,5,6,7], fps: 6.8, move: 0, captionKey: 'waitConfirm', zh: '等待确认', en: 'Wait Confirm', sub: 'Row 4/2 · 原地' },
      { id: 'error',       pose: 'error',  row: 3, cols: [1],             fps: 1.0, move: 0,    captionKey: 'errQuota',     zh: '报错异常',   en: 'Error',        sub: 'Row 3 · Col 1' },
    ];
    function isSteadyPace() {
      const pm = app.bundle?.manifest?.composerPet?.paceMode;
      return String(pm || '').trim().toLowerCase() === 'steady';
    }
    function steadyNormalSpeed() {
      const raw = app.bundle?.manifest?.composerPet?.normalSpeed;
      if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
        return Math.max(0.25, Math.min(1.5, raw));
      }
      return 0.65;
    }
    function effectiveStateMotion(st) {
      if (!st) return { move: 0, fps: 1.0, turbo: false };
      if (!isSteadyPace()) return { move: st.move, fps: st.fps, turbo: st.id === 'turbo' };
      if (st.move <= 0) return { move: 0, fps: st.fps, turbo: false };
      if (st.pose === 'think') return { move: 0.4, fps: 3.1, turbo: false };
      return { move: steadyNormalSpeed(), fps: 4.3, turbo: false };
    }
    function isStateStationary(st) {
      const pet = app.bundle?.manifest?.composerPet;
      const stageObj = typeof getActiveStageObj === 'function' ? getActiveStageObj() : null;
      const list = Array.isArray(stageObj?.stationaryPoses) ? stageObj.stationaryPoses : pet?.stationaryPoses;
      if (!Array.isArray(list) || !st) return false;
      const norm = list.map((x) => String(x || '').trim().toLowerCase());
      if (st.pose === 'reply') return norm.includes('reply') || norm.includes('walk');
      return norm.includes(st.pose);
    }
    const DEFAULT_CAPS = {
      'zh-CN': {
        sleep: '', typing: '准备干点什么大事？', thinking: '思考中…',
        replySpeed: '输出中 · 68 t/s', replyTurbo: '飙速输出 · 142 t/s',
        toolFallback: '调用工具', waitConfirm: '等你确认！', errQuota: '额度见底了',
      },
      en: {
        sleep: '', typing: 'Got big plans?', thinking: 'Thinking…',
        replySpeed: 'Replying · 68 t/s', replyTurbo: 'Turbo · 142 t/s',
        toolFallback: 'Tool Call', waitConfirm: 'Confirm needed!', errQuota: 'Quota exhausted',
      },
    };

    const app = {
      packs: [],
      bundle: null,
      mode: 'light',
      scene: 'home',
      lang: 'zh-CN',
      stateId: 'replying',
      stageIdx: 0,
      stageUpText: '',
      stageUpTimer: null,
      lockedCell: null,
      paused: false,
      sheetLightBg: true,
      tune: {
        displaySize: 48,
        narrowSize: 38,
        groundOffsetY: 9,
        rendering: 'pixelated',
        facing: 'left',
        speedMul: 1,
        patrol: true,
        narrow: false,
        squad: false,
        reduced: false,
      },
      spriteInfo: { url: '', isDual: false, rowsPerMode: 4, rows: 4, natW: 0, natH: 0 },
      anim: {
        x: 120,
        dir: -1, // -1 moving left, +1 moving right
        frameIdx: 0,
        frameAcc: 0,
        lastTs: 0,
        typingTimer: null,
        transTimer: null,
        history: [],
      },
      dom: {},
    };

    const $ = (id) => document.getElementById(id);

    function showToast(msg) {
      const el = $('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
    }

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    async function fetchPacks() {
      const res = await fetch('/api/packs');
      app.packs = await res.json();
      const sel = $('packSelect');
      sel.innerHTML = app.packs.map((p) => {
        const label = p.nameZh ? (p.nameZh + ' · ' + p.relPath) : p.relPath;
        const tag = p.hasPet ? ' [Pet]' : '';
        return '<option value="' + escapeHtml(p.relPath) + '">' + escapeHtml(label + tag) + '</option>';
      }).join('');
      const chosen = app.packs.find((p) => p.relPath === INITIAL_PACK) ? INITIAL_PACK : (app.packs[0]?.relPath || '');
      if (chosen) {
        sel.value = chosen;
        await loadPack(chosen, true);
      }
    }

    async function loadPack(relPath, resetTune = false) {
      const res = await fetch('/api/theme?path=' + encodeURIComponent(relPath));
      if (!res.ok) return;
      app.bundle = await res.json();
      const pet = app.bundle.manifest?.composerPet;
      if (resetTune) {
        app.stageIdx = 0;
        app.stageUpText = '';
        clearTimeout(app.stageUpTimer);
        if ($('rngSimCtx')) { $('rngSimCtx').value = 0; $('valSimCtx').textContent = '0 %'; }
        app.tune.displaySize = Number(pet?.displaySize) || 44;
        app.tune.narrowSize = Number(pet?.narrowSize) || 36;
        app.tune.groundOffsetY = Number.isFinite(pet?.groundOffsetY) ? pet.groundOffsetY : 9;
        app.tune.rendering = pet?.rendering === 'auto' ? 'auto' : 'pixelated';
        app.tune.facing = pet?.facing === 'right' ? 'right' : 'left';
        syncControlsFromTune();
      }
      renderAll();
    }

    function syncControlsFromTune() {
      $('rngDisplaySize').value = app.tune.displaySize;
      $('valDisplaySize').textContent = app.tune.displaySize + ' px';
      $('rngGroundY').value = app.tune.groundOffsetY;
      $('valGroundY').textContent = app.tune.groundOffsetY + ' %';
      $('rngSpeed').value = app.tune.speedMul;
      $('valSpeed').textContent = app.tune.speedMul.toFixed(2) + 'x';
      $('chkPatrol').checked = app.tune.patrol;
      $('chkNarrow').checked = app.tune.narrow;
      $('chkSquad').checked = app.tune.squad;
      $('chkReduced').checked = app.tune.reduced;
      document.querySelectorAll('#renderSeg button').forEach((b) => {
        b.classList.toggle('active', b.dataset.render === app.tune.rendering);
      });
      document.querySelectorAll('#facingSeg button').forEach((b) => {
        b.classList.toggle('active', b.dataset.facing === app.tune.facing);
      });
    }

    function renderSyntaxSample(syn = {}, fallbackFg = '#e2e8f0') {
      const sp = (k, t) => '<span style="color:' + escapeHtml(syn[k] || fallbackFg) + '">' + escapeHtml(t) + '</span>';
      return [
        sp('comment', '// Preview syntax contrast & pet patrol live'),
        sp('keyword', 'export async function ') + sp('function', 'runComposerPet') + sp('punctuation', '(') + sp('variable', 'state') + sp('punctuation', ') {'),
        '  ' + sp('keyword', 'const ') + sp('variable', 'speed') + sp('operator', ' = ') + sp('variable', 'state') + sp('punctuation', '.') + sp('property', 'turbo') + sp('operator', ' ? ') + sp('number', '2.15') + sp('operator', ' : ') + sp('number', '1.45') + sp('punctuation', ';'),
        '  ' + sp('keyword', 'return ') + sp('string', '"shiba-on-duty"') + sp('punctuation', ';'),
        sp('punctuation', '}'),
      ].join('\\n');
    }

    function getActiveStageObj() {
      const stages = Array.isArray(app.bundle?.manifest?.composerPet?.stages) ? app.bundle.manifest.composerPet.stages : [];
      if (app.stageIdx > 0 && app.stageIdx <= stages.length) return stages[app.stageIdx - 1];
      return null;
    }

    function resolveSpriteUrlFor(srcObj) {
      const pet = app.bundle?.manifest?.composerPet;
      if (!pet) return '';
      const target = srcObj || pet;
      const rel = app.mode === 'light'
        ? (target.spriteLight || target.sprite || pet.spriteLight || pet.sprite || '')
        : (target.spriteDark || target.sprite || pet.spriteDark || pet.sprite || '');
      if (!rel) return '';
      return '/pack/' + app.bundle.relPath + '/' + rel.replace(/^[.]\\//, '') + '?v=' + app.bundle.mtime;
    }

    function resolveSpriteUrl() {
      return resolveSpriteUrlFor(getActiveStageObj());
    }

    function resolveSubagentSpriteUrls() {
      const pet = app.bundle?.manifest?.composerPet;
      if (!pet) return [];
      const stages = Array.isArray(pet.stages) ? pet.stages : [];
      if (app.stageIdx <= 0 || !stages.length) return [];
      const urls = [];
      for (let i = Math.min(app.stageIdx - 1, stages.length) - 1; i >= 0; i--) {
        const u = resolveSpriteUrlFor(stages[i]);
        if (u) urls.push(u);
      }
      const baseU = resolveSpriteUrlFor(pet);
      if (baseU) urls.push(baseU);
      return urls;
    }

    function getCaption(stateObj) {
      if (app.stageUpText && stateObj.id !== 'error' && stateObj.id !== 'waitConfirm') {
        return app.stageUpText;
      }
      const pet = app.bundle?.manifest?.composerPet;
      const st = getActiveStageObj();
      const stageDict = st?.captions?.[app.lang] || st?.captions?.en || {};
      const baseDict = pet?.captions?.[app.lang] || pet?.captions?.en || {};
      let raw = stageDict[stateObj.captionKey];
      if (raw === undefined) raw = baseDict[stateObj.captionKey];
      if (raw === undefined) raw = DEFAULT_CAPS[app.lang]?.[stateObj.captionKey] || '';
      return String(raw).replace('{tps}', stateObj.id === 'turbo' ? '142 t/s' : '68 t/s').replace('{sec}', '18');
    }

    function renderStageSwitcher() {
      const wrap = $('stageSwitchWrap');
      const seg = $('stageSeg');
      const tag = $('stageRuleTag');
      const pet = app.bundle?.manifest?.composerPet;
      const stages = Array.isArray(pet?.stages) ? pet.stages : [];
      if (!stages.length) {
        wrap.hidden = true;
        app.stageIdx = 0;
        return;
      }
      if (app.stageIdx > stages.length) app.stageIdx = 0;
      wrap.hidden = false;
      const items = [{ idx: 0, label: 'Stage 1 · 初始', rule: '新会话默认' }].concat(
        stages.map((st, i) => {
          const rules = [];
          if (st.minTurns > 0) rules.push('≥' + st.minTurns + '轮');
          if (st.minContextPct > 0) rules.push('≥' + st.minContextPct + '%上下文');
          return { idx: i + 1, label: 'Stage ' + (i + 2) + ' · ' + st.id, rule: rules.join(' 或 ') || st.id };
        }),
      );
      tag.textContent = items[app.stageIdx]?.rule || '基础形态';
      seg.innerHTML = items.map((it) =>
        '<button style="flex:1" class="' + (it.idx === app.stageIdx ? 'active' : '') + '" data-stage-idx="' + it.idx + '">' + escapeHtml(it.label) + '</button>'
      ).join('');
      function applyStageSelection(nextIdx) {
        if (nextIdx === app.stageIdx) return;
        const promoted = nextIdx > app.stageIdx;
        app.stageIdx = nextIdx;
        app.lockedCell = null;
        $('btnResumeState').hidden = true;
        clearTimeout(app.stageUpTimer);
        app.stageUpText = '';
        const nextSt = getActiveStageObj();
        if (promoted && nextSt) {
          const up = nextSt.captions?.[app.lang]?.stageUp || nextSt.captions?.en?.stageUp || '';
          if (up) {
            app.stageUpText = up;
            app.stageUpTimer = setTimeout(() => { app.stageUpText = ''; applyPetFrameVisuals(); }, 2800);
          }
        }
        renderPetSetup();
        renderStateButtons();
        triggerTransition(promoted ? 'wake' : 'shift');
      }
      seg.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextIdx = Number(btn.dataset.stageIdx);
          const targetSt = nextIdx > 0 ? stages[nextIdx - 1] : null;
          const pct = targetSt?.minContextPct ? targetSt.minContextPct : 0;
          if ($('rngSimCtx')) { $('rngSimCtx').value = pct; $('valSimCtx').textContent = pct + ' %'; }
          applyStageSelection(nextIdx);
        });
      });
      const rngCtx = $('rngSimCtx');
      if (rngCtx && !rngCtx.__bound) {
        rngCtx.__bound = true;
        rngCtx.addEventListener('input', (e) => {
          const pct = Number(e.target.value) || 0;
          $('valSimCtx').textContent = pct + ' %';
          const curStages = Array.isArray(app.bundle?.manifest?.composerPet?.stages) ? app.bundle.manifest.composerPet.stages : [];
          let targetIdx = 0;
          for (let i = curStages.length - 1; i >= 0; i--) {
            if (curStages[i]?.minContextPct > 0 && pct >= curStages[i].minContextPct) {
              targetIdx = i + 1;
              break;
            }
          }
          applyStageSelection(targetIdx);
        });
      }
    }

    function renderAll() {
      if (!app.bundle) return;
      const b = app.bundle;
      const doc = b.variants[app.mode] || b.variants.light || b.variants.dark || {};
      const seeds = doc.seeds || {};
      const wp = doc.wallpapers || {};
      const isDark = app.mode === 'dark';

      // Apply theme variables to stage window
      const stage = $('stageWindow');
      stage.style.setProperty('--ag-bg', seeds.background || (isDark ? '#14111b' : '#fffdf8'));
      stage.style.setProperty('--ag-fg', seeds.foreground || (isDark ? '#f8fafc' : '#1e1b18'));
      stage.style.setProperty('--ag-primary', seeds.primary || '#d9772a');
      stage.style.setProperty('--ag-primary-fg', seeds.primaryForeground || '#ffffff');
      stage.style.setProperty('--ag-sidebar', seeds.sidebar || seeds.background || (isDark ? '#1a1523' : '#f6ede0'));
      stage.style.setProperty('--ag-card', seeds.card || seeds.background || (isDark ? '#211b2c' : '#ffffff'));
      stage.style.setProperty('--ag-border', seeds.border || (isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)'));

      const displayName = app.lang === 'zh-CN'
        ? (b.meta?.i18n?.['zh-CN']?.displayName || b.manifest?.i18n?.['zh-CN']?.displayName || b.manifest.displayName || b.relPath)
        : (b.meta?.i18n?.en?.displayName || b.manifest?.i18n?.en?.displayName || b.manifest.displayName || b.relPath);
      const desc = app.lang === 'zh-CN'
        ? (b.meta?.i18n?.['zh-CN']?.description || b.manifest?.i18n?.['zh-CN']?.description || b.manifest.description || '')
        : (b.meta?.i18n?.en?.description || b.manifest?.i18n?.en?.description || b.manifest.description || '');

      $('stageTitle').textContent = 'Antigravity · ' + displayName + ' (v' + (b.manifest.version || '1.0.0') + ' · ' + app.mode + ')';

      // Wallpapers
      const wpEl = $('wpLayer');
      const base = '/pack/' + b.relPath + '/';
      const q = '?v=' + b.mtime;
      if (app.scene === 'home') {
        if (wp.home?.src) {
          const px = wp.home.rendering === 'pixelated' ? 'image-rendering:pixelated;' : '';
          wpEl.innerHTML = '<img class="wp-home" src="' + escapeHtml(base + wp.home.src.replace(/^[.]\\//, '') + q) + '" style="opacity:' + Number(wp.home.opacity ?? 1) + ';' + px + '"/>';
        } else {
          wpEl.innerHTML = '';
        }
        $('sceneContent').innerHTML =
          '<div class="home-hero"><h1>' + escapeHtml(displayName) + '</h1><p>' + escapeHtml(desc) + '</p></div>';
      } else {
        let html = '';
        if (wp.chat?.src) {
          const px = wp.chat.rendering === 'pixelated' ? 'image-rendering:pixelated;' : '';
          html += '<img class="wp-chat" src="' + escapeHtml(base + wp.chat.src.replace(/^[.]\\//, '') + q) + '" style="opacity:' + Number(wp.chat.opacity ?? 0.65) + ';' + px + '"/>';
        }
        if (wp.chatColumn?.src) {
          html += '<img class="wp-column" src="' + escapeHtml(base + wp.chatColumn.src.replace(/^[.]\\//, '') + q) + '" style="opacity:' + Number(wp.chatColumn.opacity ?? 0.9) + '"/>';
        }
        wpEl.innerHTML = html;
        $('sceneContent').innerHTML =
          '<div class="chat-sample">' +
          '<div class="chat-user">帮我检查一下当前主题的配色对比度与输入框伙伴的动作是不是够丝滑？</div>' +
          '<div>已切换到当前主题的真实对话底色与语法高亮预览：</div>' +
          '<div class="chat-code">' + renderSyntaxSample(doc.syntax, seeds.foreground) + '</div>' +
          '</div>';
      }

      $('composerWrap').classList.toggle('narrow', app.tune.narrow);
      renderPetSetup();
      renderMetaAndCommands();
    }

    function renderPetSetup() {
      const pet = app.bundle?.manifest?.composerPet;
      const badge = $('petStatusBadge');
      const track = $('petTrack');
      const sheetCard = $('sheetCard');

      if (!pet) {
        badge.textContent = '当前主题无 composerPet';
        badge.className = 'badge warn';
        track.innerHTML = '';
        sheetCard.hidden = true;
        return;
      }

      sheetCard.hidden = false;
      renderStageSwitcher();
      const activeStage = getActiveStageObj();
      const spriteUrl = resolveSpriteUrl();
      const layout = String(activeStage?.sheetLayout || pet.sheetLayout || '').toLowerCase();
      const hasSplit = Boolean((activeStage?.spriteLight || activeStage?.spriteDark) || (!activeStage && (pet.spriteLight || pet.spriteDark)));
      const isDualExplicit = !hasSplit && (layout === 'dual-8x8' || layout === 'dual-10x8');
      const rpmExplicit = (layout === 'single-5x8' || layout === 'dual-10x8') ? 5 : 4;
      app.spriteInfo.url = spriteUrl;
      app.spriteInfo.isDual = isDualExplicit;
      app.spriteInfo.rowsPerMode = rpmExplicit;
      app.spriteInfo.rows = isDualExplicit ? rpmExplicit * 2 : rpmExplicit;

      const pal = pet.palette?.[app.mode] || (app.mode === 'dark'
        ? { water: '#52dafa', glint: '#86f9ff', paper: '#102944', ink: '#acf4ff' }
        : { water: '#3894ea', glint: '#076ed0', paper: '#f4faff', ink: '#1259a4' });

      track.style.setProperty('--pet-water', pal.water || '#3894ea');
      track.style.setProperty('--pet-glint', pal.glint || '#076ed0');

      const rippleHtml = pet.effects?.ripple === false ? '' : '<div class="pet-ripple"></div>';
      track.innerHTML =
        '<div id="petClones"></div>' +
        '<div class="pet-actor" id="petActor">' +
          '<span class="pet-bubble" id="petBubble" style="background:' + escapeHtml(pal.paper) + ';color:' + escapeHtml(pal.ink) + '"></span>' +
          '<div class="pet-body" id="petBody">' +
            '<div class="pet-sprite-wrap" id="petSpriteWrap">' +
              '<img id="petSpriteImg" src="' + escapeHtml(spriteUrl) + '" alt="pet"/>' +
            '</div>' +
            rippleHtml +
          '</div>' +
        '</div>';

      // Build clones if squad enabled (higher stages automatically lead lower-stage subagents!)
      const clonesEl = $('petClones');
      if (app.tune.squad) {
        const subUrls = resolveSubagentSpriteUrls();
        clonesEl.innerHTML = [0, 1].map((idx) => {
          const cloneUrl = subUrls.length ? subUrls[idx % subUrls.length] : spriteUrl;
          return '<div class="pet-clone" id="petClone' + idx + '">' +
            '<div class="pet-sprite-wrap" id="petCloneWrap' + idx + '">' +
              '<img id="petCloneImg' + idx + '" src="' + escapeHtml(cloneUrl) + '" alt="subagent"/>' +
            '</div>' +
            '<span class="pet-clone-dot"></span>' +
          '</div>';
        }).join('');
      }

      const mainImg = $('petSpriteImg');
      mainImg.onload = () => {
        app.spriteInfo.natW = mainImg.naturalWidth;
        app.spriteInfo.natH = mainImg.naturalHeight;
        const fw = Math.round(mainImg.naturalWidth / 8);
        const totalRows = fw > 0 ? Math.round(mainImg.naturalHeight / fw) : 4;
        if ([4, 5, 8, 10].includes(totalRows)) {
          const detectedDual = !hasSplit && totalRows >= 8;
          app.spriteInfo.isDual = detectedDual;
          app.spriteInfo.rows = totalRows;
          app.spriteInfo.rowsPerMode = detectedDual ? totalRows / 2 : totalRows;
        }
        badge.textContent = mainImg.naturalWidth + '×' + mainImg.naturalHeight + ' (' + app.spriteInfo.rows + '×8 · ' + fw + 'px)';
        badge.className = 'badge ok';
        renderStateButtons();
        renderSheetInspector();
        renderMetaAndCommands();
        applyPetFrameVisuals();
      };
      if (mainImg.complete && mainImg.naturalWidth > 0) mainImg.onload();
      applyPetFrameVisuals();
    }

    function triggerTransition(kind) {
      if (app.tune.reduced) return;
      const body = $('petBody');
      if (!body) return;
      clearTimeout(app.anim.transTimer);
      body.removeAttribute('data-trans');
      requestAnimationFrame(() => {
        const cur = $('petBody');
        if (!cur) return;
        cur.setAttribute('data-trans', kind);
        app.anim.transTimer = setTimeout(() => {
          const el = $('petBody');
          if (el) el.removeAttribute('data-trans');
        }, 300);
      });
    }

    function setPetState(nextStateId) {
      const prev = app.stateId;
      app.stateId = nextStateId;
      app.lockedCell = null;
      $('btnResumeState').hidden = true;
      app.anim.frameIdx = 0;
      app.anim.frameAcc = 0;
      if (prev !== nextStateId) {
        const kind = prev === 'sleep' ? 'wake'
          : nextStateId === 'sleep' ? 'sleep'
          : nextStateId === 'waitConfirm' ? 'wait'
          : (!isSteadyPace() && nextStateId === 'turbo') ? 'boost'
          : 'shift';
        triggerTransition(kind);
      }
      renderStateButtons();
      applyPetFrameVisuals();
    }

    function renderSheetInspector() {
      const wrap = $('sheetCanvasWrap');
      const rows = app.spriteInfo.rows;
      const imgStyle = app.tune.rendering === 'pixelated' ? 'image-rendering:pixelated;' : '';
      let cells = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < 8; c++) {
          const locked = app.lockedCell && app.lockedCell.r === r && app.lockedCell.c === c ? ' current' : '';
          cells += '<div class="sheet-cell' + locked + '" data-r="' + r + '" data-c="' + c + '" title="Row ' + r + ' Col ' + c + '"><div class="baseline"></div></div>';
        }
      }
      wrap.innerHTML =
        '<img src="' + escapeHtml(app.spriteInfo.url) + '" style="' + imgStyle + '"/>' +
        '<div class="sheet-grid-overlay" style="grid-template-rows:repeat(' + rows + ',1fr)">' + cells + '</div>';

      wrap.querySelectorAll('.sheet-cell').forEach((cell) => {
        cell.addEventListener('click', () => {
          app.lockedCell = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
          $('btnResumeState').hidden = false;
          applyPetFrameVisuals();
        });
      });
    }

    function renderMetaAndCommands() {
      const b = app.bundle;
      if (!b) return;
      const pet = b.manifest?.composerPet;
      const st = getActiveStageObj();
      const baseKey = app.mode === 'light'
        ? ((st?.spriteLight || (!st && pet?.spriteLight)) ? 'spriteLight' : 'sprite')
        : ((st?.spriteDark || (!st && pet?.spriteDark)) ? 'spriteDark' : 'sprite');
      const spKey = st ? ('stage:' + st.id + ':' + baseKey) : baseKey;
      const bytes = b.spriteMeta?.[spKey]?.bytes || 0;
      const kib = bytes ? (bytes / 1024).toFixed(1) + ' KiB / 160 KiB' : '—';
      const fw = app.spriteInfo.natW ? (app.spriteInfo.natW / 8) + '×' + (app.spriteInfo.natW / 8) + ' px' : '—';
      $('metaKv').innerHTML = [
        ['主题目录', b.relPath],
        ['版本号', 'v' + (b.manifest.version || '1.0.0')],
        ['精灵尺寸', app.spriteInfo.natW ? (app.spriteInfo.natW + '×' + app.spriteInfo.natH) : '—'],
        ['单格分辨率', fw],
        ['文件体积', kib],
      ].map(([k, v]) => '<span>' + escapeHtml(k) + '</span><span>' + escapeHtml(v) + '</span>').join('');

      const cmd = 'studioctl theme install --host --activate --mode ' + app.mode + ' "' + b.absPath + '" --json';
      $('studioCmdBox').textContent = cmd;
    }

    function getActiveRowCol() {
      const st = STATES.find((s) => s.id === app.stateId) || STATES[0];
      if (app.lockedCell) return { row: app.lockedCell.r, col: app.lockedCell.c, st };
      const rpm = app.spriteInfo.rowsPerMode || 4;
      const rowOffset = app.spriteInfo.isDual && app.mode === 'dark' ? rpm : 0;
      if (app.tune.reduced) {
        const isSleep = st.id === 'sleep' || st.id === 'error';
        return { row: rowOffset + (isSleep ? 3 : 0), col: st.id === 'error' ? 1 : 0, st };
      }
      const col = st.cols[app.anim.frameIdx % st.cols.length];
      const baseRow = st.row === 'wait' ? (rpm >= 5 ? 4 : 2) : st.row;
      return { row: rowOffset + baseRow, col, st };
    }

    function applyPetFrameVisuals() {
      const actor = $('petActor');
      const wrap = $('petSpriteWrap');
      const img = $('petSpriteImg');
      const bubble = $('petBubble');
      if (!actor || !wrap || !img) return;

      const { row, col, st } = getActiveRowCol();
      const size = app.tune.narrow ? app.tune.narrowSize : app.tune.displaySize;
      const rows = app.spriteInfo.rows;
      const pxStyle = app.tune.rendering === 'pixelated' ? 'pixelated' : 'auto';
      const offsetPx = (size * app.tune.groundOffsetY) / 100;

      // Mirroring: if facing==='left' (default), moving right (dir===+1) flips horizontally;
      // if facing==='right', moving left (dir===-1) flips horizontally.
      const shouldFlip = (app.tune.facing === 'left' && app.anim.dir > 0) || (app.tune.facing === 'right' && app.anim.dir < 0);

      wrap.style.width = size + 'px';
      wrap.style.height = size + 'px';
      wrap.style.transform = 'translateY(' + offsetPx.toFixed(1) + 'px) scaleX(' + (shouldFlip ? -1 : 1) + ')';
      wrap.classList.toggle('turbo', effectiveStateMotion(st).turbo);

      img.style.width = (size * 8) + 'px';
      img.style.height = (size * rows) + 'px';
      img.style.imageRendering = pxStyle;
      img.style.transform = 'translate(' + (-col * size) + 'px,' + (-row * size) + 'px)';

      actor.style.transform = 'translateX(' + app.anim.x.toFixed(1) + 'px)';

      // Bubble caption
      const cap = getCaption(st);
      bubble.textContent = cap;
      bubble.hidden = !cap;
      bubble.classList.toggle('err', st.id === 'error');
      bubble.classList.toggle('warn', st.id === 'waitConfirm');

      $('stageStateTag').textContent = (app.lang === 'zh-CN' ? st.zh : st.en) + ' · R' + row + 'C' + col;
      $('composerFrameInfo').textContent = 'R' + row + ' C' + col + (app.lockedCell ? ' (已锁定)' : '');

      // Highlight cell in inspector
      document.querySelectorAll('.sheet-cell.current').forEach((el) => el.classList.remove('current'));
      const curCell = document.querySelector('.sheet-cell[data-r="' + row + '"][data-c="' + col + '"]');
      if (curCell) curCell.classList.add('current');

      // Subagent clones trailing behind
      if (app.tune.squad) {
        const cloneSize = Math.round(size * 0.62);
        const cloneOffset = (cloneSize * app.tune.groundOffsetY) / 100;
        const rowOffset = app.spriteInfo.isDual && app.mode === 'dark' ? (app.spriteInfo.rowsPerMode || 4) : 0;
        const cRow = rowOffset + 1;
        for (let i = 0; i < 2; i++) {
          const cEl = $('petClone' + i);
          const cWrap = $('petCloneWrap' + i);
          const cImg = $('petCloneImg' + i);
          if (!cEl || !cWrap || !cImg) continue;
          const trailX = app.anim.x - app.anim.dir * (size * 0.72 + i * (cloneSize + 6));
          const cCol = (app.anim.frameIdx + i * 3) % 8;
          cEl.style.transform = 'translateX(' + Math.max(4, trailX).toFixed(1) + 'px)';
          cWrap.style.width = cloneSize + 'px';
          cWrap.style.height = cloneSize + 'px';
          cWrap.style.transform = 'translateY(' + cloneOffset.toFixed(1) + 'px) scaleX(' + (shouldFlip ? -1 : 1) + ')';
          cImg.style.width = (cloneSize * 8) + 'px';
          cImg.style.height = (cloneSize * rows) + 'px';
          cImg.style.imageRendering = pxStyle;
          cImg.style.transform = 'translate(' + (-cCol * cloneSize) + 'px,' + (-cRow * cloneSize) + 'px)';
        }
      }
    }

    function tick(ts) {
      if (!app.anim.lastTs) app.anim.lastTs = ts;
      const dt = Math.min(0.1, (ts - app.anim.lastTs) / 1000);
      app.anim.lastTs = ts;

      if (app.bundle?.manifest?.composerPet && !app.paused && !app.lockedCell) {
        const st = STATES.find((s) => s.id === app.stateId) || STATES[0];
        if (!app.tune.reduced) {
          const mot = effectiveStateMotion(st);
          const fps = mot.fps * app.tune.speedMul;
          app.anim.frameAcc += dt * fps;
          if (app.anim.frameAcc >= 1) {
            app.anim.frameIdx = (app.anim.frameIdx + Math.floor(app.anim.frameAcc)) % Math.max(1, st.cols.length);
            app.anim.frameAcc %= 1;
          }
          if (app.tune.patrol && mot.move > 0 && !isStateStationary(st)) {
            const track = $('petTrack');
            const size = app.tune.narrow ? app.tune.narrowSize : app.tune.displaySize;
            const maxX = Math.max(16, (track?.clientWidth || 560) - size - 16);
            // 1.0x base speed tuned to 0.8x of previous speed (matches Studio 13000ms leg)
            app.anim.x += app.anim.dir * (45 * mot.move * app.tune.speedMul) * dt;
            if (app.anim.x <= 12) { app.anim.x = 12; app.anim.dir = 1; triggerTransition('turn'); }
            if (app.anim.x >= maxX) { app.anim.x = maxX; app.anim.dir = -1; triggerTransition('turn'); }
          }
        }
        applyPetFrameVisuals();
      }
      requestAnimationFrame(tick);
    }

    function renderStateButtons() {
      const hasDedicatedWait = (app.spriteInfo.rowsPerMode || 4) >= 5;
      $('stateGrid').innerHTML = STATES.map((s) => {
        let sub = s.sub;
        if (s.id === 'waitConfirm') {
          sub = hasDedicatedWait ? 'Row 4 · 独立原地' : 'Row 2 · 复用原地';
        } else if (isStateStationary(s)) {
          sub = s.id === 'turbo' ? 'Row 1 · 原地发光'
            : s.id === 'thinking' ? 'Row 3 · 原地沉思'
            : ('Row ' + s.row + ' · 原地工位');
        } else if (isSteadyPace() && s.move > 0) {
          sub = s.pose === 'think' ? 'Row 3 · 慢走 0.4x' : ('Row ' + s.row + ' · 常规 ' + steadyNormalSpeed().toFixed(2) + 'x');
        }
        return '<button class="state-btn' + (s.id === app.stateId ? ' active' : '') + '" data-state="' + s.id + '">' +
          '<b>' + escapeHtml(app.lang === 'zh-CN' ? s.zh : s.en) + '</b>' +
          '<small>' + escapeHtml(sub) + '</small>' +
        '</button>';
      }).join('');
      $('stateGrid').querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => setPetState(btn.dataset.state));
      });
    }

    function bindEvents() {
      $('packSelect').addEventListener('change', (e) => loadPack(e.target.value, true));
      $('btnReload').addEventListener('click', () => {
        if (app.bundle) loadPack(app.bundle.relPath, false);
        showToast('已强制刷新本地文件');
      });

      document.querySelectorAll('#modeSeg button').forEach((b) => {
        b.addEventListener('click', () => {
          app.mode = b.dataset.mode;
          document.querySelectorAll('#modeSeg button').forEach((x) => x.classList.toggle('active', x === b));
          renderAll();
        });
      });
      document.querySelectorAll('#sceneSeg button').forEach((b) => {
        b.addEventListener('click', () => {
          app.scene = b.dataset.scene;
          document.querySelectorAll('#sceneSeg button').forEach((x) => x.classList.toggle('active', x === b));
          renderAll();
        });
      });
      document.querySelectorAll('#langSeg button').forEach((b) => {
        b.addEventListener('click', () => {
          app.lang = b.dataset.lang;
          document.querySelectorAll('#langSeg button').forEach((x) => x.classList.toggle('active', x === b));
          renderStateButtons();
          renderAll();
        });
      });

      $('rngDisplaySize').addEventListener('input', (e) => {
        app.tune.displaySize = Number(e.target.value);
        $('valDisplaySize').textContent = app.tune.displaySize + ' px';
        applyPetFrameVisuals();
      });
      $('rngGroundY').addEventListener('input', (e) => {
        app.tune.groundOffsetY = Number(e.target.value);
        $('valGroundY').textContent = app.tune.groundOffsetY + ' %';
        applyPetFrameVisuals();
      });
      $('rngSpeed').addEventListener('input', (e) => {
        app.tune.speedMul = Number(e.target.value);
        $('valSpeed').textContent = app.tune.speedMul.toFixed(2) + 'x';
      });
      $('chkPatrol').addEventListener('change', (e) => { app.tune.patrol = e.target.checked; });
      $('chkNarrow').addEventListener('change', (e) => {
        app.tune.narrow = e.target.checked;
        $('composerWrap').classList.toggle('narrow', app.tune.narrow);
        applyPetFrameVisuals();
      });
      $('chkSquad').addEventListener('change', (e) => {
        app.tune.squad = e.target.checked;
        renderPetSetup();
      });
      $('chkReduced').addEventListener('change', (e) => {
        app.tune.reduced = e.target.checked;
        applyPetFrameVisuals();
      });
      document.querySelectorAll('#renderSeg button').forEach((b) => {
        b.addEventListener('click', () => {
          app.tune.rendering = b.dataset.render;
          syncControlsFromTune();
          renderSheetInspector();
          applyPetFrameVisuals();
        });
      });
      document.querySelectorAll('#facingSeg button').forEach((b) => {
        b.addEventListener('click', () => {
          app.tune.facing = b.dataset.facing;
          syncControlsFromTune();
          applyPetFrameVisuals();
        });
      });

      $('btnResetTune').addEventListener('click', () => {
        if (app.bundle) loadPack(app.bundle.relPath, true);
        showToast('已重置为 plugin.json 中的参数');
      });
      $('btnSheetBg').addEventListener('click', () => {
        app.sheetLightBg = !app.sheetLightBg;
        $('sheetViewport').classList.toggle('light-bg', app.sheetLightBg);
      });
      $('btnPause').addEventListener('click', () => {
        app.paused = !app.paused;
        showToast(app.paused ? '已暂停动画' : '继续播放');
      });
      $('btnResumeState').addEventListener('click', () => {
        app.lockedCell = null;
        $('btnResumeState').hidden = true;
        applyPetFrameVisuals();
      });

      // Live typing simulation (matches spec: typing -> 1.35s idle -> sleep)
      $('simInput').addEventListener('input', (e) => {
        clearTimeout(app.anim.typingTimer);
        if (!e.target.value.trim()) {
          setPetState('sleep');
          return;
        }
        if (app.stateId !== 'typing') {
          setPetState('typing');
        }
        app.anim.typingTimer = setTimeout(() => {
          setPetState('sleep');
        }, 1350);
      });

      $('btnSendSim').addEventListener('click', () => {
        $('simInput').value = '';
        clearTimeout(app.anim.typingTimer);
        const seq = ['thinking', 'working', 'waitConfirm', 'replying', 'turbo', 'sleep'];
        const cur = seq.indexOf(app.stateId);
        setPetState(seq[(cur + 1) % seq.length]);
      });

      $('btnCopyTune').addEventListener('click', async () => {
        const snippet = JSON.stringify({
          rendering: app.tune.rendering,
          displaySize: app.tune.displaySize,
          narrowSize: app.tune.narrowSize,
          facing: app.tune.facing,
          groundOffsetY: app.tune.groundOffsetY,
        }, null, 2);
        await navigator.clipboard.writeText(snippet);
        showToast('已复制调优参数 JSON');
      });
      $('btnCopyCmd').addEventListener('click', async () => {
        await navigator.clipboard.writeText($('studioCmdBox').textContent);
        showToast('已复制 Studio 真机热装命令');
      });
      $('btnCopyCheck').addEventListener('click', async () => {
        await navigator.clipboard.writeText('node scripts/build-registry.mjs --check');
        showToast('已复制本地校验命令');
      });
    }

    // Live auto-reload when files inside current theme directory change
    setInterval(async () => {
      if (!app.bundle) return;
      try {
        const res = await fetch('/api/mtime?path=' + encodeURIComponent(app.bundle.relPath));
        if (!res.ok) return;
        const { mtime } = await res.json();
        if (mtime && mtime !== app.bundle.mtime) {
          await loadPack(app.bundle.relPath, false);
          showToast('检测到文件变更，已自动热刷新');
        }
      } catch {
        // ignore transient errors
      }
    }, 1000);

    renderStateButtons();
    bindEvents();
    fetchPacks();
    requestAnimationFrame(tick);
  </script>
</body>
</html>`;
}

function startServer() {
  const { target, port, openBrowser } = parseCliArgs(process.argv.slice(2));
  const packs = discoverThemePacks();
  const initialPack = resolveInitialPack(packs, target);

  const server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    const pathname = decodeURIComponent(u.pathname);

    if (pathname === '/' || pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
      res.end(renderHtml(initialPack));
      return;
    }

    if (pathname === '/api/packs') {
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(discoverThemePacks()));
      return;
    }

    if (pathname === '/api/theme') {
      const bundle = loadThemeBundle(u.searchParams.get('path') || initialPack);
      if (!bundle) {
        res.writeHead(404, { 'Content-Type': MIME['.json'] });
        res.end(JSON.stringify({ error: 'Theme not found' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(bundle));
      return;
    }

    if (pathname === '/api/mtime') {
      const rel = String(u.searchParams.get('path') || '').replace(/\\/g, '/').replace(/^\/+/, '');
      const absDir = path.resolve(REPO_ROOT, rel);
      const themesRoot = path.resolve(THEMES_DIR);
      if (!absDir.startsWith(themesRoot + path.sep)) {
        res.writeHead(400, { 'Content-Type': MIME['.json'] });
        res.end(JSON.stringify({ error: 'Invalid path' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ mtime: getLatestMtimeMs(absDir) }));
      return;
    }

    if (pathname.startsWith('/pack/')) {
      const rel = pathname.slice('/pack/'.length).replace(/^\/+/, '');
      const absFile = path.resolve(REPO_ROOT, rel);
      const themesRoot = path.resolve(THEMES_DIR);
      if (!absFile.startsWith(themesRoot + path.sep) || !fs.existsSync(absFile) || !fs.statSync(absFile).isFile()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(absFile).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(absFile).pipe(res);
      return;
    }

    res.writeHead(404);
    res.end('Not found');
  });

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(`\n  ✖ 端口 ${port} 已被占用（通常是之前启动的旧预览进程尚未关闭）。`);
      console.error(`  ➜ 请先在旧终端按 Ctrl+C 停止旧进程，或指定新端口：node scripts/preview-local.mjs ${target || ''} --port ${port + 1}\n`);
      process.exit(1);
    }
    throw err;
  });

  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}/`;
    console.log(`\n  Antigravity Local Theme & Pet Studio`);
    console.log(`  ➜ Preview URL : ${url}`);
    if (initialPack) console.log(`  ➜ Active Theme: ${initialPack}`);
    console.log(`  ➜ Auto-Reload : enabled (edits under themes/ refresh automatically)`);
    console.log(`  ➜ Press Ctrl+C to stop\n`);
    if (openBrowser) tryOpenBrowser(url);
  });
}

startServer();
