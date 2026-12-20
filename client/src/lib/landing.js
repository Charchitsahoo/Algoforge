// Content and tiny helpers for the landing page. Anything shown as a number on that page comes from the API or
// from code (the language list, the visualizer registry); nothing here is a made-up statistic.

export const REPO_URL = 'https://github.com/Charchitsahoo/Algoforge';
export const SAMPLE_SLUG = 'pair-with-target-sum';

// Used only while the real problem is loading, or if the API can't be reached. It is the same text as the seed data.
export const FALLBACK_PROBLEM = {
  slug: SAMPLE_SLUG,
  title: 'Pair With Target Sum',
  difficulty: 'easy',
  description:
    'You are given an array of integers `nums` and an integer `target`.\n\nReturn the indices of the two different elements whose values add up to `target`, as `[i, j]` with `i < j`.',
  examples: [
    { inputText: 'nums = [2,7,11,15], target = 9', outputText: '[0,1]' },
    { inputText: 'nums = [3,2,4], target = 6', outputText: '[1,2]' },
    { inputText: 'nums = [3,3], target = 6', outputText: '[0,1]' },
  ],
  starters: {
    cpp: 'class Solution {\npublic:\n    vector<int> pairWithTargetSum(vector<int>& nums, int target) {\n        \n    }\n};\n',
    python: 'from typing import List, Optional\n\nclass Solution:\n    def pairWithTargetSum(self, nums: List[int], target: int) -> List[int]:\n        pass\n',
    javascript: '/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar pairWithTargetSum = function(nums, target) {\n    \n};\n',
  },
};

// Illustrative solution shown in the hero picture (a picture, not a running editor).
export const HERO_CODE = [
  'class Solution:',
  '    def pairWithTargetSum(self, nums, target):',
  '        seen = {}  # value -> index',
  '        for i, x in enumerate(nums):',
  '            if target - x in seen:',
  '                return [seen[target - x], i]',
  '            seen[x] = i',
].join('\n');

export const FEATURES = [
  { icon: 'list', title: 'Structured Problem Practice', text: 'Practice coding problems organized by topics and difficulty levels.', to: '/problems', cta: 'Browse problems' },
  { icon: 'chart', title: 'Interactive Algorithm Visualizer', text: 'Understand complex algorithms through step-by-step visual demonstrations.', to: '/visualize', cta: 'Open visualizer' },
  { icon: 'sparkles', title: 'AI Coding Assistant', text: 'Tiered hints that stop short of the answer, plus debugging guidance for code that is failing.', to: '/problems', cta: 'See it on a problem' },
  { icon: 'terminal', title: 'Code Execution & Testing', text: 'Write, compile and run C++, Python or JavaScript against test cases and get an instant verdict.', to: '/problems', cta: 'Try the editor' },
  { icon: 'eye', title: 'Dry Run & Execution Tracing', text: 'Watch variables and code lines change at every step of the built-in algorithms.', to: '/visualize', cta: 'Trace an algorithm' },
  { icon: 'trending', title: 'Progress Tracking', text: 'Track solved problems, keep a streak, and see which topics need more work.', to: '/dashboard', cta: 'View dashboard' },
];

export const STEPS = [
  { n: '01', icon: 'list', title: 'Choose a Problem', text: 'Explore DSA problems based on topic and difficulty.' },
  { n: '02', icon: 'code', title: 'Write and Execute Code', text: 'Use the integrated code editor to write and test your solution.' },
  { n: '03', icon: 'sparkles', title: 'Learn and Improve', text: 'Understand your mistakes, get AI assistance, and improve your problem-solving skills.' },
];

const PY_KEYWORDS = new Set(['class', 'def', 'return', 'for', 'in', 'if', 'else', 'elif', 'not', 'and', 'or', 'while', 'import', 'from', 'pass', 'None', 'True', 'False', 'self']);

/** Splits one line of Python into highlighted pieces: [{ t: 'kw'|'fn'|'str'|'num'|'cm'|'txt', v }]. */
export function tokenizePython(line) {
  const out = [];
  const re = /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|.)/g;
  let prevWord = '';
  for (const m of line.matchAll(re)) {
    if (m[1]) out.push({ t: 'cm', v: m[1] });
    else if (m[2]) out.push({ t: 'str', v: m[2] });
    else if (m[3]) out.push({ t: 'num', v: m[3] });
    else if (m[4]) {
      const w = m[4];
      out.push({ t: PY_KEYWORDS.has(w) ? 'kw' : prevWord === 'def' || prevWord === 'class' ? 'fn' : 'txt', v: w });
      prevWord = w;
      continue;
    } else out.push({ t: 'txt', v: m[5] });
    if (m[5] && /\S/.test(m[5])) prevWord = '';
  }
  return out;
}

/** The generic code highlighter used for C++ and JavaScript in the preview (keywords and strings only). */
const GENERIC_KEYWORDS = new Set(['class', 'public', 'return', 'var', 'let', 'const', 'function', 'int', 'vector', 'void', 'for', 'if', 'else', 'while', 'new']);
export function tokenizeGeneric(line) {
  const out = [];
  const re = /(\/\/.*$|\/\*.*?\*\/|^\s*\*.*$|^\s*\/\*\*.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+\b)|([A-Za-z_]\w*)|(\s+|.)/g;
  for (const m of line.matchAll(re)) {
    if (m[1]) out.push({ t: 'cm', v: m[1] });
    else if (m[2]) out.push({ t: 'str', v: m[2] });
    else if (m[3]) out.push({ t: 'num', v: m[3] });
    else if (m[4]) out.push({ t: GENERIC_KEYWORDS.has(m[4]) ? 'kw' : 'txt', v: m[4] });
    else out.push({ t: 'txt', v: m[5] });
  }
  return out;
}

export const easeOutCubic = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/** The value a counter shows `elapsed` ms into an animation of `duration` ms. */
export const countAt = (target, elapsed, duration) => Math.round(target * easeOutCubic(elapsed / duration));

/** First paragraph(s) of a problem description, trimmed for a preview card. */
export function previewText(description, paragraphs = 2) {
  return String(description || '').split(/\n{2,}/).slice(0, paragraphs).join('\n\n');
}
