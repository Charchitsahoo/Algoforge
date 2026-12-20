class Solution {
public:
    vector<vector<int>> levelOrderValues(TreeNode* root) {
        vector<vector<int>> out;
        if (!root) return out;
        vector<TreeNode*> level{root};
        while (!level.empty()) {
            vector<int> vals; vector<TreeNode*> next;
            for (TreeNode* n : level) {
                vals.push_back(n->val);
                if (n->left) next.push_back(n->left);
                if (n->right) next.push_back(n->right);
            }
            out.push_back(vals); level = next;
        }
        return out;
    }
};
