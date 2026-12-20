from collections import defaultdict
class Solution:
    def subarraysWithKDistinct(self, nums, k):
        def at_most(K):
            if K == 0:
                return 0
            f = defaultdict(int); left = res = 0
            for right, v in enumerate(nums):
                f[v] += 1
                while len(f) > K:
                    u = nums[left]; left += 1
                    f[u] -= 1
                    if f[u] == 0:
                        del f[u]
                res += right - left + 1
            return res
        return at_most(k) - at_most(k - 1)
