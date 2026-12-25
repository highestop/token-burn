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

// 4-in-a-row -> PLUS
let b = board([
  '0 0 0 0 1 2 3 4', '1 2 3 4 5 6 0 1', '2 3 4 5 6 0 1 2', '3 4 5 6 0 1 2 3',
  '4 5 6 0 1 2 3 4', '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '0 1 2 3 4 5 6 0'
]);
assert.strictEqual(analyzeMatches(b, [[0, 2]])[0].spawnSpecial, 'plus');

// L/T match -> PRO
b = board([
  '0 0 0 1 2 3 4 5', '0 2 3 4 5 6 0 1', '0 3 4 5 6 0 1 2', '3 4 5 6 0 1 2 3',
  '4 5 6 0 1 2 3 4', '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '1 2 3 4 5 6 0 1'
]);
assert.strictEqual(analyzeMatches(b, [[0, 0]])[0].spawnSpecial, 'pro');

// 5-in-a-row -> ULTRA
b = board([
  '1 1 1 1 1 2 3 4', '2 3 4 5 6 0 1 2', '3 4 5 6 0 1 2 3', '4 5 6 0 1 2 3 4',
  '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '0 1 2 3 4 5 6 0', '1 2 3 4 5 6 0 1'
]);
assert.strictEqual(analyzeMatches(b, [[0, 4]])[0].spawnSpecial, 'ultra');

// 6-in-a-row is still ULTRA
b = board([
  '2 2 2 2 2 2 3 4', '1 3 4 5 6 0 1 2', '3 4 5 6 0 1 2 3', '4 5 6 0 1 2 3 4',
  '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '0 1 2 3 4 5 6 0', '1 2 3 4 5 6 0 1'
]);
assert.strictEqual(analyzeMatches(b, [])[0].spawnSpecial, 'ultra');

// 5-in-a-row crossed by 3 -> MAX, keeping its colour and landing on the swapped cell
b = board([
  '2 2 2 2 2 1 3 4', '1 3 2 5 6 0 1 2', '3 4 2 6 0 1 2 3', '4 5 6 0 1 2 3 4',
  '5 6 0 1 2 3 4 5', '6 0 1 2 3 4 5 6', '0 1 2 3 4 5 6 0', '1 2 3 4 5 6 0 1'
]);
const [t] = analyzeMatches(b, [[0, 2]]);
assert.deepStrictEqual([t.spawnSpecial, t.spawnColor, t.cells.length, ...t.spawnPos], ['max', 2, 7, 0, 2]);

// 3 x 3 cross and 4 + 3 T -> PRO
b = board([
  '1 2 3 4 5 6 0 1', '3 0 4 5 6 1 2 3', '0 0 0 6 1 2 3 4', '4 0 5 1 2 3 4 5',
  '5 6 1 2 6 6 6 6', '6 1 2 3 4 6 5 0', '1 2 3 4 5 6 0 1', '2 3 4 5 0 1 2 3'
]);
assert.strictEqual(analyzeMatches(b, []).map((g) => g.spawnSpecial).join(), 'pro,pro');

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
