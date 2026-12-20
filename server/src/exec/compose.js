// Builds the program that runs in the provider's sandbox: [prelude] + [user code] + [driver + generated glue].
// This is plain string assembly. Nothing here ever executes user code on the API server.
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { TYPES } from '../problems/types.js';

const dir = new URL('./drivers/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const DRIVERS = { python: read('python.py'), javascript: read('javascript.js'), cpp: read('cpp.cpp') };

const IDENT = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const CPP_TYPE = {
  int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'string', char: 'char',
  'int[]': 'vector<int>', 'long[]': 'vector<long long>', 'double[]': 'vector<double>', 'bool[]': 'vector<bool>',
  'string[]': 'vector<string>', 'int[][]': 'vector<vector<int>>', 'char[][]': 'vector<vector<char>>',
  'string[][]': 'vector<vector<string>>', ListNode: 'ListNode*', TreeNode: 'TreeNode*',
};

// The prelude for Python and JavaScript is a single line, so the user's code starts on line 2 and error line
// numbers can be shifted back by exactly one. C++ uses #line instead.
const PRELUDE = {
  python:
    'from typing import *; exec("class ListNode:\\n def __init__(self, val=0, next=None):\\n  self.val = val\\n  self.next = next\\n' +
    'class TreeNode:\\n def __init__(self, val=0, left=None, right=None):\\n  self.val = val\\n  self.left = left\\n  self.right = right\\n")',
  javascript:
    'function ListNode(val, next) { this.val = (val===undefined ? 0 : val); this.next = (next===undefined ? null : next); } ' +
    'function TreeNode(val, left, right) { this.val = (val===undefined ? 0 : val); this.left = (left===undefined ? null : left); this.right = (right===undefined ? null : right); }',
  cpp: `#include <bits/stdc++.h>
using namespace std;
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};
struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
};
#line 1 "solution.cpp"`,
};
export const PRELUDE_LINES = { python: 1, javascript: 1, cpp: 0 };

export function checkSignature(sig) {
  if (!sig || !IDENT.test(sig.name || '')) throw new Error('bad signature name');
  for (const p of sig.params || []) {
    if (!IDENT.test(p.name || '') || !TYPES.includes(p.type)) throw new Error('bad signature parameter');
  }
  if (!TYPES.includes(sig.returns)) throw new Error('bad signature return type');
}

export const newMarker = () => `AF${crypto.randomBytes(12).toString('hex')}`;

export function composeProgram({ language, userCode, signature }) {
  checkSignature(signature);
  const code = String(userCode).replace(/\r\n/g, '\n');
  const cfg = { name: signature.name, params: signature.params.map((p) => p.type), returns: signature.returns };

  if (language === 'python') {
    return `${PRELUDE.python}\n${code}\n\n__AF_CFG = ${JSON.stringify(JSON.stringify(cfg))}\n${DRIVERS.python}`;
  }
  if (language === 'javascript') {
    const driver = DRIVERS.javascript.replace('__AF_FN', signature.name);
    return `${PRELUDE.javascript}\n${code}\n\nconst __AF_CFG = ${JSON.stringify(cfg)};\n${driver}`;
  }
  if (language === 'cpp') {
    const args = signature.params.map((p, i) => `  ${CPP_TYPE[p.type]} a${i} = af::C<${CPP_TYPE[p.type]}>::from(args[${i}]);`).join('\n');
    const call = signature.params.map((_, i) => `a${i}`).join(', ');
    const glue = `static string af_call(const vector<af::JV>& args) {
  if (args.size() != ${signature.params.length}) throw runtime_error("wrong number of arguments");
${args}
  Solution sol;
  auto r = sol.${signature.name}(${call});
  string out;
  af::C<decltype(r)>::to(out, r);
  return out;
}`;
    const driver = DRIVERS.cpp.replace('// __AF_GLUE__', glue);
    return `${PRELUDE.cpp}\n${code}\n\n#line 1 "driver.cpp"\n${driver}`;
  }
  throw new Error(`unsupported language ${language}`);
}

// stdin: the marker on the first line, then one JSON array of arguments per test. Expected values are never included.
export function buildStdin(marker, argsList) {
  return `${marker}\n${argsList.map((a) => JSON.stringify(a)).join('\n')}\n`;
}

// Compiler and interpreter messages show paths and line numbers of the composed file. Make them match the editor.
export function cleanErrorText(text, language, { userLines = Infinity, limit = 2000 } = {}) {
  const shift = PRELUDE_LINES[language] || 0;
  let t = String(text || '')
    .replace(/(?:\/[\w.\-+@]+)+\/(?=[\w.\-]+:\d+)/g, '') // directory prefixes before file:line
    .replace(/File "(?:[^"]*\/)?([^"/]+)"/g, 'File "$1"');
  if (shift) {
    t = t.replace(/\bline (\d+)\b/g, (m, n) => (+n > shift && +n - shift <= userLines ? `line ${+n - shift}` : m));
    t = t.replace(/\b([\w.\-]+\.(?:js|mjs|py)):(\d+)\b/g, (m, f, n) => (+n > shift && +n - shift <= userLines ? `${f}:${+n - shift}` : m));
  }
  return t.length > limit ? `${t.slice(0, limit)}…` : t;
}
