// Every problem in data/problems.json must be solvable through the real execution pipeline:
// compose -> run (local g++/python/node) -> judge, using the same batching as Submit.
// A hand-written Python solution exists for every problem; JavaScript and C++ solutions exist for a spread of them.
// A constant "wrong" answer must be rejected, which proves the hidden tests are not vacuous.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runTests, planBatches } from '../src/exec/runner.js';
import { createLocalProvider, needs } from './helpers/localProvider.js';

const data = JSON.parse(readFileSync(new URL('../data/problems.json', import.meta.url), 'utf8'));
const testsBySlug = new Map(data.tests.map((t) => [t.slug, t]));
const provider = createLocalProvider();
const fixtureUrl = (slug, ext) => new URL(`./fixtures/solutions/${slug}.${ext}`, import.meta.url);
const fixture = (slug, ext) => readFileSync(fixtureUrl(slug, ext), 'utf8');

function testsFor(problem) {
  const hidden = testsBySlug.get(problem.slug);
  return [
    ...problem.examples.map((e) => ({ hidden: false, args: e.args, expected: e.expected })),
    ...hidden.tests.map((t) => ({ hidden: true, args: t.args, expected: t.expected })),
  ];
}

async function submit(problem, language, code) {
  const tests = testsFor(problem);
  const { outcome } = await runTests({
    provider, language, code, signature: problem.signature, tests, compare: testsBySlug.get(problem.slug).compare,
    timeLimitSec: 20, memoryLimitMb: 256, batches: planBatches(tests, 40000),
  });
  return outcome;
}
const describe = (o) => `${o.verdict}: ${o.message || ''} (${o.passed}/${o.total})`;

test('every problem has a Python reference solution', () => {
  const missing = data.problems.filter((p) => !existsSync(fixtureUrl(p.slug, 'py'))).map((p) => p.slug);
  assert.deepEqual(missing, []);
});

test('Python reference solutions are accepted on every example and hidden test', { skip: needs('python') }, async () => {
  for (const p of data.problems) {
    const o = await submit(p, 'python', fixture(p.slug, 'py'));
    assert.equal(o.verdict, 'accepted', `${p.slug} -> ${describe(o)}`);
  }
});

// A function that returns a constant of the right type. At least one test must expose it.
const CONSTANTS = {
  bool: ['True', 'False'], int: ['0', '-1'], long: ['0'], double: ['0.0'], string: ["''"],
  'int[]': ['[]'], 'double[]': ['[]'], 'int[][]': ['[]'], 'string[][]': ['[]'], ListNode: ['None'], TreeNode: ['None'],
};

test('constant answers are rejected, so no problem can be passed without solving it', { skip: needs('python') }, async () => {
  for (const p of data.problems) {
    const consts = CONSTANTS[p.signature.returns];
    assert.ok(consts, `${p.slug}: no constant for return type ${p.signature.returns}`);
    const params = p.signature.params.map((x) => x.name).join(', ');
    for (const c of consts) {
      const code = `class Solution:\n    def ${p.signature.name}(self, ${params}):\n        return ${c}\n`;
      const o = await submit(p, 'python', code);
      assert.notEqual(o.verdict, 'accepted', `${p.slug} accepted the constant ${c}`);
    }
  }
});

// Spread of JavaScript and C++ solutions across every wire type the new problems use
const JS = {
  'any-repeated-value': 'var hasRepeatedValue = function(nums) { return new Set(nums).size !== nums.length; };',
  'group-rearranged-words': 'var groupRearranged = function(words) { const m = new Map(); for (const w of words) { const k = [...w].sort().join(""); if (!m.has(k)) m.set(k, []); m.get(k).push(w); } return [...m.values()]; };',
  'median-of-two-sorted': 'var medianOfTwoSorted = function(a, b) { const m = [...a, ...b].sort((x, y) => x - y); const n = m.length; return n % 2 ? m[(n - 1) / 2] : (m[n / 2 - 1] + m[n / 2]) / 2; };',
  'count-inversions': 'var countInversions = function(nums) { let c = 0; const a = [...nums]; const t = new Array(a.length); const go = (lo, hi) => { if (hi - lo < 2) return; const mid = (lo + hi) >> 1; go(lo, mid); go(mid, hi); let i = lo, j = mid, k = lo; while (i < mid && j < hi) { if (a[i] <= a[j]) t[k++] = a[i++]; else { t[k++] = a[j++]; c += mid - i; } } while (i < mid) t[k++] = a[i++]; while (j < hi) t[k++] = a[j++]; for (let x = lo; x < hi; x++) a[x] = t[x]; }; go(0, a.length); return c; };',
  'add-digit-lists': 'var addDigitLists = function(l1, l2) { const d = new ListNode(0); let t = d, carry = 0; while (l1 || l2 || carry) { const s = carry + (l1 ? l1.val : 0) + (l2 ? l2.val : 0); carry = Math.floor(s / 10); t.next = new ListNode(s % 10); t = t.next; l1 = l1 ? l1.next : null; l2 = l2 ? l2.next : null; } return d.next; };',
  'invert-tree': 'var mirrorTree = function(root) { if (!root) return null; const l = mirrorTree(root.left); const r = mirrorTree(root.right); root.left = r; root.right = l; return root; };',
  'evaluate-rpn': 'var evaluatePostfix = function(tokens) { const st = []; for (const t of tokens) { if ("+-*/".includes(t) && t.length === 1) { const b = st.pop(), a = st.pop(); st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b)); } else st.push(parseInt(t, 10)); } return st[0] === 0 ? 0 : st[0]; };',
  'sliding-window-median': 'var slidingWindowMedian = function(nums, k) { const out = []; for (let i = 0; i + k <= nums.length; i++) { const w = nums.slice(i, i + k).sort((a, b) => a - b); out.push(k % 2 ? w[(k - 1) / 2] : (w[k / 2 - 1] + w[k / 2]) / 2); } return out; };',
  'edit-distance': 'var editDistance = function(a, b) { let prev = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]); prev = cur; } return prev[b.length]; };',
  'single-among-triples': 'var singleAmongTriples = function(nums) { let ans = 0; for (let b = 0; b < 32; b++) { let c = 0; for (const x of nums) c += (x >>> b) & 1; if (c % 3) ans |= 1 << b; } return ans | 0; };',
};

test('JavaScript solutions are accepted', { skip: needs('javascript') }, async () => {
  for (const [slug, code] of Object.entries(JS)) {
    const o = await submit(data.problems.find((p) => p.slug === slug), 'javascript', code);
    assert.equal(o.verdict, 'accepted', `${slug} -> ${describe(o)}`);
  }
});

const CPP = {
  'any-repeated-value': '#include <unordered_set>\nclass Solution {\npublic:\n    bool hasRepeatedValue(vector<int>& nums) { unordered_set<int> s(nums.begin(), nums.end()); return s.size() != nums.size(); }\n};',
  'group-rearranged-words': '#include <map>\nclass Solution {\npublic:\n    vector<vector<string>> groupRearranged(vector<string>& words) { map<string, vector<string>> m; for (auto& w : words) { string k = w; sort(k.begin(), k.end()); m[k].push_back(w); } vector<vector<string>> out; for (auto& e : m) out.push_back(e.second); return out; }\n};',
  'median-of-two-sorted': 'class Solution {\npublic:\n    double medianOfTwoSorted(vector<int>& a, vector<int>& b) { vector<int> m(a); m.insert(m.end(), b.begin(), b.end()); sort(m.begin(), m.end()); size_t n = m.size(); return n % 2 ? m[n / 2] : (m[n / 2 - 1] + (double)m[n / 2]) / 2.0; }\n};',
  'count-inversions': 'class Solution {\npublic:\n    long long countInversions(vector<int>& nums) { long long c = 0; vector<int> a(nums), t(nums.size()); function<void(int,int)> go = [&](int lo, int hi) { if (hi - lo < 2) return; int mid = (lo + hi) / 2; go(lo, mid); go(mid, hi); int i = lo, j = mid, k = lo; while (i < mid && j < hi) { if (a[i] <= a[j]) t[k++] = a[i++]; else { t[k++] = a[j++]; c += mid - i; } } while (i < mid) t[k++] = a[i++]; while (j < hi) t[k++] = a[j++]; for (int x = lo; x < hi; x++) a[x] = t[x]; }; go(0, (int)a.size()); return c; }\n};',
  'add-digit-lists': 'class Solution {\npublic:\n    ListNode* addDigitLists(ListNode* l1, ListNode* l2) { ListNode dummy(0); ListNode* t = &dummy; int carry = 0; while (l1 || l2 || carry) { int s = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0); carry = s / 10; t->next = new ListNode(s % 10); t = t->next; l1 = l1 ? l1->next : nullptr; l2 = l2 ? l2->next : nullptr; } return dummy.next; }\n};',
  'invert-tree': 'class Solution {\npublic:\n    TreeNode* mirrorTree(TreeNode* root) { if (!root) return nullptr; TreeNode* l = mirrorTree(root->left); TreeNode* r = mirrorTree(root->right); root->left = r; root->right = l; return root; }\n};',
  'evaluate-rpn': 'class Solution {\npublic:\n    int evaluatePostfix(vector<string>& tokens) { vector<long long> st; for (auto& t : tokens) { if (t.size() == 1 && string("+-*/").find(t) != string::npos) { long long b = st.back(); st.pop_back(); long long a = st.back(); st.pop_back(); st.push_back(t == "+" ? a + b : t == "-" ? a - b : t == "*" ? a * b : a / b); } else st.push_back(stoll(t)); } return (int)st[0]; }\n};',
  'sliding-window-median': 'class Solution {\npublic:\n    vector<double> slidingWindowMedian(vector<int>& nums, int k) { vector<double> out; for (size_t i = 0; i + k <= nums.size(); i++) { vector<long long> w(nums.begin() + i, nums.begin() + i + k); sort(w.begin(), w.end()); out.push_back(k % 2 ? (double)w[k / 2] : ((double)w[k / 2 - 1] + (double)w[k / 2]) / 2.0); } return out; }\n};',
  'edit-distance': 'class Solution {\npublic:\n    int editDistance(string a, string b) { vector<int> prev(b.size() + 1); for (size_t j = 0; j <= b.size(); j++) prev[j] = j; for (size_t i = 1; i <= a.size(); i++) { vector<int> cur(b.size() + 1); cur[0] = i; for (size_t j = 1; j <= b.size(); j++) cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1] : 1 + min({prev[j], cur[j - 1], prev[j - 1]}); prev = cur; } return prev[b.size()]; }\n};',
  'single-among-triples': 'class Solution {\npublic:\n    int singleAmongTriples(vector<int>& nums) { unsigned ans = 0; for (int b = 0; b < 32; b++) { int c = 0; for (int x : nums) c += ((unsigned)x >> b) & 1; if (c % 3) ans |= 1u << b; } return (int)ans; }\n};',
};

test('C++ solutions are accepted', { skip: needs('cpp') }, async () => {
  for (const [slug, code] of Object.entries(CPP)) {
    const o = await submit(data.problems.find((p) => p.slug === slug), 'cpp', code);
    assert.equal(o.verdict, 'accepted', `${slug} -> ${describe(o)}`);
  }
});
