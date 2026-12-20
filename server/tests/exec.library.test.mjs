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
  'int[]': ['[]'], 'double[]': ['[]'], 'string[]': ['[]'], 'bool[]': ['[]'], 'long[]': ['[]'], 'int[][]': ['[]'], 'string[][]': ['[]'], ListNode: ['None'], TreeNode: ['None'],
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
  'count-subarrays-with-sum': "var countSubarraysWithSum = function(nums, k) { const m = new Map([[0, 1]]); let p = 0, ans = 0; for (const x of nums) { p += x; ans += m.get(p - k) || 0; m.set(p, (m.get(p) || 0) + 1); } return ans; };",
  'shortest-covering-window': "var shortestCoveringWindow = function(s, t) { const need = {}; for (const c of t) need[c] = (need[c] || 0) + 1; let missing = t.length, l = 0, best = 0; for (let r = 0; r < s.length; r++) { const c = s[r]; if (need[c] > 0) missing--; need[c] = (need[c] || 0) - 1; if (missing === 0) { while (need[s[l]] < 0) { need[s[l]]++; l++; } const len = r - l + 1; if (best === 0 || len < best) best = len; need[s[l]]++; missing++; l++; } } return best; };",
  'search-2d-matrix': "var searchMatrix = function(matrix, target) { const n = matrix[0].length; let lo = 0, hi = matrix.length * n - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; const v = matrix[Math.floor(mid / n)][mid % n]; if (v === target) return true; if (v < target) lo = mid + 1; else hi = mid - 1; } return false; };",
  'insert-interval-merge': "var insertInterval = function(intervals, newInterval) { const all = [...intervals, newInterval].sort((a, b) => a[0] - b[0]); const out = []; for (const iv of all) { if (out.length && iv[0] <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], iv[1]); else out.push([iv[0], iv[1]]); } return out; };",
  'rotate-list-right': "var rotateRight = function(head, k) { if (!head) return null; let n = 1, tail = head; while (tail.next) { tail = tail.next; n++; } k %= n; if (k === 0) return head; tail.next = head; let np = head; for (let i = 0; i < n - k - 1; i++) np = np.next; const nh = np.next; np.next = null; return nh; };",
  'reverse-bits-32': "var reverseBits = function(n) { let x = n >>> 0, r = 0; for (let i = 0; i < 32; i++) { r = ((r << 1) | (x & 1)) >>> 0; x >>>= 1; } return r | 0; };",
  'decode-nested-string': "var decodeString = function(s) { const st = []; let cur = \"\", num = 0; for (const c of s) { if (c >= \"0\" && c <= \"9\") num = num * 10 + Number(c); else if (c === \"[\") { st.push([cur, num]); cur = \"\"; num = 0; } else if (c === \"]\") { const [prev, k] = st.pop(); cur = prev + cur.repeat(k); } else cur += c; } return cur; };",
  'kth-smallest-in-bst': "var kthSmallest = function(root, k) { const st = []; let n = root; while (n || st.length) { while (n) { st.push(n); n = n.left; } n = st.pop(); if (--k === 0) return n.val; n = n.right; } return -1; };",
  'letter-case-variants': "var letterCaseVariants = function(s) { const out = []; const go = (i, cur) => { if (i === s.length) { out.push(cur); return; } const c = s[i]; if (c.toLowerCase() !== c.toUpperCase()) { go(i + 1, cur + c.toLowerCase()); go(i + 1, cur + c.toUpperCase()); } else go(i + 1, cur + c); }; go(0, \"\"); return out.sort(); };",
  'maximize-capital': "var maximizeCapital = function(k, w, profits, capital) { const used = new Array(profits.length).fill(false); for (let r = 0; r < k; r++) { let b = -1; for (let i = 0; i < profits.length; i++) if (!used[i] && capital[i] <= w && (b < 0 || profits[i] > profits[b])) b = i; if (b < 0) break; used[b] = true; w += profits[b]; } return w; };",
  "contains-near-duplicate": "var containsNearbyDuplicate = function(nums, k) { const last = new Map(); for (let i = 0; i < nums.length; i++) { if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true; last.set(nums[i], i); } return false; };",
  "spiral-order-matrix": "var spiralOrder = function(matrix) { const out = []; let t = 0, b = matrix.length - 1, l = 0, r = matrix[0].length - 1; while (t <= b && l <= r) { for (let j = l; j <= r; j++) out.push(matrix[t][j]); t++; for (let i = t; i <= b; i++) out.push(matrix[i][r]); r--; if (t <= b) { for (let j = r; j >= l; j--) out.push(matrix[b][j]); b--; } if (l <= r) { for (let i = b; i >= t; i--) out.push(matrix[i][l]); l++; } } return out; };",
  "word-search-grid": "var exist = function(board, word) { const R = board.length, C = board[0].length; const dfs = (i, j, k) => { if (board[i][j] !== word[k]) return false; if (k === word.length - 1) return true; const c = board[i][j]; board[i][j] = \"#\"; for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < R && b < C && dfs(a, b, k + 1)) { board[i][j] = c; return true; } board[i][j] = c; return false; }; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (dfs(i, j, 0)) return true; return false; };",
  "palindrome-partitions": "var partition = function(s) { const out = [], cur = []; const go = (i) => { if (i === s.length) { out.push([...cur]); return; } for (let j = i + 1; j <= s.length; j++) { const p = s.slice(i, j); if (p === [...p].reverse().join(\"\")) { cur.push(p); go(j); cur.pop(); } } }; go(0); return out; };",
  "distinct-subsequences-count": "var numDistinct = function(s, t) { const dp = new Array(t.length + 1).fill(0); dp[0] = 1; for (const ch of s) for (let j = t.length; j >= 1; j--) if (t[j - 1] === ch) dp[j] += dp[j - 1]; return dp[t.length]; };",
  "network-delay-time": "var networkDelayTime = function(times, n, k) { const INF = 1e18; const d = new Array(n + 1).fill(INF); d[k] = 0; for (let r = 0; r < n; r++) for (const [u, v, w] of times) if (d[u] + w < d[v]) d[v] = d[u] + w; let mx = 0; for (let i = 1; i <= n; i++) { if (d[i] >= INF) return -1; mx = Math.max(mx, d[i]); } return mx; };",
  "word-break-possible": "var wordBreak = function(s, wordDict) { const ok = new Array(s.length + 1).fill(false); ok[0] = true; for (let i = 1; i <= s.length; i++) for (const w of wordDict) if (w.length <= i && ok[i - w.length] && s.slice(i - w.length, i) === w) { ok[i] = true; break; } return ok[s.length]; };",
  "lowest-common-ancestor": "var lowestCommonAncestor = function(root, p, q) { const go = (n) => { if (!n) return null; if (n.val === p || n.val === q) return n; const l = go(n.left), r = go(n.right); return l && r ? n : l || r; }; return go(root).val; };",
  "remove-matching-values": "var removeElements = function(head, val) { while (head && head.val === val) head = head.next; let cur = head; while (cur && cur.next) { if (cur.next.val === val) cur.next = cur.next.next; else cur = cur.next; } return head; };",
  "simplify-unix-path": "var simplifyPath = function(path) { const st = []; for (const part of path.split(\"/\")) { if (part === \"\" || part === \".\") continue; if (part === \"..\") st.pop(); else st.push(part); } return \"/\" + st.join(\"/\"); };",
  "four-sum-count": "var fourSumCount = function(a, b, c, d) { const m = new Map(); for (const x of a) for (const y of b) m.set(x + y, (m.get(x + y) || 0) + 1); let ans = 0; for (const x of c) for (const y of d) ans += m.get(-(x + y)) || 0; return ans; };",
  "count-smaller-after-self": "var countSmaller = function(nums) { const size = 20003; const bit = new Array(size + 1).fill(0); const out = new Array(nums.length); for (let i = nums.length - 1; i >= 0; i--) { let s = 0; for (let j = nums[i] + 10000; j > 0; j -= j & -j) s += bit[j]; out[i] = s; for (let j = nums[i] + 10001; j <= size; j += j & -j) bit[j]++; } return out; };",
  "anagram-check": "var isAnagram = function(s, t) { return [...s].sort().join(\"\") === [...t].sort().join(\"\"); };",
  "wildcard-match": "var isMatch = function(s, p) { let prev = new Array(p.length + 1).fill(false); prev[0] = true; for (let j = 1; j <= p.length; j++) prev[j] = prev[j - 1] && p[j - 1] === \"*\"; for (let i = 1; i <= s.length; i++) { const cur = new Array(p.length + 1).fill(false); for (let j = 1; j <= p.length; j++) cur[j] = p[j - 1] === \"*\" ? (cur[j - 1] || prev[j]) : (prev[j - 1] && (p[j - 1] === \"?\" || p[j - 1] === s[i - 1])); prev = cur; } return prev[p.length]; };",
  "ship-capacity": "var shipWithinDays = function(w, days) { const need = (c) => { let d = 1, cur = 0; for (const x of w) { if (cur + x > c) { d++; cur = 0; } cur += x; } return d; }; let lo = Math.max(...w), hi = w.reduce((a, b) => a + b, 0); while (lo < hi) { const m = (lo + hi) >> 1; if (need(m) <= days) hi = m; else lo = m + 1; } return lo; };",
  "merge-k-lists": "var mergeKLists = function(lists) { return lists.flat().sort((a, b) => a - b); };",
  "remove-k-digits": "var removeKdigits = function(num, k) { const st = []; for (const c of num) { while (k > 0 && st.length && st[st.length - 1] > c) { st.pop(); k--; } st.push(c); } while (k-- > 0) st.pop(); const s = st.join(\"\").replace(/^0+/, \"\"); return s === \"\" ? \"0\" : s; };",
  "basic-calculator": "var calculate = function(s) { const st = []; let res = 0, num = 0, sign = 1; for (const c of s) { if (c >= \"0\" && c <= \"9\") num = num * 10 + (c.charCodeAt(0) - 48); else if (c === \"+\" || c === \"-\") { res += sign * num; num = 0; sign = c === \"+\" ? 1 : -1; } else if (c === \"(\") { st.push(res, sign); res = 0; sign = 1; num = 0; } else if (c === \")\") { res += sign * num; num = 0; const sg = st.pop(), prev = st.pop(); res = prev + sg * res; sign = 1; } } return res + sign * num; };",
  "build-from-preorder-inorder": "var constructTree = function(pre, ino) { const idx = new Map(ino.map((v, i) => [v, i])); const go = (pl, il, ih) => { if (il > ih) return null; const v = pre[pl], k = idx.get(v); return new TreeNode(v, go(pl + 1, il, k - 1), go(pl + 1 + (k - il), k + 1, ih)); }; return go(0, 0, ino.length - 1); };",
  "swap-pairs": "var swapPairs = function(head) { const dummy = new ListNode(0, head); let prev = dummy; while (prev.next && prev.next.next) { const a = prev.next, b = a.next; a.next = b.next; b.next = a; prev.next = b; prev = a; } return dummy.next; };",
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
  'count-subarrays-with-sum': "#include <unordered_map>\nclass Solution {\npublic:\n    int countSubarraysWithSum(vector<int>& nums, int k) { unordered_map<long long, int> m; m[0] = 1; long long p = 0; int ans = 0; for (int x : nums) { p += x; auto it = m.find(p - k); if (it != m.end()) ans += it->second; m[p]++; } return ans; }\n};",
  'maximum-xor-pair': "#include <unordered_set>\nclass Solution {\npublic:\n    int maxXorPair(vector<int>& nums) { int ans = 0; for (int bit = 29; bit >= 0; bit--) { unordered_set<int> pre; for (int x : nums) pre.insert(x >> bit); int cand = (ans | (1 << bit)) >> bit; bool f = false; for (int p : pre) if (pre.count(p ^ cand)) { f = true; break; } if (f) ans |= 1 << bit; } return ans; }\n};",
  'insert-position': "class Solution {\npublic:\n    int findInsertPosition(vector<int>& nums, int target) { return (int)(lower_bound(nums.begin(), nums.end(), target) - nums.begin()); }\n};",
  'subarray-product-below-k': "class Solution {\npublic:\n    int countProductBelow(vector<int>& nums, int k) { if (k <= 1) return 0; long long prod = 1; int left = 0, ans = 0; for (int r = 0; r < (int)nums.size(); r++) { prod *= nums[r]; while (prod >= k) prod /= nums[left++]; ans += r - left + 1; } return ans; }\n};",
  'town-judge': "class Solution {\npublic:\n    int findJudge(int n, vector<vector<int>>& trust) { vector<int> sc(n + 1, 0); for (auto& e : trust) { sc[e[0]]--; sc[e[1]]++; } for (int i = 1; i <= n; i++) if (sc[i] == n - 1) return i; return -1; }\n};",
  'rotting-oranges': "#include <queue>\nclass Solution {\npublic:\n    int minutesToRot(vector<vector<int>>& grid) { int R = grid.size(), C = grid[0].size(); queue<pair<int,int>> q; int fresh = 0; for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) { if (grid[i][j] == 2) q.push({i, j}); else if (grid[i][j] == 1) fresh++; } int mins = 0; int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1}; while (!q.empty() && fresh) { int sz = q.size(); while (sz--) { auto cur = q.front(); q.pop(); for (int d = 0; d < 4; d++) { int a = cur.first + dx[d], b = cur.second + dy[d]; if (a >= 0 && a < R && b >= 0 && b < C && grid[a][b] == 1) { grid[a][b] = 2; fresh--; q.push({a, b}); } } } mins++; } return fresh ? -1 : mins; }\n};",
  'reverse-words-in-sentence': "#include <sstream>\nclass Solution {\npublic:\n    string reverseWords(string s) { istringstream in(s); vector<string> w; string t; while (in >> t) w.push_back(t); string out; for (int i = (int)w.size() - 1; i >= 0; i--) { out += w[i]; if (i) out += ' '; } return out; }\n};",
  'symmetric-tree': "#include <functional>\nclass Solution {\npublic:\n    bool isSymmetric(TreeNode* root) { function<bool(TreeNode*, TreeNode*)> m = [&](TreeNode* a, TreeNode* b) -> bool { if (!a && !b) return true; if (!a || !b || a->val != b->val) return false; return m(a->left, b->right) && m(a->right, b->left); }; return !root || m(root->left, root->right); }\n};",
  'palindrome-list': "class Solution {\npublic:\n    bool isPalindromeList(ListNode* head) { vector<int> v; for (; head; head = head->next) v.push_back(head->val); vector<int> r(v.rbegin(), v.rend()); return v == r; }\n};",
  'letter-case-variants': "#include <functional>\nclass Solution {\npublic:\n    vector<string> letterCaseVariants(string s) { vector<string> out; function<void(int)> go = [&](int i) { if (i == (int)s.size()) { out.push_back(s); return; } if (isalpha((unsigned char)s[i])) { char c = s[i]; s[i] = tolower(c); go(i + 1); s[i] = toupper(c); go(i + 1); s[i] = c; } else go(i + 1); }; go(0); sort(out.begin(), out.end()); return out; }\n};",
  "hamming-distance": "class Solution {\npublic:\n    int hammingDistance(int x, int y) { return __builtin_popcount((unsigned)(x ^ y)); }\n};",
  "candy-distribution": "class Solution {\npublic:\n    int candy(vector<int>& ratings) { int n = ratings.size(); vector<int> c(n, 1); for (int i = 1; i < n; i++) if (ratings[i] > ratings[i-1]) c[i] = c[i-1] + 1; for (int i = n - 2; i >= 0; i--) if (ratings[i] > ratings[i+1]) c[i] = max(c[i], c[i+1] + 1); int s = 0; for (int v : c) s += v; return s; }\n};",
  "distinct-subsequences-count": "class Solution {\npublic:\n    long long numDistinct(string s, string t) { vector<long long> dp(t.size() + 1, 0); dp[0] = 1; for (char ch : s) for (int j = (int)t.size(); j >= 1; j--) if (t[j-1] == ch) dp[j] += dp[j-1]; return dp[t.size()]; }\n};",
  "word-search-grid": "#include <functional>\nclass Solution {\npublic:\n    bool exist(vector<vector<char>>& board, string word) { int R = board.size(), C = board[0].size(); function<bool(int,int,int)> dfs = [&](int i, int j, int k) -> bool { if (board[i][j] != word[k]) return false; if (k == (int)word.size() - 1) return true; char c = board[i][j]; board[i][j] = '#'; int dx[4] = {1,-1,0,0}, dy[4] = {0,0,1,-1}; for (int d = 0; d < 4; d++) { int a = i + dx[d], b = j + dy[d]; if (a >= 0 && b >= 0 && a < R && b < C && dfs(a, b, k + 1)) { board[i][j] = c; return true; } } board[i][j] = c; return false; }; for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) if (dfs(i, j, 0)) return true; return false; }\n};",
  "palindrome-partitions": "#include <functional>\nclass Solution {\npublic:\n    vector<vector<string>> partition(string s) { vector<vector<string>> out; vector<string> cur; function<void(int)> go = [&](int i) { if (i == (int)s.size()) { out.push_back(cur); return; } for (int j = i + 1; j <= (int)s.size(); j++) { string p = s.substr(i, j - i); string r(p.rbegin(), p.rend()); if (p == r) { cur.push_back(p); go(j); cur.pop_back(); } } }; go(0); return out; }\n};",
  "valid-path-exists": "#include <queue>\nclass Solution {\npublic:\n    bool validPath(int n, vector<vector<int>>& edges, int source, int destination) { vector<vector<int>> g(n); for (auto& e : edges) { g[e[0]].push_back(e[1]); g[e[1]].push_back(e[0]); } vector<bool> seen(n, false); queue<int> q; q.push(source); seen[source] = true; while (!q.empty()) { int u = q.front(); q.pop(); for (int v : g[u]) if (!seen[v]) { seen[v] = true; q.push(v); } } return seen[destination]; }\n};",
  "min-cost-join-ropes": "#include <queue>\nclass Solution {\npublic:\n    int connectSticks(vector<int>& sticks) { priority_queue<int, vector<int>, greater<int>> h(sticks.begin(), sticks.end()); int total = 0; while (h.size() > 1) { int a = h.top(); h.pop(); int b = h.top(); h.pop(); total += a + b; h.push(a + b); } return total; }\n};",
  "lowest-common-ancestor": "class Solution {\npublic:\n    TreeNode* go(TreeNode* n, int p, int q) { if (!n) return nullptr; if (n->val == p || n->val == q) return n; TreeNode* l = go(n->left, p, q); TreeNode* r = go(n->right, p, q); return (l && r) ? n : (l ? l : r); }\n    int lowestCommonAncestor(TreeNode* root, int p, int q) { return go(root, p, q)->val; }\n};",
  "remove-matching-values": "class Solution {\npublic:\n    ListNode* removeElements(ListNode* head, int val) { while (head && head->val == val) head = head->next; ListNode* cur = head; while (cur && cur->next) { if (cur->next->val == val) cur->next = cur->next->next; else cur = cur->next; } return head; }\n};",
  "two-single-numbers": "class Solution {\npublic:\n    vector<int> singleNumbers(vector<int>& nums) { int x = 0; for (int v : nums) x ^= v; int low = x & -x; int a = 0, b = 0; for (int v : nums) { if (v & low) a ^= v; else b ^= v; } return {min(a, b), max(a, b)}; }\n};",
  "plus-one-digits": "class Solution {\npublic:\n    vector<int> plusOne(vector<int>& digits) { vector<int> a(digits); for (int i = (int)a.size() - 1; i >= 0; i--) { if (a[i] < 9) { a[i]++; return a; } a[i] = 0; } a.insert(a.begin(), 1); return a; }\n};",
  "longest-palindromic-substring": "class Solution {\npublic:\n    string longestPalindrome(string s) { int bs = 0, bl = 1, n = s.size(); auto grow = [&](int l, int r) { while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; } int len = r - l - 1; if (len > bl || (len == bl && l + 1 < bs)) { bl = len; bs = l + 1; } }; for (int i = 0; i < n; i++) { grow(i, i); grow(i, i + 1); } return s.substr(bs, bl); }\n};",
  "zigzag-conversion": "class Solution {\npublic:\n    string convert(string s, int numRows) { if (numRows == 1 || numRows >= (int)s.size()) return s; vector<string> rows(numRows); int r = 0, d = 1; for (char c : s) { rows[r] += c; if (r == 0) d = 1; else if (r == numRows - 1) d = -1; r += d; } string out; for (auto& x : rows) out += x; return out; }\n};",
  "h-index": "class Solution {\npublic:\n    int hIndex(vector<int>& citations) { vector<int> s(citations); sort(s.rbegin(), s.rend()); int h = 0; while (h < (int)s.size() && s[h] >= h + 1) h++; return h; }\n};",
  "sort-colors": "class Solution {\npublic:\n    vector<int> sortColors(vector<int>& nums) { vector<int> a(nums); int lo = 0, mid = 0, hi = (int)a.size() - 1; while (mid <= hi) { if (a[mid] == 0) swap(a[lo++], a[mid++]); else if (a[mid] == 1) mid++; else swap(a[mid], a[hi--]); } return a; }\n};",
  "stock-span": "class Solution {\npublic:\n    vector<int> stockSpans(vector<int>& prices) { vector<int> st, out; for (int i = 0; i < (int)prices.size(); i++) { while (!st.empty() && prices[st.back()] <= prices[i]) st.pop_back(); out.push_back(st.empty() ? i + 1 : i - st.back()); st.push_back(i); } return out; }\n};",
  "maximal-rectangle": "class Solution {\npublic:\n    int maximalRectangle(vector<vector<char>>& matrix) { int C = matrix[0].size(); vector<int> h(C + 1, 0); int best = 0; for (auto& row : matrix) { for (int j = 0; j < C; j++) h[j] = row[j] == '1' ? h[j] + 1 : 0; vector<int> st; for (int j = 0; j <= C; j++) { while (!st.empty() && h[st.back()] >= h[j]) { int ht = h[st.back()]; st.pop_back(); int left = st.empty() ? -1 : st.back(); best = max(best, ht * (j - left - 1)); } st.push_back(j); } } return best; }\n};",
  "same-tree": "class Solution {\npublic:\n    bool isSameTree(TreeNode* p, TreeNode* q) { if (!p && !q) return true; if (!p || !q || p->val != q->val) return false; return isSameTree(p->left, q->left) && isSameTree(p->right, q->right); }\n};",
  "bst-from-sorted-array": "class Solution {\npublic:\n    TreeNode* go(vector<int>& a, int lo, int hi) { if (lo > hi) return nullptr; int m = (lo + hi) / 2; TreeNode* n = new TreeNode(a[m]); n->left = go(a, lo, m - 1); n->right = go(a, m + 1, hi); return n; }\n    TreeNode* sortedArrayToBST(vector<int>& nums) { return go(nums, 0, (int)nums.size() - 1); }\n};",
  "three-sum-closest": "class Solution {\npublic:\n    int threeSumClosest(vector<int>& nums, int target) { vector<int> a(nums); sort(a.begin(), a.end()); int best = a[0] + a[1] + a[2]; auto better = [&](int s) { return abs(s - target) < abs(best - target) || (abs(s - target) == abs(best - target) && s < best); }; for (int i = 0; i + 2 < (int)a.size(); i++) { int lo = i + 1, hi = a.size() - 1; while (lo < hi) { int s = a[i] + a[lo] + a[hi]; if (better(s)) best = s; if (s < target) lo++; else if (s > target) hi--; else return s; } } return best; }\n};",
};

test('C++ solutions are accepted', { skip: needs('cpp') }, async () => {
  for (const [slug, code] of Object.entries(CPP)) {
    const o = await submit(data.problems.find((p) => p.slug === slug), 'cpp', code);
    assert.equal(o.verdict, 'accepted', `${slug} -> ${describe(o)}`);
  }
});
