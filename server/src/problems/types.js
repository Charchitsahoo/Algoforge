// Wire types shared by problems, drivers and the server-side comparison.
// int/long/double/bool/string/char, one- and two-dimensional arrays of them, ListNode and TreeNode.
// ListNode travels as an int array. TreeNode travels as a level-order array with null for gaps.
export const SCALARS = ['int', 'long', 'double', 'bool', 'string', 'char'];
export const TYPES = [
  ...SCALARS,
  'int[]', 'long[]', 'double[]', 'bool[]', 'string[]',
  'int[][]', 'char[][]', 'string[][]',
  'ListNode', 'TreeNode',
];
// Any declared type, plus the row type of a 2D array (for example `char[]` inside `char[][]`).
const isKnownType = (t) => TYPES.includes(t) || (t.endsWith('[]') && SCALARS.includes(t.slice(0, -2)));
const INT_MIN = -2147483648;
const INT_MAX = 2147483647;

/** Returns an error string, or null when `v` is a valid value of `type`. */
export function validateValue(type, v) {
  if (!isKnownType(type)) return `unknown type ${type}`;
  switch (type) {
    case 'int':
      return Number.isInteger(v) && v >= INT_MIN && v <= INT_MAX ? null : `not an int: ${JSON.stringify(v)}`;
    case 'long':
      return Number.isSafeInteger(v) ? null : `not a safe long: ${JSON.stringify(v)}`;
    case 'double':
      return typeof v === 'number' && Number.isFinite(v) ? null : `not a double: ${JSON.stringify(v)}`;
    case 'bool':
      return typeof v === 'boolean' ? null : `not a bool: ${JSON.stringify(v)}`;
    case 'string':
      return typeof v === 'string' ? null : `not a string: ${JSON.stringify(v)}`;
    case 'char':
      return typeof v === 'string' && [...v].length === 1 ? null : `not a char: ${JSON.stringify(v)}`;
    case 'ListNode':
      return validateValue('int[]', v);
    case 'TreeNode': {
      if (!Array.isArray(v)) return 'tree must be an array';
      for (const x of v) if (x !== null && validateValue('int', x)) return `bad tree value ${JSON.stringify(x)}`;
      if (v.length && v[0] === null) return 'tree root cannot be null';
      return null;
    }
    default: {
      if (!type.endsWith('[]')) return `unhandled type ${type}`;
      if (!Array.isArray(v)) return `expected an array for ${type}`;
      const inner = type.slice(0, -2);
      for (const item of v) {
        const err = validateValue(inner, item);
        if (err) return err;
      }
      return null;
    }
  }
}
