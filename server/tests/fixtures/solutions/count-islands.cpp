class Solution {
public:
    int countIslands(vector<vector<char>>& grid) {
        int r = grid.size(), c = r ? grid[0].size() : 0, count = 0;
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) {
            if (grid[i][j] != '1') continue;
            count++;
            vector<pair<int,int>> st{{i, j}}; grid[i][j] = '0';
            while (!st.empty()) {
                auto [x, y] = st.back(); st.pop_back();
                int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1};
                for (int k = 0; k < 4; k++) {
                    int a = x + dx[k], b = y + dy[k];
                    if (a >= 0 && a < r && b >= 0 && b < c && grid[a][b] == '1') { grid[a][b] = '0'; st.push_back({a, b}); }
                }
            }
        }
        return count;
    }
};
