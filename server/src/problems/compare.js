// Server-side comparison of a program's actual return value against the expected value.
// Expected values never reach the sandbox, so this runs only in the API process.
export const COMPARE_MODES = ['exact', 'float', 'unordered', 'unordered_nested'];
const key = (x) => JSON.stringify(x);
const sortedByJson = (a) => [...a].sort((p, q) => (key(p) < key(q) ? -1 : key(p) > key(q) ? 1 : 0));

function deepEqual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  return false;
}

function floatEqual(a, b, tol = 1e-6) {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => floatEqual(x, b[i], tol));
  return a === b;
}

export function compareValues(mode, actual, expected) {
  switch (mode) {
    case 'exact':
      return deepEqual(actual, expected);
    case 'float':
      return floatEqual(actual, expected);
    case 'unordered':
      return Array.isArray(actual) && Array.isArray(expected) && deepEqual(sortedByJson(actual), sortedByJson(expected));
    case 'unordered_nested': {
      if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
      const norm = (rows) => sortedByJson(rows.map((r) => (Array.isArray(r) ? sortedByJson(r) : r)));
      return deepEqual(norm(actual), norm(expected));
    }
    default:
      throw new Error(`unknown compare mode ${mode}`);
  }
}
