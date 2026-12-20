// Visualizer engine tests: every algorithm must end in the correct answer, and every frame must be well-formed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALGORITHMS, findAlgorithm, parseNumbers, parseSearch, parseGraph, parseTree, layoutTree, buildBst, randomInput, MAX_SORT } from '../src/lib/viz/algorithms.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

test('every algorithm runs on its default input and its frames are well-formed', () => {
  for (const a of ALGORITHMS) {
    const p = a.parse(a.defaultInput);
    assert.ok(!p.error, `${a.id}: ${p.error}`);
    const frames = a.run(p.input);
    assert.ok(frames.length > 1 && frames.length < 4000, `${a.id}: ${frames.length} frames`);
    for (const f of frames) {
      assert.ok(Number.isInteger(f.line) && f.line >= 0 && f.line < a.code.length, `${a.id}: bad line ${f.line}`);
      assert.equal(typeof f.note, 'string');
      assert.ok(f.note.length > 0);
      for (const v of Object.values(f.vars)) assert.equal(typeof v, 'string');
    }
  }
});

test('sorting algorithms end sorted, and every swap/compare marker points inside the array', () => {
  const r = rng(11);
  for (const id of ['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort']) {
    const algo = findAlgorithm(id);
    for (let t = 0; t < 60; t++) {
      const n = ri(r, 1, MAX_SORT);
      const input = Array.from({ length: n }, () => ri(r, -50, 50));
      const frames = algo.run(input);
      const last = frames[frames.length - 1];
      assert.deepEqual(last.arr, [...input].sort((x, y) => x - y), `${id} ${JSON.stringify(input)}`);
      assert.equal(Object.keys(last.marks).length, n);
      for (const f of frames) for (const k of Object.keys(f.marks)) assert.ok(Number(k) >= 0 && Number(k) < n, `${id}: marker ${k}`);
    }
  }
});

test('comparison sorts keep the array a permutation of the input on every frame (merge sort excepted while writing)', () => {
  const r = rng(12);
  for (const id of ['bubble-sort', 'selection-sort', 'quick-sort']) {
    const algo = findAlgorithm(id);
    for (let t = 0; t < 30; t++) {
      const input = Array.from({ length: ri(r, 2, 20) }, () => ri(r, 0, 9));
      const want = [...input].sort((x, y) => x - y);
      for (const f of algo.run(input)) assert.deepEqual([...f.arr].sort((x, y) => x - y), want, id);
    }
  }
});

test('linear and binary search find the right index or report absence', () => {
  const r = rng(13);
  for (let t = 0; t < 100; t++) {
    const list = Array.from({ length: ri(r, 1, 20) }, () => ri(r, 0, 30));
    const target = ri(r, 0, 30);
    const lin = findAlgorithm('linear-search').run({ list, target });
    const idx = list.indexOf(target);
    const last = lin[lin.length - 1];
    if (idx >= 0) assert.deepEqual(Object.entries(last.marks), [[String(idx), 'found']]);
    else assert.equal(Object.keys(last.marks).length, 0);
    const bin = findAlgorithm('binary-search').run({ list, target });
    const sorted = [...list].sort((x, y) => x - y);
    const bl = bin[bin.length - 1];
    if (sorted.includes(target)) {
      const [[k, v]] = Object.entries(bl.marks);
      assert.equal(v, 'found');
      assert.equal(sorted[Number(k)], target);
    } else assert.match(bl.note, /not present/);
    assert.ok(bin.length <= 2 * Math.ceil(Math.log2(list.length + 1)) + 3);
  }
});

function refBfs(edges, start) {
  const adj = new Map();
  for (const [u, v] of edges) { if (u === v) continue; for (const [a, b] of [[u, v], [v, u]]) { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); } }
  const seen = new Set([start]); const q = [start]; const out = [];
  while (q.length) { const u = q.shift(); out.push(u); for (const v of [...(adj.get(u) || [])].sort((a, b) => a - b)) if (!seen.has(v)) { seen.add(v); q.push(v); } }
  return out;
}
function refDfs(edges, start) {
  const adj = new Map();
  for (const [u, v] of edges) { if (u === v) continue; for (const [a, b] of [[u, v], [v, u]]) { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b); } }
  const seen = new Set(); const out = [];
  const go = (u) => { seen.add(u); out.push(u); for (const v of [...(adj.get(u) || [])].sort((a, b) => a - b)) if (!seen.has(v)) go(v); };
  go(start);
  return out;
}

test('BFS and DFS visit nodes in the same order as a reference implementation', () => {
  const r = rng(14);
  for (let t = 0; t < 120; t++) {
    const n = ri(r, 2, 12);
    const edges = Array.from({ length: ri(r, 1, 18) }, () => [ri(r, 0, n - 1), ri(r, 0, n - 1)]).filter(([a, b]) => a !== b);
    if (!edges.length) continue;
    const ids = [...new Set(edges.flat())];
    const start = ids[ri(r, 0, ids.length - 1)];
    for (const [id, ref] of [['bfs', refBfs], ['dfs', refDfs]]) {
      const frames = findAlgorithm(id).run({ edges, start });
      assert.deepEqual(frames[frames.length - 1].order, ref(edges, start), `${id} ${JSON.stringify(edges)} from ${start}`);
    }
  }
});

function ref(values) {
  const root = buildBst(values);
  const pre = []; const ino = []; const post = []; const lvl = [];
  const go = (n) => { if (!n) return; pre.push(n.val); go(n.left); ino.push(n.val); go(n.right); post.push(n.val); };
  go(root);
  const q = root ? [root] : [];
  while (q.length) { const n = q.shift(); lvl.push(n.val); if (n.left) q.push(n.left); if (n.right) q.push(n.right); }
  return { pre, ino, post, lvl };
}

test('tree traversals produce the reference orders and BST insertion builds the right tree', () => {
  const r = rng(15);
  for (let t = 0; t < 100; t++) {
    const values = Array.from({ length: ri(r, 1, 15) }, () => ri(r, 1, 40));
    const want = ref(values);
    const outputOf = (id) => { const f = findAlgorithm(id).run(values); return f[f.length - 1].output; };
    assert.deepEqual(outputOf('inorder'), want.ino);
    assert.deepEqual(outputOf('preorder'), want.pre);
    assert.deepEqual(outputOf('postorder'), want.post);
    assert.deepEqual(outputOf('level-order'), want.lvl);
    assert.deepEqual(want.ino, [...new Set(values)].sort((a, b) => a - b));
    const ins = findAlgorithm('bst-insert').run(values);
    assert.deepEqual(layoutTree(ins[ins.length - 1].values).nodes.map((n) => n.val), want.ino);
  }
});

test('tree layout gives every node its own column in inorder order, with depth as the row', () => {
  const { nodes, edges } = layoutTree([8, 3, 10, 1, 6, 14]);
  assert.deepEqual(nodes.map((n) => n.x), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(Object.fromEntries(nodes.map((n) => [n.val, n.y])), { 1: 2, 3: 1, 6: 2, 8: 0, 10: 1, 14: 2 });
  assert.equal(edges.length, 5);
});

test('input parsers accept good input and explain bad input', () => {
  assert.deepEqual(parseNumbers('3, 1  2').input, [3, 1, 2]);
  assert.match(parseNumbers('').error, /at least/);
  assert.match(parseNumbers('1, x').error, /whole numbers/);
  assert.match(parseNumbers(Array(30).fill(1).join(',')).error, /at most/);
  assert.match(parseNumbers('5000').error, /between/);
  assert.deepEqual(parseSearch('1,2,3 | 2').input, { list: [1, 2, 3], target: 2 });
  assert.match(parseSearch('1,2,3').error, /target/);
  assert.deepEqual(parseGraph('0-1, 1-2 | 1').input, { edges: [[0, 1], [1, 2]], start: 1 });
  assert.equal(parseGraph('3-4, 4-5').input.start, 3);
  assert.match(parseGraph('0-1 | 7').error, /not in the graph/);
  assert.match(parseGraph('0--1').error, /not an edge/);
  assert.match(parseGraph('0-0').error, /two different/);
  assert.match(parseGraph(Array.from({ length: 13 }, (_, i) => `${i}-${i + 1}`).join(',')).error, /at most/);
  assert.match(parseTree(Array(20).fill(1).join(',')).error, /at most/);
});

test('random inputs always parse and run', () => {
  const r = rng(16);
  for (const a of ALGORITHMS) for (let t = 0; t < 25; t++) {
    const text = randomInput(a, r);
    const p = a.parse(text);
    assert.ok(!p.error, `${a.id}: "${text}" -> ${p.error}`);
    assert.ok(a.run(p.input).length > 1);
  }
});
