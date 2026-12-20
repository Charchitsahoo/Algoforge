// Failure paths, run for real: wrong answers, compile errors, crashes, infinite loops, noisy or hostile output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeProgram, buildStdin, newMarker } from '../src/exec/compose.js';
import { judge } from '../src/exec/verdict.js';
import { createLocalProvider, needs } from './helpers/localProvider.js';

const provider = createLocalProvider();
const SIG = { name: 'pairWithTargetSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returns: 'int[]' };
const TESTS = [
  { hidden: false, args: [[2, 7, 11, 15], 9], expected: [0, 1] },
  { hidden: true, args: [[3, 2, 4], 6], expected: [1, 2] },
  { hidden: true, args: [[3, 3], 6], expected: [0, 1] },
];
const SOLVE = {
  cpp: (extra = '', body = 'unordered_map<int,int> m; for (int j=0;j<(int)nums.size();j++){ if(m.count(target-nums[j])) return {m[target-nums[j]], j}; m[nums[j]]=j;} return {};') =>
    `${extra}\nclass Solution { public: vector<int> pairWithTargetSum(vector<int>& nums, int target) { ${body} } };`,
  python: (extra = '', body = 'seen = {}\n        for j, x in enumerate(nums):\n            if target - x in seen: return [seen[target - x], j]\n            seen[x] = j\n        return []') =>
    `${extra}\nclass Solution:\n    def pairWithTargetSum(self, nums, target):\n        ${body}\n`,
  javascript: (extra = '', body = 'const m = new Map(); for (let j=0;j<nums.length;j++){ if(m.has(target-nums[j])) return [m.get(target-nums[j]), j]; m.set(nums[j], j);} return [];') =>
    `${extra}\nvar pairWithTargetSum = function(nums, target) { ${body} };`,
};
const BODIES = {
  wrong: { cpp: 'return {0, 0};', python: 'return [0, 0]', javascript: 'return [0, 0];' },
  crashOnSecond: {
    cpp: 'if (target == 6 && nums[0] == 3 && nums[1] == 2) { int* p = nullptr; return {*p}; } unordered_map<int,int> m; for (int j=0;j<(int)nums.size();j++){ if(m.count(target-nums[j])) return {m[target-nums[j]], j}; m[nums[j]]=j;} return {};',
    python: 'if nums == [3, 2, 4]: raise ValueError("boom")\n        return [0, 1]',
    javascript: 'if (nums.length === 3) throw new RangeError("boom"); return [0, 1];',
  },
  loop: { cpp: 'if (nums.size() == 3) { volatile int x = 0; while (true) { x = x + 1; } } return {0,1};', python: 'if len(nums) == 3:\n            while True:\n                pass\n        return [0, 1]', javascript: 'if (nums.length === 3) { for (;;) {} } return [0, 1];' },
  none: { cpp: 'return {};', python: 'pass', javascript: '' },
  stringReturn: { cpp: 'return {};', python: 'return "0,1"', javascript: 'return "0,1";' },
};

async function run(language, code, { tests = TESTS, timeLimitSec = 10 } = {}) {
  const marker = newMarker();
  const source = composeProgram({ language, userCode: code, signature: SIG });
  const raw = await provider.execute({ language, source, stdin: buildStdin(marker, tests.map((t) => t.args)), timeLimitSec });
  return judge({ raw, marker, tests, compare: 'exact', language, timeLimitSec, userLines: code.split('\n').length });
}

for (const lang of ['cpp', 'python', 'javascript']) {
  test(`${lang}: correct code is accepted`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]());
    assert.equal(r.verdict, 'accepted', JSON.stringify(r));
    assert.equal(r.passed, 3);
  });

  test(`${lang}: wrong answer is reported, and hidden results carry no values`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]('', BODIES.wrong[lang]));
    assert.equal(r.verdict, 'wrong_answer');
    const hidden = r.results.filter((x) => x.hidden);
    assert.ok(hidden.length === 2 && hidden.every((x) => x.actual === undefined), 'hidden results must not include actual values');
    assert.ok(r.results[0].actual, 'a sample shows the actual value');
  });

  test(`${lang}: wrong return type is a runtime error, not a crash`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]('', BODIES.stringReturn[lang]));
    assert.ok(['runtime_error', 'wrong_answer'].includes(r.verdict), r.verdict);
  });

  test(`${lang}: function that returns nothing is reported`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]('', BODIES.none[lang]));
    assert.notEqual(r.verdict, 'accepted');
  });

  test(`${lang}: an exception on one test keeps the other results`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]('', BODIES.crashOnSecond[lang]));
    assert.equal(r.verdict, lang === 'cpp' ? 'runtime_error' : 'runtime_error');
    assert.equal(r.results[0].status, lang === 'cpp' ? 'passed' : 'passed');
    assert.equal(r.results[1].status, 'error');
  });

  test(`${lang}: an infinite loop is a time limit, and earlier results are kept`, { skip: needs(lang) }, async () => {
    const r = await run(lang, SOLVE[lang]('', BODIES.loop[lang]), { timeLimitSec: 2 });
    assert.equal(r.verdict, 'time_limit', JSON.stringify({ v: r.verdict, raw: r.raw }));
    assert.equal(r.results[0].status, 'passed');
    assert.equal(r.results[1].status, 'error');
    assert.equal(r.results[2].status, 'skipped');
  });
}

test('cpp: a compile error is reported with clean line numbers', { skip: needs('cpp') }, async () => {
  const r = await run('cpp', 'class Solution {\npublic:\n  vector<int> pairWithTargetSum(vector<int>& nums, int target) {\n    return missing_name;\n  }\n};');
  assert.equal(r.verdict, 'compile_error');
  assert.match(r.message, /solution\.cpp:4/, r.message);
  assert.doesNotMatch(r.message, /\/tmp|af-run/);
});

test('python: a syntax error is a compile error with the editor line number', { skip: needs('python') }, async () => {
  const r = await run('python', 'class Solution:\n    def pairWithTargetSum(self, nums, target)\n        return []\n');
  assert.equal(r.verdict, 'compile_error');
  assert.match(r.message, /line 2/, r.message);
});

test('javascript: a syntax error is a compile error', async () => {
  const r = await run('javascript', 'var pairWithTargetSum = function(nums, target) { return [; };');
  assert.equal(r.verdict, 'compile_error');
});

test('python: a top-level exception is a runtime error, not a compile error', { skip: needs('python') }, async () => {
  const r = await run('python', 'raise RuntimeError("at import")\nclass Solution:\n    pass\n');
  assert.equal(r.verdict, 'runtime_error');
});

test('missing Solution class or function is reported per test', async () => {
  for (const [lang, code] of [['python', 'x = 1\n'], ['javascript', 'var other = 1;'], ['cpp', 'class Other {};']]) {
    if (needs(lang)) continue;
    const r = await run(lang, code);
    assert.notEqual(r.verdict, 'accepted', lang);
    assert.notEqual(r.verdict, undefined);
  }
});

// ---- Hostile output
test('printing noise does not disturb results, and stays out of the verdict', { skip: needs('python') }, async () => {
  const r = await run('python', SOLVE.python('import sys\nprint("hello", end="")\nsys.stdout.write("partial line")', undefined));
  // prints happen at import time, before the driver starts
  assert.equal(r.verdict, 'accepted');
  assert.match(r.userStdout, /hello/);
  assert.doesNotMatch(r.userStdout, /AF[0-9a-f]{24}/);
});

test('a user cannot fake a passing result without knowing the marker', { skip: needs('python') }, async () => {
  // Prints record-shaped lines that carry a guessed marker, then returns a wrong answer.
  const body = [
    'import json',
    '        rec = json.dumps({"i": 0, "ok": True, "v": [0, 1]})',
    '        print()',
    '        print("AFdeadbeefdeadbeefdeadbeef" + "R" + rec)',
    '        print("R" + rec)',
    '        return [9, 9]',
  ].join('\n').replace('import json\n        ', '');
  const r = await run('python', SOLVE.python('import json', body));
  assert.equal(r.verdict, 'wrong_answer', JSON.stringify(r.results));
  assert.equal(r.passed, 0);
});

test('a program that exits early does not get credit for the tests it skipped', { skip: needs('python') }, async () => {
  const r = await run('python', SOLVE.python('import os', 'os._exit(0)'));
  assert.equal(r.verdict, 'runtime_error');
  assert.equal(r.passed, 0);
});

test('a program that prints far too much output cannot hide missing results', { skip: needs('python') }, async () => {
  const r = await run('python', SOLVE.python('', 'print("x" * 200000)\n        return [0, 1]'));
  assert.notEqual(r.verdict, 'accepted');
});

test('oversized or hostile signature values are refused before anything is composed', () => {
  assert.throws(() => composeProgram({ language: 'python', userCode: '', signature: { name: 'x; import os', params: [], returns: 'int' } }));
  assert.throws(() => composeProgram({ language: 'cpp', userCode: '', signature: { name: 'f', params: [{ name: 'a', type: 'int' }], returns: 'evil' } }));
  assert.throws(() => composeProgram({ language: 'ruby', userCode: '', signature: SIG }));
});
