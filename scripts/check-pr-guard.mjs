#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { OFFICIAL_AUTHOR_KEYS } from './readme-renderer.mjs';

function readArgValue(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  const prefix = `${flag}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : '';
}

function parseSemVer(raw) {
  const clean = String(raw || '').trim().replace(/^v/i, '');
  const m = clean.match(/^(\d+)\.(\d+)(?:\.(\d+))?(?:-([0-9a-zA-Z.-]+))?$/);
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3] || 0),
    pre: m[4] || '',
    raw: clean,
  };
}

export function compareSemVer(aRaw, bRaw) {
  const a = parseSemVer(aRaw);
  const b = parseSemVer(bRaw);
  if (!a || !b) return 0;
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (a.pre === b.pre) return 0;
  if (!a.pre) return 1;
  if (!b.pre) return -1;
  return a.pre.localeCompare(b.pre);
}

function readGitFile(repoRoot, ref, relPath) {
  try {
    return execFileSync('git', ['show', `${ref}:${relPath}`], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

function stripJsoncComments(text) {
  return String(text || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
    .replace(/,\s*([}\]])/g, '$1');
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(stripJsoncComments(raw));
  } catch {
    return null;
  }
}

const AUTO_GENERATED_PREFIXES = ['dist/', 'i18n/'];
const AUTO_GENERATED_FILES = new Set(['registry.json', 'README.md', 'README.zh-CN.md']);
const INFRA_PREFIXES = ['scripts/', '.github/', 'site/'];

export function evaluatePrGuard({ actor, changedFiles, repoRoot, baseRef }) {
  const actorClean = String(actor || '').trim();
  const actorLower = actorClean.toLowerCase();
  const files = changedFiles
    .map((f) => String(f || '').replace(/\\/g, '/').replace(/^\.\//, '').trim())
    .filter(Boolean);

  if (!actorLower) {
    return {
      ok: false,
      isMaintainer: false,
      actor: '',
      violations: ['Missing PR author (--actor)'],
      touchedThemes: [],
    };
  }

  const isMaintainer = OFFICIAL_AUTHOR_KEYS.has(actorLower);
  const touchedThemes = new Set();
  for (const f of files) {
    const parts = f.split('/');
    if (parts[0] === 'themes' && parts.length >= 3) {
      if (parts.length >= 4 && !['assets', 'themes'].includes(parts[2])) {
        touchedThemes.add(`themes/${parts[1]}/${parts[2]}`);
      } else {
        touchedThemes.add(`themes/${parts[1]}`);
      }
    }
  }

  if (isMaintainer) {
    return {
      ok: true,
      isMaintainer: true,
      actor: actorClean,
      violations: [],
      touchedThemes: Array.from(touchedThemes).sort(),
    };
  }

  const violations = [];
  if (files.length === 0) {
    violations.push('PR 未包含任何文件改动 / PR contains no changed files.');
  }

  const expectedPrefix = `themes/${actorLower}/`;
  const slugRe = /^[a-z0-9][a-z0-9-]{1,62}$/;

  for (const f of files) {
    if (AUTO_GENERATED_FILES.has(f) || AUTO_GENERATED_PREFIXES.some((p) => f.startsWith(p))) {
      violations.push(
        `\`${f}\`：自动生成产物禁止在 PR 中修改（合并后由 GitHub Actions 自动重建）/ Do not edit auto-generated files.`,
      );
      continue;
    }
    if (INFRA_PREFIXES.some((p) => f.startsWith(p))) {
      violations.push(
        `\`${f}\`：社区主题 PR 禁止修改脚本或工作流 / Community theme PRs cannot modify scripts or workflows.`,
      );
      continue;
    }
    if (!f.startsWith(expectedPrefix)) {
      if (f.startsWith('themes/')) {
        violations.push(
          `\`${f}\`：越权修改——仅允许改动你本人命名空间 \`${expectedPrefix}<theme-slug>/\` 下的主题，禁止修改他人或官方主题 / You may only modify files under \`${expectedPrefix}<theme-slug>/\`.`,
        );
      } else {
        violations.push(
          `\`${f}\`：社区主题 PR 仅允许改动 \`${expectedPrefix}<theme-slug>/\` 下的文件 / Only files under \`${expectedPrefix}<theme-slug>/\` are allowed.`,
        );
      }
      continue;
    }
    const rest = f.slice(expectedPrefix.length).split('/');
    if (rest.length < 2 || !slugRe.test(rest[0])) {
      violations.push(
        `\`${f}\`：主题目录名需为小写 kebab-case（2..63 字符），格式 \`${expectedPrefix}<theme-slug>/<file>\`.`,
      );
    }
  }

  // 检查已有主题更新时的版本号递增
  if (baseRef && repoRoot) {
    for (const themeDir of touchedThemes) {
      if (!themeDir.startsWith(expectedPrefix)) continue;
      const manifestRel = `${themeDir}/plugin.json`;
      const baseRaw = readGitFile(repoRoot, baseRef, manifestRel);
      if (!baseRaw) continue; // 新主题投稿，无需递增校验
      const headAbs = path.join(repoRoot, manifestRel);
      if (!fs.existsSync(headAbs)) continue; // 删除主题场景
      const baseManifest = parseJsonSafe(baseRaw);
      const headManifest = parseJsonSafe(fs.readFileSync(headAbs, 'utf8'));
      const prevVer = baseManifest?.version;
      const nextVer = headManifest?.version;
      if (prevVer && nextVer && compareSemVer(nextVer, prevVer) <= 0) {
        violations.push(
          `\`${manifestRel}\`：更新已有主题必须调高 \`version\`（当前 \`${nextVer}\` 未高于主分支 \`${prevVer}\`），否则 Studio 用户收不到升级提醒 / Bump \`version\` above \`${prevVer}\`.`,
        );
      }
    }
  }

  return {
    ok: violations.length === 0,
    isMaintainer: false,
    actor: actorClean,
    violations,
    touchedThemes: Array.from(touchedThemes).sort(),
  };
}

export function formatGuardMarkdown(result) {
  if (result.ok) {
    if (result.isMaintainer) {
      return `> 🛡️ **Guard Passed / 权限与边界检查通过** (Maintainer \`@${result.actor}\`)`;
    }
    const scope = result.touchedThemes.map((d) => `\`${d}/\``).join(', ');
    return `> 🛡️ **Guard Passed / 权限与边界检查通过**: Scoped to ${scope} only (no other themes or repo scripts modified).`;
  }
  const lines = [
    `> ⛔ **Guard Failed / 权限与边界检查未通过** (\`@${result.actor || 'unknown'}\`)`,
    '',
    ...result.violations.map((v) => `- ${v}`),
  ];
  return lines.join('\n');
}

function main() {
  const actor = readArgValue('--actor');
  const baseRef = readArgValue('--base-ref') || 'origin/main';
  const repoRoot = path.resolve(
    readArgValue('--repo-root') || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'),
  );
  const changedFilesArg = readArgValue('--changed-files');
  const changedFilesFile = readArgValue('--changed-files-file');
  const reportPath = readArgValue('--report');

  let changedFiles = [];
  if (changedFilesFile && fs.existsSync(changedFilesFile)) {
    changedFiles = fs
      .readFileSync(changedFilesFile, 'utf8')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (changedFilesArg) {
    changedFiles = changedFilesArg
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const result = evaluatePrGuard({ actor, changedFiles, repoRoot, baseRef });
  const md = formatGuardMarkdown(result);
  if (reportPath) {
    fs.mkdirSync(path.dirname(path.resolve(reportPath)), { recursive: true });
    fs.writeFileSync(path.resolve(reportPath), `${md}\n`, 'utf8');
  }

  if (result.ok) {
    console.log(`✓ PR guard passed for @${result.actor} (${result.touchedThemes.length} theme dir(s))`);
  } else {
    console.error(`✗ PR guard failed for @${result.actor}:`);
    for (const v of result.violations) console.error(`  - ${v}`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
