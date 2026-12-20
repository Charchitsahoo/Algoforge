class Solution {
public:
    vector<vector<int>> allSubsets(vector<int>& nums) {
        vector<vector<int>> out; int n = nums.size();
        for (int mask = 0; mask < (1 << n); mask++) {
            vector<int> s;
            for (int i = 0; i < n; i++) if (mask >> i & 1) s.push_back(nums[i]);
            out.push_back(s);
        }
        return out;
    }
};
