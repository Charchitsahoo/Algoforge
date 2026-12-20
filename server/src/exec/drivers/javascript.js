// ---- AlgoForge driver: appended after the user's solution. Runs every test in one process. ----
;(function __afMain() {
  const __fs = require('fs');
  const cfg = __AF_CFG;
  const lines = __fs.readFileSync(0, 'utf8').split('\n');
  const marker = lines[0].trim();
  const emit = (tag, payload) => process.stdout.write('\n' + marker + tag + (payload || '') + '\n');
  const bad = (msg) => { const e = new Error(msg); e.name = 'OutputError'; return e; };

  function buildList(vals) {
    let head = null;
    for (let i = vals.length - 1; i >= 0; i--) head = new ListNode(vals[i], head);
    return head;
  }
  function listToArray(node) {
    const out = [];
    while (node !== null && node !== undefined) {
      out.push(node.val);
      node = node.next;
      if (out.length > 1000000) throw bad('the returned linked list is too long, or it has a cycle');
    }
    return out;
  }
  function buildTree(vals) {
    if (!vals.length) return null;
    const root = new TreeNode(vals[0]);
    const queue = [root];
    let qi = 0;
    let i = 1;
    while (qi < queue.length && i < vals.length) {
      const node = queue[qi++];
      if (i < vals.length && vals[i] !== null) { node.left = new TreeNode(vals[i]); queue.push(node.left); }
      i++;
      if (i < vals.length && vals[i] !== null) { node.right = new TreeNode(vals[i]); queue.push(node.right); }
      i++;
    }
    return root;
  }
  function treeToArray(root) {
    if (root === null || root === undefined) return [];
    const out = [];
    const queue = [root];
    let qi = 0;
    while (qi < queue.length) {
      const node = queue[qi++];
      if (node === null || node === undefined) { out.push(null); continue; }
      out.push(node.val);
      queue.push(node.left);
      queue.push(node.right);
      if (out.length > 1000000) throw bad('the returned tree is too large, or it has a cycle');
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
  }

  function conv(t, v) {
    if (t === 'ListNode') return buildList(v);
    if (t === 'TreeNode') return buildTree(v);
    if (t.endsWith('[]')) { const b = t.slice(0, -2); return v.map((x) => conv(b, x)); }
    return v;
  }
  function out(t, v) {
    if (t === 'ListNode') return listToArray(v);
    if (t === 'TreeNode') return treeToArray(v);
    if (v === undefined || v === null) throw bad('the function returned ' + (v === null ? 'null' : 'undefined'));
    if (t.endsWith('[]')) {
      if (!Array.isArray(v)) throw bad('expected an array but got ' + typeof v);
      const b = t.slice(0, -2);
      return v.map((x) => out(b, x));
    }
    if (t === 'int' || t === 'long') {
      if (typeof v !== 'number' || !Number.isInteger(v)) throw bad('expected an integer but got ' + JSON.stringify(v));
      return v;
    }
    if (t === 'double') {
      if (typeof v !== 'number' || !Number.isFinite(v)) throw bad('expected a finite number but got ' + String(v));
      return v;
    }
    if (t === 'bool') {
      if (typeof v !== 'boolean') throw bad('expected a boolean but got ' + typeof v);
      return v;
    }
    if (t === 'string' || t === 'char') {
      if (typeof v !== 'string') throw bad('expected a string but got ' + typeof v);
      return v;
    }
    throw bad('unsupported return type ' + t);
  }

  emit('B');
  let fn = null;
  let setupError = null;
  try {
    fn = __AF_FN;
    if (typeof fn !== 'function') throw new Error(cfg.name + ' is not defined as a function');
  } catch (e) { setupError = e; }

  let idx = 0;
  for (let k = 1; k < lines.length; k++) {
    if (!lines[k].trim()) continue;
    try {
      if (setupError) throw setupError;
      const raw = JSON.parse(lines[k]);
      const args = cfg.params.map((t, j) => conv(t, raw[j]));
      const res = fn.apply(null, args);
      emit('R', JSON.stringify({ i: idx, ok: true, v: out(cfg.returns, res) }));
    } catch (e) {
      const msg = ((e && e.name) || 'Error') + ': ' + ((e && e.message) || String(e));
      emit('R', JSON.stringify({ i: idx, ok: false, e: msg.slice(0, 300) }));
    }
    idx++;
  }
  emit('E');
})();
