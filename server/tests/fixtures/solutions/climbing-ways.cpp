class Solution {
public:
    int climbingWays(int n) {
        long long a = 1, b = 1;
        for (int i = 2; i <= n; i++) { long long c = a + b; a = b; b = c; }
        return (int)b;
    }
};
