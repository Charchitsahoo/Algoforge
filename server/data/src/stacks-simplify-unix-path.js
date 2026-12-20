import { rng, int } from '../lib.js';

export default {
  slug: 'simplify-unix-path',
  title: 'Simplify a File Path',
  topic: 'stacks-queues',
  difficulty: 'medium',
  tags: ['stack', 'strings', 'path'],
  description: `Given an absolute Unix-style file path \`path\` (it always starts with \`/\`), return its **canonical form**:

- \`.\` means the current directory and is ignored.
- \`..\` means go up one directory (at the root it stays at the root).
- Multiple consecutive slashes count as a single slash.
- Any other sequence of characters, including names such as \`...\` or \`.hidden\`, is an ordinary directory or file name.

The canonical path starts with a single \`/\`, separates names with a single \`/\`, and does **not** end with \`/\` (except when it is just the root \`/\`).`,
  constraints: ['1 <= path.length <= 3000', 'path consists of letters, digits, ".", "_" and "/"', 'path is an absolute path starting with "/"'],
  signature: { name: 'simplifyPath', params: [{ name: 'path', type: 'string' }], returns: 'string' },
  compare: 'exact',
  examples: [
    { args: ['/home/'], explanation: 'The trailing slash is removed.' },
    { args: ['/../'], explanation: 'Going up from the root stays at the root.' },
    { args: ['/a/./b/../../c/'], explanation: '/a/./b becomes /a/b; ".." twice returns to the root; then c.' },
  ],
  hints: [
    'Split the path on "/" and look at each component separately.',
    'Empty components and "." do nothing. ".." pops the last directory if there is one. Anything else is pushed.',
    'Join the stack with "/" and put a "/" in front.',
  ],
  approach: `Use a stack of directory names. Split the path on '/' and process each part: skip empty strings and '.', pop the stack on '..' when it is non-empty, and push every other part (including names like '...'). The answer is '/' followed by the stack joined with '/'; an empty stack yields just '/'.`,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  solve([path]) {
    const st = [];
    for (const part of path.split('/')) {
      if (part === '' || part === '.') continue;
      if (part === '..') { st.pop(); continue; }
      st.push(part);
    }
    return '/' + st.join('/');
  },
  brute([path]) {
    // manual tokenizer with an index into a fixed array
    const names = [];
    let top = 0;
    let i = 0;
    while (i < path.length) {
      while (i < path.length && path[i] === '/') i++;
      let j = i;
      while (j < path.length && path[j] !== '/') j++;
      const tok = path.slice(i, j);
      i = j;
      if (tok.length === 0 || tok === '.') continue;
      if (tok === '..') { if (top > 0) top--; } else { names[top++] = tok; }
    }
    let out = '';
    for (let k = 0; k < top; k++) out += '/' + names[k];
    return out === '' ? '/' : out;
  },
  hidden() {
    const r = rng(6510);
    const tests = [['/home/'], ['/../'], ['/a/./b/../../c/'], ['/'], ['/home//foo/'], ['/...'], ['/a/../../b'], ['/.hidden/..'], ['/a/b/c'], ['////'], ['/a//b////c/d//././/..']];
    const parts = ['a', 'b', 'cd', '..', '.', '', '...', 'x_1', '.hid', '..a', 'a..'];
    for (const n of [5, 20, 80, 300, 800]) {
      let s = '';
      for (let i = 0; i < n; i++) s += '/' + parts[int(r, 0, parts.length - 1)];
      if (r() < 0.5) s += '/';
      tests.push([s.slice(0, 3000) || '/']);
    }
    return tests;
  },
};
