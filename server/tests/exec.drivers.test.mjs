// Runs the real drivers with real g++, python3 and node, through compose + judge, exactly as the API will.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { composeProgram, buildStdin, newMarker } from '../src/exec/compose.js';
import { judge } from '../src/exec/verdict.js';
import { createLocalProvider, needs } from './helpers/localProvider.js';

const provider = createLocalProvider();
const LANGS = ['cpp', 'python', 'javascript'];

async function run({ language, code, signature, tests, compare = 'exact', timeLimitSec = 10 }) {
  const marker = newMarker();
  const source = composeProgram({ language, userCode: code, signature });
  const raw = await provider.execute({ language, source, stdin: buildStdin(marker, tests.map((t) => t.args)), timeLimitSec });
  return judge({ raw, marker, tests, compare, language, timeLimitSec, userLines: code.split('\n').length });
}

// ---- Echo solutions: one function per wire type that returns its argument unchanged. A round trip through
// the driver's reader and writer proves the converters for every type in the system.
const CASES = [
  ['int', [-2147483648, 0, 2147483647]],
  ['long', [0, -9007199254740991, 9007199254740991]],
  ['double', [0, 1.5, -2.25, 1e-7, 123456789.125]],
  ['bool', [true, false]],
  ['string', ['', 'hello', 'quote " and \\ slash', 'tab\tnewline\nüñíçødé ✓ 😀']],
  ['char', ['a', 'Z', '7']],
  ['int[]', [[], [1], [3, -1, 2]]],
  ['long[]', [[], [9007199254740991, -5]]],
  ['double[]', [[], [0.5, -1.25]]],
  ['bool[]', [[], [true, false, true]]],
  ['string[]', [[], ['a', ''], ['x y', 'z']]],
  ['int[][]', [[], [[]], [[1, 2], [3], []]]],
  ['char[][]', [[], [['a', 'b'], ['c', 'd']]]],
  ['string[][]', [[], [['ab', 'c'], []]]],
  ['ListNode', [[], [1], [5, 4, 3, 2, 1]]],
  ['TreeNode', [[], [1], [1, null, 2, 3], [3, 9, 20, null, null, 15, 7], [1, 2, 3, 4, null, null, 5]]],
];
const CPP_T = { int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'string', char: 'char', 'int[]': 'vector<int>', 'long[]': 'vector<long long>', 'double[]': 'vector<double>', 'bool[]': 'vector<bool>', 'string[]': 'vector<string>', 'int[][]': 'vector<vector<int>>', 'char[][]': 'vector<vector<char>>', 'string[][]': 'vector<vector<string>>', ListNode: 'ListNode*', TreeNode: 'TreeNode*' };

for (const [type, values] of CASES) {
  for (const language of LANGS) {
    test(`echo ${type} round-trips in ${language}`, { skip: needs(language) }, async () => {
      const signature = { name: 'echo', params: [{ name: 'x', type }], returns: type };
      const code = {
        cpp: `class Solution { public: ${CPP_T[type]} echo(${CPP_T[type]}${type.endsWith('[]') ? '&' : ''} x) { return x; } };`,
        python: 'class Solution:\n    def echo(self, x):\n        return x\n',
        javascript: 'var echo = function(x) { return x; };\n',
      }[language];
      const res = await run({ language, code, signature, tests: values.map((v) => ({ hidden: false, args: [v], expected: v })), compare: type === 'double' ? 'float' : 'exact' });
      assert.equal(res.verdict, 'accepted', JSON.stringify({ msg: res.message, stderr: res.stderr, results: res.results }));
      assert.equal(res.passed, values.length);
    });
  }
}

// ---- Real problems: hand-written solutions in all three languages for a spread of types.
const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
const tests = new Map(data.tests.map((t) => [t.slug, t]));
const problems = new Map(data.problems.map((p) => [p.slug, p]));
const fixture = (slug, ext) => readFileSync(new URL(`./fixtures/solutions/${slug}.${ext}`, import.meta.url), 'utf8');
const EXT = { cpp: 'cpp', python: 'py', javascript: 'js' };
const SLUGS = ['pair-with-target-sum', 'valid-brackets', 'reverse-linked-list', 'merge-two-sorted-lists', 'max-depth-binary-tree', 'level-order-values', 'count-islands', 'all-subsets', 'climbing-ways', 'daily-warmer-days'];

for (const slug of SLUGS) {
  for (const language of LANGS) {
    test(`reference solution for ${slug} is accepted in ${language} on every hidden test`, { skip: needs(language) }, async () => {
      const p = problems.get(slug);
      const t = tests.get(slug);
      const all = [...p.examples.map((e) => ({ hidden: false, args: e.args, expected: e.expected })), ...t.tests.map((x) => ({ hidden: true, args: x.args, expected: x.expected }))];
      const res = await run({ language, code: fixture(slug, EXT[language]), signature: p.signature, tests: all, compare: t.compare });
      assert.equal(res.verdict, 'accepted', JSON.stringify({ msg: res.message, bad: res.results.filter((r) => r.status !== 'passed').slice(0, 3) }));
      assert.equal(res.passed, all.length);
    });
  }
}
