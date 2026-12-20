// Helpers for writing problem sources: seeded randomness (so the generated tests never change between
// builds) and tree builders for level-order arrays.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
export const arr = (r, n, lo, hi) => Array.from({ length: n }, () => int(r, lo, hi));
export const clone = (x) => JSON.parse(JSON.stringify(x));
export function shuffle(r, a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = int(r, 0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
export function str(r, n, alphabet) {
  let s = '';
  for (let i = 0; i < n; i++) s += alphabet[int(r, 0, alphabet.length - 1)];
  return s;
}
/** n distinct integers in [lo, hi]. */
export function distinct(r, n, lo, hi) {
  const set = new Set();
  while (set.size < n) set.add(int(r, lo, hi));
  return [...set];
}

/** Level-order array (null = missing child) -> linked nodes {val,left,right}. */
export function buildTree(level) {
  if (!level.length) return null;
  const root = { val: level[0], left: null, right: null };
  const queue = [root];
  let i = 1;
  while (queue.length && i < level.length) {
    const node = queue.shift();
    if (i < level.length && level[i] !== null) { node.left = { val: level[i], left: null, right: null }; queue.push(node.left); }
    i++;
    if (i < level.length && level[i] !== null) { node.right = { val: level[i], left: null, right: null }; queue.push(node.right); }
    i++;
  }
  return root;
}
/** Random binary tree with n nodes, serialized level-order with trailing nulls trimmed. */
export function randomTree(r, n, lo, hi) {
  if (n === 0) return [];
  const root = { val: int(r, lo, hi), left: null, right: null };
  const open = [root]; // nodes that still have a free child slot
  for (let k = 1; k < n; k++) {
    const idx = int(r, 0, open.length - 1);
    const parent = open[idx];
    const child = { val: int(r, lo, hi), left: null, right: null };
    const sides = [];
    if (!parent.left) sides.push('left');
    if (!parent.right) sides.push('right');
    parent[sides[int(r, 0, sides.length - 1)]] = child;
    if (parent.left && parent.right) open.splice(idx, 1);
    open.push(child);
  }
  const out = [];
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    if (!node) { out.push(null); continue; }
    out.push(node.val);
    queue.push(node.left, node.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/** Linked nodes {val,left,right} -> level-order array (null = missing child, trailing nulls trimmed). */
export function treeToLevel(root) {
  if (!root) return [];
  const out = [];
  const queue = [root];
  for (let qi = 0; qi < queue.length; qi++) {
    const node = queue[qi];
    if (!node) { out.push(null); continue; }
    out.push(node.val);
    queue.push(node.left, node.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
/** Random binary SEARCH tree from the given distinct values inserted in random order. */
export function randomBst(r, values) {
  let root = null;
  const shuffled = shuffle(r, values);
  for (const v of shuffled) {
    const node = { val: v, left: null, right: null };
    if (!root) { root = node; continue; }
    let p = root;
    for (;;) {
      if (v < p.val) { if (!p.left) { p.left = node; break; } p = p.left; } else { if (!p.right) { p.right = node; break; } p = p.right; }
    }
  }
  return root;
}
