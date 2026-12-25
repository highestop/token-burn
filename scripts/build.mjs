#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');
const srcPath = path.join(root, 'src', 'index.html');
const outDir = path.join(root, 'site');
const outPath = path.join(outDir, 'index.html');

const src = fs.readFileSync(srcPath, 'utf8');

function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1') // keep spaces around + and - for calc()
    .replace(/;}/g, '}')
    .trim();
}

function minifyHTMLBody(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
}

function minifyJS(js) {
  let out = '';
  let i = 0;
  const len = js.length;
  while (i < len) {
    const ch = js[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = js[i];
        out += c;
        i++;
        if (c === '\\' && i < len) {
          out += js[i];
          i++;
          continue;
        }
        if (c === q) break;
      }
      continue;
    }
    if (ch === '/' && js[i + 1] === '/') {
      while (i < len && js[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && js[i + 1] === '*') {
      i += 2;
      while (i < len && !(js[i] === '*' && js[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return out.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

const head = minifyHTMLBody(src.match(/<head>([\s\S]*?)<style>/)[1]);
const css = src.match(/<style>([\s\S]*?)<\/style>/)[1]
  .replace(/url\((fonts\/[\w-]+\.woff2)\)/g, (_, file) =>
    `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'src', file)).toString('base64')})`);
const body = src.match(/<body>([\s\S]*?)<script>/)[1];
const js = src.match(/<script>([\s\S]*?)<\/script>/)[1];

const minJS = minifyJS(js);
new Function(minJS);

const built = `<!DOCTYPE html><html lang="en"><head>${head}<style>${minifyCSS(css)}</style></head><body>${minifyHTMLBody(body)}<script>${minJS}</script></body></html>`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, built, 'utf8');

const rawBytes = Buffer.byteLength(built);
const gzBytes = zlib.gzipSync(built).length;
console.log(`Built site/index.html: ${(rawBytes / 1024).toFixed(1)} KB raw / ${(gzBytes / 1024).toFixed(1)} KB gzipped`);

// Run core engine unit tests against the built script
const engineSlice = minJS.slice(minJS.indexOf('const N = 8;'), minJS.indexOf('const SFX ='));
const ctx = vm.createContext({ Math, Map, Set, Uint8Array, Array });
vm.runInContext(
  `${engineSlice}\nthis.exports = { climbSubscriptions, renewGap, timeChance, reshuffle, analyzeMatches, expandSpecialDetonations, findValidMoves, cellKey };`,
  ctx
);
const { climbSubscriptions, renewGap, timeChance, reshuffle, analyzeMatches, expandSpecialDetonations, findValidMoves, cellKey } = ctx.exports;

const board = (rows) =>
  rows.map((r) =>
    r.trim().split(/\s+/).map((t) => {
      if (t === 'U') return { color: -1, special: 'ultra' };
      const m = t.match(/^([PMX]?)(\d)$/);
      return { color: Number(m[2]), special: { '': '', P: 'plus', M: 'pro', X: 'max' }[m[1]] };
    })
  );

// The tier depends only on how many tokens one match burns, not on its shape.
let b;
const shape = (cells, swap = cells[0]) => {
  const g = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => ({ color: 1 + ((r * 2 + c) % 6), special: '' })));
  for (const [r, c] of cells) g[r][c].color = 0;
  return analyzeMatches(g, [swap]).filter((m) => m.color === 0);
};
const row = (n, r = 2) => Array.from({ length: n }, (_, c) => [r, c]);
const stem = (c, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, c]);
const sizes = [
  [row(3), ''], [row(4), 'plus'],
  [row(5), 'pro'], [[...row(3), ...stem(0, 3, 4)], 'pro'], [[...row(3), ...stem(1, 3, 4)], 'pro'], [[...row(3), [1, 1], [3, 1]], 'pro'],
  [row(6), 'ultra'], [[...row(4), ...stem(2, 3, 4)], 'ultra'],
  [row(7), 'max'], [[...row(4), ...stem(1, 3, 5)], 'max'], [[...row(5), ...stem(2, 3, 4)], 'max']
];
for (const [cells, tier] of sizes) {
  const [m, extra] = shape(cells);
  assert.strictEqual(extra, undefined);
  assert.deepStrictEqual([m.spawnSpecial, m.cells.length], [tier, cells.length]);
  if (tier) assert.deepStrictEqual([...m.spawnPos], cells[0], 'the plan lands on the swapped cell');
}
// A stub shorter than three does not burn or count, and neither does a 2 x 2 block
assert.strictEqual(shape([...row(3), [3, 1]])[0].cells.length, 3);
assert.strictEqual(shape([[2, 1], [2, 2], [3, 1], [3, 2]]).length, 0);
// ULTRA has no provider; the others keep theirs
assert.strictEqual(shape(row(6))[0].spawnColor, -1);
assert.strictEqual(shape(row(7))[0].spawnColor, 0);

// MAX detonation clears 3 rows + 3 cols (39 cells)
b = board([
  '0 1 2 3 4 5 6 0', '1 2 3 4 5 6 0 1', '2 3 4 5 6 0 1 2', '3 4 5 X2 6 0 1 3',
  '4 5 6 0 1 2 3 4', '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '0 1 2 3 4 5 6 0'
]);
assert.strictEqual(expandSpecialDetonations(b, new Set([cellKey(3, 3)])).cleared.size, 39);

// Deadlock detection + ULTRA recovery
b = board([
  '0 1 2 3 4 5 6 0', '2 3 4 5 6 0 1 2', '4 5 6 0 1 2 3 4', '6 0 1 2 3 4 5 6',
  '1 2 3 4 5 6 0 1', '3 4 5 6 0 1 2 3', '5 6 0 1 2 3 4 5', '0 1 2 3 4 5 6 0'
]);
assert.strictEqual(findValidMoves(b).length, 0);
b[4][4] = { color: -1, special: 'ultra' };
assert.ok(findValidMoves(b).length >= 4);

// Auto-renew: stacked subscriptions climb together, and the top row gets charged
const dead = [
  '0 1 2 3 4 5 6 0', '2 3 4 5 6 0 1 2', '4 5 6 0 1 2 3 4', '6 0 1 2 3 4 5 6',
  '1 2 3 4 5 6 0 1', '3 4 5 6 0 1 2 3', '5 6 0 1 2 3 4 5', '0 1 2 3 4 5 6 0'
];
b = board(dead);
const [low, high] = [b[7][2], b[6][2]];
low.sub = high.sub = true;
assert.strictEqual(climbSubscriptions(b).moved.size, 3);
assert.ok(b[5][2] === high && b[6][2] === low);
b[0][4].sub = true;
assert.strictEqual(climbSubscriptions(b).charged[1], 4);
assert.ok(b[5][2] === high, 'nothing moves once a subscription renews');

// Pacing gets harder but never stops
assert.ok(renewGap(0) > renewGap(40) && renewGap(999) === 1);
assert.ok(timeChance(1) > timeChance(8) && timeChance(99) > 0);

// Reshuffle rescues a dead board and keeps specials in place
b = board(dead);
b[3][3].special = 'plus';
const kept = b[3][3].color;
assert.ok(reshuffle(b) && findValidMoves(b).length > 0 && analyzeMatches(b).length === 0);
assert.ok(b[3][3].special === 'plus' && b[3][3].color === kept);

console.log('Core engine tests passed.');
