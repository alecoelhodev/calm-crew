// Fails when templates contain hard-coded text or component styles use raw colors (specs/04-design.md).
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const APP = join(ROOT, 'apps/web/src/app');
const LETTER = /[A-Za-zÀ-ÿ]/;
const LITERAL_ATTR = /\s(aria-label|title|placeholder|alt)="([^"]*)"/g;
const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

function templateText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/@(if|for|switch|case|defer)\s*\((?:[^()]|\([^()]*\))*\)\s*\{/g, ' ')
    .replace(
      /@(else if\s*\((?:[^()]|\([^()]*\))*\)|else|empty|default|placeholder|loading)\s*\{/g,
      ' ',
    )
    .replace(/[{}]/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .split(/\s+/)
    .filter((word) => LETTER.test(word));
}

function inlineParts(ts, key) {
  const match = ts.match(new RegExp(`${key}:\\s*\`([\\s\\S]*?)\``));
  return match ? match[1] : '';
}

const problems = [];
for await (const file of walk(APP)) {
  const rel = relative(ROOT, file);
  if (file.endsWith('.spec.ts')) continue;
  const source = await readFile(file, 'utf8');
  let html = '';
  let css = '';
  if (file.endsWith('.html')) html = source;
  else if (file.endsWith('.scss') || file.endsWith('.css')) css = source;
  else if (file.endsWith('.ts')) {
    html = inlineParts(source, 'template');
    css = inlineParts(source, 'styles');
  }
  const words = templateText(html);
  if (words.length)
    problems.push(`${rel}: hard-coded text "${words.slice(0, 5).join(' ')}" (use es.json)`);
  for (const [, attr, value] of html.matchAll(LITERAL_ATTR)) {
    if (LETTER.test(value))
      problems.push(`${rel}: hard-coded ${attr}="${value}" (bind a translation)`);
  }
  css.split('\n').forEach((line, i) => {
    if (RAW_COLOR.test(line))
      problems.push(`${rel}:${i + 1}: raw color "${line.trim()}" (use a --cc-* token)`);
  });
}

if (problems.length) {
  console.error(`UI rules failed:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('UI rules passed: no hard-coded template text, no raw colors in components.');
