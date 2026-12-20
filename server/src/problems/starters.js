// Builds the starter code a user sees, from the problem's signature, so the three languages can't drift apart.
const CPP = {
  int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'string', char: 'char',
  'int[]': 'vector<int>', 'long[]': 'vector<long long>', 'double[]': 'vector<double>', 'bool[]': 'vector<bool>',
  'string[]': 'vector<string>', 'int[][]': 'vector<vector<int>>', 'char[][]': 'vector<vector<char>>',
  'string[][]': 'vector<vector<string>>', ListNode: 'ListNode*', TreeNode: 'TreeNode*',
};
const PY = {
  int: 'int', long: 'int', double: 'float', bool: 'bool', string: 'str', char: 'str',
  'int[]': 'List[int]', 'long[]': 'List[int]', 'double[]': 'List[float]', 'bool[]': 'List[bool]',
  'string[]': 'List[str]', 'int[][]': 'List[List[int]]', 'char[][]': 'List[List[str]]',
  'string[][]': 'List[List[str]]', ListNode: 'Optional[ListNode]', TreeNode: 'Optional[TreeNode]',
};
const JS = {
  int: 'number', long: 'number', double: 'number', bool: 'boolean', string: 'string', char: 'string',
  'int[]': 'number[]', 'long[]': 'number[]', 'double[]': 'number[]', 'bool[]': 'boolean[]',
  'string[]': 'string[]', 'int[][]': 'number[][]', 'char[][]': 'string[][]', 'string[][]': 'string[][]',
  ListNode: 'ListNode|null', TreeNode: 'TreeNode|null',
};

const uses = (sig, type) => [...sig.params.map((p) => p.type), sig.returns].includes(type);
const cppParam = (t) => (t.endsWith('[]') ? `${CPP[t]}&` : CPP[t]);

const CPP_LIST = `// Definition for singly-linked list.
// struct ListNode {
//     int val;
//     ListNode *next;
//     ListNode() : val(0), next(nullptr) {}
//     ListNode(int x) : val(x), next(nullptr) {}
//     ListNode(int x, ListNode *next) : val(x), next(next) {}
// };
`;
const CPP_TREE = `// Definition for a binary tree node.
// struct TreeNode {
//     int val;
//     TreeNode *left;
//     TreeNode *right;
//     TreeNode() : val(0), left(nullptr), right(nullptr) {}
//     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
//     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}
// };
`;
const PY_LIST = `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
`;
const PY_TREE = `# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
`;
const JS_LIST = ` * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
`;
const JS_TREE = ` * Definition for a binary tree node.
 * function TreeNode(val, left, right) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.left = (left===undefined ? null : left)
 *     this.right = (right===undefined ? null : right)
 * }
`;

export function generateStarters(sig) {
  const cppDefs = (uses(sig, 'ListNode') ? CPP_LIST : '') + (uses(sig, 'TreeNode') ? CPP_TREE : '');
  const cpp = `${cppDefs}${cppDefs ? '\n' : ''}class Solution {
public:
    ${CPP[sig.returns]} ${sig.name}(${sig.params.map((p) => `${cppParam(p.type)} ${p.name}`).join(', ')}) {
        
    }
};
`;

  const pyDefs = (uses(sig, 'ListNode') ? PY_LIST : '') + (uses(sig, 'TreeNode') ? PY_TREE : '');
  const python = `from typing import List, Optional

${pyDefs}${pyDefs ? '\n' : ''}class Solution:
    def ${sig.name}(self, ${sig.params.map((p) => `${p.name}: ${PY[p.type]}`).join(', ')}) -> ${PY[sig.returns]}:
        pass
`;

  const jsDefs = (uses(sig, 'ListNode') ? JS_LIST : '') + (uses(sig, 'TreeNode') ? JS_TREE : '');
  const javascript = `/**
${jsDefs}${jsDefs ? ' *\n' : ''}${sig.params.map((p) => ` * @param {${JS[p.type]}} ${p.name}`).join('\n')}
 * @return {${JS[sig.returns]}}
 */
var ${sig.name} = function(${sig.params.map((p) => p.name).join(', ')}) {
    
};
`;
  return { cpp, python, javascript };
}
