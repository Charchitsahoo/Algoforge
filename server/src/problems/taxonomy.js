// Fixed topic list and difficulty scale. The keys are what the API and URLs use.
export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const DIFFICULTY_RANK = { easy: 1, medium: 2, hard: 3 };

// `target` is the planned size of the full library (300 problems: 90 easy, 150 medium, 60 hard).
export const TOPICS = [
  { key: 'arrays-hashing', name: 'Arrays & Hashing', target: { easy: 14, medium: 20, hard: 6 } },
  { key: 'strings', name: 'Strings', target: { easy: 9, medium: 12, hard: 4 } },
  { key: 'binary-search', name: 'Binary Search', target: { easy: 8, medium: 12, hard: 5 } },
  { key: 'sorting', name: 'Sorting', target: { easy: 5, medium: 7, hard: 3 } },
  { key: 'two-pointers-sliding-window', name: 'Two Pointers & Sliding Window', target: { easy: 7, medium: 9, hard: 4 } },
  { key: 'linked-lists', name: 'Linked Lists', target: { easy: 7, medium: 9, hard: 4 } },
  { key: 'recursion-backtracking', name: 'Recursion & Backtracking', target: { easy: 6, medium: 14, hard: 5 } },
  { key: 'bit-manipulation', name: 'Bit Manipulation', target: { easy: 6, medium: 7, hard: 2 } },
  { key: 'stacks-queues', name: 'Stacks & Queues', target: { easy: 6, medium: 10, hard: 4 } },
  { key: 'trees-bst', name: 'Trees & BST', target: { easy: 9, medium: 15, hard: 6 } },
  { key: 'heaps-greedy', name: 'Heaps & Greedy', target: { easy: 5, medium: 10, hard: 5 } },
  { key: 'graphs', name: 'Graphs', target: { easy: 5, medium: 15, hard: 5 } },
  { key: 'dynamic-programming', name: 'Dynamic Programming', target: { easy: 3, medium: 10, hard: 7 } },
];
export const TOPIC_KEYS = TOPICS.map((t) => t.key);
export const LANGUAGES = ['cpp', 'python', 'javascript'];

// Submission outcomes, best first. Stored as a number so "best" is a single $max update.
export const STATUS_RANK = { accepted: 5, wrong_answer: 4, time_limit: 3, runtime_error: 2, compile_error: 1 };
export const RANK_STATUS = Object.fromEntries(Object.entries(STATUS_RANK).map(([k, v]) => [v, k]));
