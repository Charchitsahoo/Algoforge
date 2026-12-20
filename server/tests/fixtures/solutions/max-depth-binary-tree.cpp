class Solution {
public:
    int maxDepthBinaryTree(TreeNode* root) {
        if (!root) return 0;
        queue<TreeNode*> q; q.push(root); int d = 0;
        while (!q.empty()) {
            d++;
            for (size_t k = q.size(); k > 0; k--) {
                TreeNode* n = q.front(); q.pop();
                if (n->left) q.push(n->left);
                if (n->right) q.push(n->right);
            }
        }
        return d;
    }
};
