// Pure step generators for the visualizer. Every algorithm turns an input into an array of frames, so the page
// can play, pause, step and rewind by just moving an index. A frame is plain data:
//   { line, vars, note, ...view }   line = highlighted pseudocode line, vars = live variables for the dry run.
// Nothing here touches React or the DOM, which keeps it unit-testable.

export const MAX_SORT = 24;
export const MAX_SEARCH = 24;
export const MAX_NODES = 12;
export const MAX_TREE = 15;

const fmt = (v) => (Array.isArray(v) ? `[${v.join(', ')}]` : String(v));
const cleanVars = (vars) => Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, fmt(v)]));

// ---------------------------------------------------------------- sorting

function arrFrame(a, marks, line, vars, note) {
  return { kind: 'array', arr: [...a], marks: { ...marks }, line, vars: cleanVars(vars), note };
}
const allSorted = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 'sorted']));

function bubble(input) {
  const a = [...input];
  const n = a.length;
  const f = [];
  const done = {};
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      f.push(arrFrame(a, { ...done, [j]: 'compare', [j + 1]: 'compare' }, 2, { i, j }, `Compare a[${j}] = ${a[j]} with a[${j + 1}] = ${a[j + 1]}.`));
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        f.push(arrFrame(a, { ...done, [j]: 'swap', [j + 1]: 'swap' }, 3, { i, j }, `${a[j]} < ${a[j + 1]} after the swap: the larger value moves right.`));
      }
    }
    done[n - i - 1] = 'sorted';
    f.push(arrFrame(a, done, 4, { i }, `Position ${n - i - 1} now holds ${a[n - i - 1]}, its final value.`));
    if (!swapped) break;
  }
  f.push(arrFrame(a, allSorted(n), 4, {}, 'Sorted.'));
  return f;
}

function selection(input) {
  const a = [...input];
  const n = a.length;
  const f = [];
  const done = {};
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    f.push(arrFrame(a, { ...done, [i]: 'pivot' }, 1, { i, min }, `Start a pass at ${i}; the smallest so far is a[${min}] = ${a[min]}.`));
    for (let j = i + 1; j < n; j++) {
      f.push(arrFrame(a, { ...done, [min]: 'pivot', [j]: 'compare' }, 3, { i, j, min }, `Is a[${j}] = ${a[j]} smaller than the current minimum ${a[min]}?`));
      if (a[j] < a[min]) {
        min = j;
        f.push(arrFrame(a, { ...done, [min]: 'pivot' }, 4, { i, j, min }, `New minimum: a[${min}] = ${a[min]}.`));
      }
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      f.push(arrFrame(a, { ...done, [i]: 'swap', [min]: 'swap' }, 5, { i, min }, `Swap the minimum into position ${i}.`));
    }
    done[i] = 'sorted';
  }
  f.push(arrFrame(a, allSorted(n), 5, {}, 'Sorted.'));
  return f;
}

function insertion(input) {
  const a = [...input];
  const n = a.length;
  const f = [];
  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;
    const sortedPrefix = Object.fromEntries(Array.from({ length: i }, (_, k) => [k, 'sorted']));
    f.push(arrFrame(a, { ...sortedPrefix, [i]: 'pivot' }, 1, { i, key }, `Take key = ${key}; insert it into the sorted prefix.`));
    while (j >= 0 && a[j] > key) {
      f.push(arrFrame(a, { ...sortedPrefix, [j]: 'compare', [j + 1]: 'pivot' }, 3, { i, j, key }, `a[${j}] = ${a[j]} is greater than ${key}: shift it right.`));
      a[j + 1] = a[j];
      f.push(arrFrame(a, { ...sortedPrefix, [j]: 'swap', [j + 1]: 'swap' }, 4, { i, j, key }, `Shifted ${a[j + 1]} one place to the right.`));
      j--;
    }
    a[j + 1] = key;
    f.push(arrFrame(a, Object.fromEntries(Array.from({ length: i + 1 }, (_, k) => [k, 'sorted'])), 5, { i, j: j + 1, key }, `Place ${key} at index ${j + 1}.`));
  }
  f.push(arrFrame(a, allSorted(n), 5, {}, 'Sorted.'));
  return f;
}

function merge(input) {
  const a = [...input];
  const n = a.length;
  const f = [];
  const range = (lo, hi, extra = {}) => {
    const m = {};
    for (let k = lo; k <= hi; k++) m[k] = 'range';
    return { ...m, ...extra };
  };
  const go = (lo, hi) => {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    f.push(arrFrame(a, range(lo, hi), 1, { lo, mid, hi }, `Split [${lo}..${hi}] at ${mid}.`));
    go(lo, mid);
    go(mid + 1, hi);
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;
    while (i < left.length || j < right.length) {
      if (j >= right.length || (i < left.length && left[i] <= right[j])) a[k] = left[i++];
      else a[k] = right[j++];
      f.push(arrFrame(a, range(lo, hi, { [k]: 'swap' }), 4, { lo, hi, k, left, right }, `Write ${a[k]} to position ${k} (smaller front element of the two halves).`));
      k++;
    }
  };
  go(0, n - 1);
  f.push(arrFrame(a, allSorted(n), 5, {}, 'Sorted.'));
  return f;
}

function quick(input) {
  const a = [...input];
  const n = a.length;
  const f = [];
  const fixed = {};
  const go = (lo, hi) => {
    if (lo > hi) return;
    if (lo === hi) { fixed[lo] = 'sorted'; return; }
    const pivot = a[hi];
    let i = lo;
    f.push(arrFrame(a, { ...fixed, [hi]: 'pivot' }, 1, { lo, hi, pivot }, `Choose the last element ${pivot} as the pivot for [${lo}..${hi}].`));
    for (let j = lo; j < hi; j++) {
      f.push(arrFrame(a, { ...fixed, [hi]: 'pivot', [j]: 'compare', [i]: 'range' }, 3, { i, j, pivot }, `Is a[${j}] = ${a[j]} smaller than the pivot ${pivot}?`));
      if (a[j] < pivot) {
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          f.push(arrFrame(a, { ...fixed, [hi]: 'pivot', [i]: 'swap', [j]: 'swap' }, 4, { i, j, pivot }, `Yes: swap it into the left part (index ${i}).`));
        }
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    fixed[i] = 'sorted';
    f.push(arrFrame(a, { ...fixed }, 5, { i, pivot }, `Put the pivot ${pivot} at index ${i}: it is now in its final place.`));
    go(lo, i - 1);
    go(i + 1, hi);
  };
  go(0, n - 1);
  f.push(arrFrame(a, allSorted(n), 6, {}, 'Sorted.'));
  return f;
}

// -------------------------------------------------------------- searching

function searchFrame(a, marks, line, vars, note) {
  return { kind: 'array', arr: [...a], marks, line, vars: cleanVars(vars), note, search: true };
}

function linear({ list, target }) {
  const f = [];
  for (let i = 0; i < list.length; i++) {
    f.push(searchFrame(list, { [i]: 'compare' }, 1, { i, target }, `Is a[${i}] = ${list[i]} equal to ${target}?`));
    if (list[i] === target) {
      f.push(searchFrame(list, { [i]: 'found' }, 2, { i, target }, `Found ${target} at index ${i}.`));
      return f;
    }
  }
  f.push(searchFrame(list, {}, 3, { target }, `${target} is not in the list: return -1.`));
  return f;
}

function binary({ list, target }) {
  const a = [...list].sort((x, y) => x - y);
  const f = [];
  let lo = 0;
  let hi = a.length - 1;
  const span = (l, h, extra = {}) => {
    const m = {};
    for (let k = l; k <= h; k++) m[k] = 'range';
    return { ...m, ...extra };
  };
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    f.push(searchFrame(a, span(lo, hi, { [mid]: 'compare' }), 2, { lo, hi, mid, target }, `Look at the middle: a[${mid}] = ${a[mid]}.`));
    if (a[mid] === target) {
      f.push(searchFrame(a, { [mid]: 'found' }, 3, { lo, hi, mid, target }, `Found ${target} at index ${mid}.`));
      return f;
    }
    if (a[mid] < target) {
      f.push(searchFrame(a, span(mid + 1, hi), 4, { lo, hi, mid, target }, `${a[mid]} < ${target}: discard the left half, lo = ${mid + 1}.`));
      lo = mid + 1;
    } else {
      f.push(searchFrame(a, span(lo, mid - 1), 5, { lo, hi, mid, target }, `${a[mid]} > ${target}: discard the right half, hi = ${mid - 1}.`));
      hi = mid - 1;
    }
  }
  f.push(searchFrame(a, {}, 6, { lo, hi, target }, `The range is empty: ${target} is not present.`));
  return f;
}

// ----------------------------------------------------------------- graphs

export function layoutGraph(nodes) {
  const n = nodes.length;
  return nodes.map((id, k) => ({
    id,
    x: 150 + 120 * Math.cos((2 * Math.PI * k) / n - Math.PI / 2),
    y: 150 + 120 * Math.sin((2 * Math.PI * k) / n - Math.PI / 2),
  }));
}

function graphBase({ edges }) {
  const ids = [...new Set(edges.flat())].sort((x, y) => x - y);
  const adj = new Map(ids.map((id) => [id, []]));
  for (const [u, v] of edges) {
    if (u === v) continue;
    if (!adj.get(u).includes(v)) adj.get(u).push(v);
    if (!adj.get(v).includes(u)) adj.get(v).push(u);
  }
  for (const list of adj.values()) list.sort((x, y) => x - y);
  return { ids, adj, nodes: layoutGraph(ids), edges: edges.filter(([u, v]) => u !== v) };
}

const graphFrame = (base, st, line, vars, note) => ({
  kind: 'graph', nodes: base.nodes, edges: base.edges,
  current: st.current ?? null, visited: [...st.visited], frontier: [...st.frontier], order: [...st.order],
  frontierLabel: st.label, line, vars: cleanVars(vars), note,
});

function bfs(input) {
  const base = graphBase(input);
  const f = [];
  const { start } = input;
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  const st = (current) => ({ current, visited: [...visited], frontier: queue, order, label: 'Queue' });
  f.push(graphFrame(base, st(null), 1, { queue }, `Start at ${start}: mark it visited and enqueue it.`));
  while (queue.length) {
    const u = queue.shift();
    order.push(u);
    f.push(graphFrame(base, st(u), 4, { u, queue }, `Dequeue ${u} and visit it.`));
    for (const v of base.adj.get(u)) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        f.push(graphFrame(base, st(u), 7, { u, v, queue }, `Neighbour ${v} is new: mark it visited and enqueue it.`));
      }
    }
  }
  f.push(graphFrame(base, st(null), 8, { order }, `Done. BFS order: ${order.join(', ')}.`));
  return f;
}

function dfs(input) {
  const base = graphBase(input);
  const f = [];
  const { start } = input;
  const visited = new Set();
  const stack = [];
  const order = [];
  const st = (current) => ({ current, visited: [...visited], frontier: stack, order, label: 'Call stack' });
  const go = (u) => {
    visited.add(u);
    order.push(u);
    stack.push(u);
    f.push(graphFrame(base, st(u), 2, { u, stack }, `Enter ${u}: mark it visited.`));
    for (const v of base.adj.get(u)) {
      if (!visited.has(v)) {
        f.push(graphFrame(base, st(u), 4, { u, v, stack }, `Neighbour ${v} is unvisited: go deeper.`));
        go(v);
      }
    }
    stack.pop();
    f.push(graphFrame(base, st(stack[stack.length - 1] ?? null), 5, { u, stack }, `All neighbours of ${u} are done: backtrack.`));
  };
  go(start);
  f.push(graphFrame(base, st(null), 6, { order }, `Done. DFS order: ${order.join(', ')}.`));
  return f;
}

// ------------------------------------------------------------------ trees

export function buildBst(values) {
  let root = null;
  for (const v of values) {
    const node = { val: v, left: null, right: null };
    if (!root) { root = node; continue; }
    let p = root;
    for (;;) {
      if (v === p.val) break;
      const side = v < p.val ? 'left' : 'right';
      if (!p[side]) { p[side] = node; break; }
      p = p[side];
    }
  }
  return root;
}

export function layoutTree(values) {
  const root = buildBst(values);
  const nodes = [];
  const edges = [];
  let col = 0;
  const go = (n, depth, parent) => {
    if (!n) return;
    go(n.left, depth + 1, n);
    const item = { val: n.val, x: col++, y: depth };
    nodes.push(item);
    if (parent) edges.push([parent.val, n.val]);
    go(n.right, depth + 1, n);
  };
  go(root, 0, null);
  return { nodes, edges, root };
}

const treeFrame = (values, st, line, vars, note) => ({
  kind: 'tree', values: [...values], active: st.active ?? null, path: [...(st.path || [])], visited: [...(st.visited || [])],
  output: [...(st.output || [])], line, vars: cleanVars(vars), note,
});

function bstInsert(values) {
  const f = [];
  const inserted = [];
  for (const v of values) {
    const root = buildBst(inserted);
    if (!root) {
      inserted.push(v);
      f.push(treeFrame(inserted, { active: v }, 1, { value: v }, `The tree is empty: ${v} becomes the root.`));
      continue;
    }
    let p = root;
    const path = [];
    for (;;) {
      path.push(p.val);
      f.push(treeFrame(inserted, { path, active: p.val }, 3, { value: v, node: p.val }, v === p.val ? `${v} already exists: BSTs keep unique values here.` : `Compare ${v} with ${p.val}: go ${v < p.val ? 'left' : 'right'}.`));
      if (v === p.val) break;
      const next = v < p.val ? p.left : p.right;
      if (!next) {
        inserted.push(v);
        f.push(treeFrame(inserted, { path, active: v }, 5, { value: v, parent: p.val }, `Empty spot found: insert ${v} as the ${v < p.val ? 'left' : 'right'} child of ${p.val}.`));
        break;
      }
      p = next;
    }
  }
  f.push(treeFrame(inserted, {}, 6, {}, 'All values inserted.'));
  return f;
}

function traversal(kind) {
  return (values) => {
    const root = buildBst(values);
    const f = [];
    const visited = [];
    const output = [];
    const lines = { inorder: [2, 3, 4], preorder: [2, 3, 4], postorder: [2, 3, 4] };
    const go = (n) => {
      if (!n) return;
      f.push(treeFrame(values, { active: n.val, visited, output }, 1, { node: n.val }, `Arrive at ${n.val}.`));
      if (kind === 'preorder') { visited.push(n.val); output.push(n.val); f.push(treeFrame(values, { active: n.val, visited, output }, lines[kind][0], { node: n.val }, `Visit ${n.val} first (preorder).`)); }
      go(n.left);
      if (kind === 'inorder') { visited.push(n.val); output.push(n.val); f.push(treeFrame(values, { active: n.val, visited, output }, lines[kind][1], { node: n.val }, `Left subtree done: visit ${n.val} (inorder).`)); }
      go(n.right);
      if (kind === 'postorder') { visited.push(n.val); output.push(n.val); f.push(treeFrame(values, { active: n.val, visited, output }, lines[kind][2], { node: n.val }, `Both subtrees done: visit ${n.val} (postorder).`)); }
    };
    go(root);
    f.push(treeFrame(values, { visited, output }, 5, { result: output }, `Done: ${output.join(', ')}.`));
    return f;
  };
}

function levelorder(values) {
  const root = buildBst(values);
  const f = [];
  const visited = [];
  const output = [];
  const queue = root ? [root] : [];
  while (queue.length) {
    const n = queue.shift();
    visited.push(n.val);
    output.push(n.val);
    f.push(treeFrame(values, { active: n.val, visited, output }, 2, { node: n.val, queue: queue.map((q) => q.val) }, `Dequeue and visit ${n.val}.`));
    if (n.left) queue.push(n.left);
    if (n.right) queue.push(n.right);
    f.push(treeFrame(values, { active: n.val, visited, output }, 3, { node: n.val, queue: queue.map((q) => q.val) }, `Enqueue the children of ${n.val}.`));
  }
  f.push(treeFrame(values, { visited, output }, 4, { result: output }, `Done: ${output.join(', ')}.`));
  return f;
}

// ---------------------------------------------------------------- parsing

const ok = (input) => ({ input });
const fail = (error) => ({ error });

export function parseNumbers(text, { min = 1, max = 24, lo = -999, hi = 999 } = {}) {
  const parts = String(text).split(/[\s,]+/).filter(Boolean);
  if (parts.length < min) return fail(`Enter at least ${min} number${min > 1 ? 's' : ''}.`);
  if (parts.length > max) return fail(`Use at most ${max} numbers.`);
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isInteger(n))) return fail('Use whole numbers separated by commas or spaces.');
  if (nums.some((n) => n < lo || n > hi)) return fail(`Keep numbers between ${lo} and ${hi}.`);
  return ok(nums);
}

export function parseSearch(text) {
  const [listText, targetText] = String(text).split('|');
  const list = parseNumbers(listText, { max: MAX_SEARCH });
  if (list.error) return list;
  if (targetText === undefined || targetText.trim() === '') return fail('Add a target after a | sign, for example: 3, 8, 12 | 8');
  const target = Number(targetText.trim());
  if (!Number.isInteger(target)) return fail('The target must be a whole number.');
  return ok({ list: list.input, target });
}

export function parseGraph(text) {
  const [edgeText, startText] = String(text).split('|');
  const tokens = String(edgeText).split(/[\s,;]+/).filter(Boolean);
  if (!tokens.length) return fail('Enter edges like 0-1, 0-2, 1-3.');
  const edges = [];
  for (const t of tokens) {
    const m = /^(\d{1,2})\s*-\s*(\d{1,2})$/.exec(t);
    if (!m) return fail(`"${t}" is not an edge. Use the form 0-1.`);
    edges.push([Number(m[1]), Number(m[2])]);
  }
  const ids = new Set(edges.flat());
  if (ids.size > MAX_NODES) return fail(`Use at most ${MAX_NODES} nodes.`);
  if (ids.size < 2) return fail('Use at least two different nodes.');
  const start = startText === undefined || startText.trim() === '' ? Math.min(...ids) : Number(startText.trim());
  if (!ids.has(start)) return fail(`The start node ${startText ? startText.trim() : ''} is not in the graph.`);
  return ok({ edges, start });
}

export function parseTree(text) {
  const r = parseNumbers(text, { max: MAX_TREE });
  return r.error ? r : ok(r.input);
}

// --------------------------------------------------------------- registry

const sortInput = '5, 2, 9, 1, 7, 3, 8';
const searchInput = '3, 8, 12, 17, 21, 25, 30 | 21';
const graphInput = '0-1, 0-2, 1-3, 2-3, 3-4, 4-5, 2-6 | 0';
const treeInput = '8, 3, 10, 1, 6, 14, 4, 7, 13';
const sortHelp = 'Numbers separated by commas or spaces (up to 24).';
const searchHelp = 'List | target, for example 3, 8, 12 | 8. Binary search sorts the list first.';
const graphHelp = 'Edges like 0-1, then | and the start node. Undirected, up to 12 nodes.';
const treeHelp = 'Values inserted into a BST in the order given (up to 15, duplicates are ignored).';

export const ALGORITHMS = [
  {
    id: 'bubble-sort', category: 'Sorting', name: 'Bubble sort', complexity: 'O(n²) time, O(1) space', run: bubble, parse: (t) => parseNumbers(t, { max: MAX_SORT }), defaultInput: sortInput, help: sortHelp,
    code: ['for i in 0 .. n-2:', '  for j in 0 .. n-i-2:', '    if a[j] > a[j+1]:  # compare', '      swap(a[j], a[j+1])', '  a[n-i-1] is now final'],
  },
  {
    id: 'selection-sort', category: 'Sorting', name: 'Selection sort', complexity: 'O(n²) time, O(1) space', run: selection, parse: (t) => parseNumbers(t, { max: MAX_SORT }), defaultInput: sortInput, help: sortHelp,
    code: ['for i in 0 .. n-2:', '  min = i', '  for j in i+1 .. n-1:', '    if a[j] < a[min]:', '      min = j', '  swap(a[i], a[min])'],
  },
  {
    id: 'insertion-sort', category: 'Sorting', name: 'Insertion sort', complexity: 'O(n²) time, O(1) space', run: insertion, parse: (t) => parseNumbers(t, { max: MAX_SORT }), defaultInput: sortInput, help: sortHelp,
    code: ['for i in 1 .. n-1:', '  key = a[i]; j = i-1', '  while j >= 0 and a[j] > key:', '    a[j+1] = a[j]   # shift right', '    j = j - 1', '  a[j+1] = key'],
  },
  {
    id: 'merge-sort', category: 'Sorting', name: 'Merge sort', complexity: 'O(n log n) time, O(n) space', run: merge, parse: (t) => parseNumbers(t, { max: MAX_SORT }), defaultInput: sortInput, help: sortHelp,
    code: ['mergeSort(lo, hi):', '  mid = (lo + hi) / 2   # split', '  mergeSort(lo, mid); mergeSort(mid+1, hi)', '  merge the two sorted halves:', '    write the smaller front element to a[k]', '  done'],
  },
  {
    id: 'quick-sort', category: 'Sorting', name: 'Quick sort', complexity: 'O(n log n) average, O(n²) worst', run: quick, parse: (t) => parseNumbers(t, { max: MAX_SORT }), defaultInput: sortInput, help: sortHelp,
    code: ['quickSort(lo, hi):', '  pivot = a[hi]; i = lo', '  for j in lo .. hi-1:', '    if a[j] < pivot:', '      swap(a[i], a[j]); i = i + 1', '  swap(a[i], a[hi])   # pivot is final', '  quickSort both sides'],
  },
  {
    id: 'linear-search', category: 'Searching', name: 'Linear search', complexity: 'O(n) time, O(1) space', run: linear, parse: parseSearch, defaultInput: searchInput, help: searchHelp,
    code: ['for i in 0 .. n-1:', '  if a[i] == target:', '    return i', 'return -1'],
  },
  {
    id: 'binary-search', category: 'Searching', name: 'Binary search', complexity: 'O(log n) time, O(1) space', run: binary, parse: parseSearch, defaultInput: searchInput, help: searchHelp,
    code: ['lo = 0; hi = n-1', 'while lo <= hi:', '  mid = (lo + hi) / 2', '  if a[mid] == target: return mid', '  if a[mid] < target: lo = mid + 1', '  else: hi = mid - 1', 'return -1'],
  },
  {
    id: 'bfs', category: 'Graphs', name: 'Breadth-first search', complexity: 'O(V + E) time, O(V) space', run: bfs, parse: parseGraph, defaultInput: graphInput, help: graphHelp,
    code: ['queue = [start]', 'visited = {start}', 'while queue not empty:', '  # take from the front', '  u = queue.popFront(); visit(u)', '  for v in neighbours(u):', '    if v not in visited:', '      visited.add(v); queue.push(v)', 'return visit order'],
  },
  {
    id: 'dfs', category: 'Graphs', name: 'Depth-first search', complexity: 'O(V + E) time, O(V) space', run: dfs, parse: parseGraph, defaultInput: graphInput, help: graphHelp,
    code: ['dfs(u):', '  visited.add(u); visit(u)', '  for v in neighbours(u):', '    if v not in visited:', '      dfs(v)', '  return  # backtrack', 'return visit order'],
  },
  {
    id: 'bst-insert', category: 'Trees', name: 'BST insertion', complexity: 'O(h) per insert', run: bstInsert, parse: parseTree, defaultInput: treeInput, help: treeHelp,
    code: ['insert(value):', '  if tree is empty: value becomes the root', '  node = root', '  compare value with node: go left if smaller, right if larger', '  repeat until the child is empty', '  attach value as that child', 'done'],
  },
  {
    id: 'inorder', category: 'Trees', name: 'Inorder traversal', complexity: 'O(n) time, O(h) space', run: traversal('inorder'), parse: parseTree, defaultInput: treeInput, help: treeHelp,
    code: ['inorder(node):', '  if node is null: return', '  inorder(node.left)', '  visit(node)', '  inorder(node.right)', 'result is sorted for a BST'],
  },
  {
    id: 'preorder', category: 'Trees', name: 'Preorder traversal', complexity: 'O(n) time, O(h) space', run: traversal('preorder'), parse: parseTree, defaultInput: treeInput, help: treeHelp,
    code: ['preorder(node):', '  if node is null: return', '  visit(node)', '  preorder(node.left)', '  preorder(node.right)', 'root comes first'],
  },
  {
    id: 'postorder', category: 'Trees', name: 'Postorder traversal', complexity: 'O(n) time, O(h) space', run: traversal('postorder'), parse: parseTree, defaultInput: treeInput, help: treeHelp,
    code: ['postorder(node):', '  if node is null: return', '  postorder(node.left)', '  postorder(node.right)', '  visit(node)', 'root comes last'],
  },
  {
    id: 'level-order', category: 'Trees', name: 'Level-order traversal', complexity: 'O(n) time, O(w) space', run: levelorder, parse: parseTree, defaultInput: treeInput, help: treeHelp,
    code: ['queue = [root]', 'while queue not empty:', '  node = queue.popFront(); visit(node)', '  push node.left and node.right if present', 'return visit order'],
  },
];

export const CATEGORIES = ['Sorting', 'Searching', 'Graphs', 'Trees'];
export const findAlgorithm = (id) => ALGORITHMS.find((a) => a.id === id);

export function randomInput(algo, rand = Math.random) {
  const r = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  if (algo.category === 'Sorting') return Array.from({ length: r(6, 10) }, () => r(1, 99)).join(', ');
  if (algo.category === 'Searching') {
    const list = [...new Set(Array.from({ length: r(7, 12) }, () => r(1, 99)))].sort((x, y) => x - y);
    return `${list.join(', ')} | ${list[r(0, list.length - 1)]}`;
  }
  if (algo.category === 'Graphs') {
    const n = r(6, 9);
    const edges = [];
    for (let v = 1; v < n; v++) edges.push(`${r(0, v - 1)}-${v}`);
    for (let k = 0; k < 3; k++) { const a = r(0, n - 1); const b = r(0, n - 1); if (a !== b) edges.push(`${Math.min(a, b)}-${Math.max(a, b)}`); }
    return `${[...new Set(edges)].join(', ')} | 0`;
  }
  return [...new Set(Array.from({ length: r(7, 11) }, () => r(1, 60)))].join(', ');
}
