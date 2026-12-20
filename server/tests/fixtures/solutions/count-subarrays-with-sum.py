class Solution:
    def countSubarraysWithSum(self, nums, k):
        seen = {0: 1}
        p = 0
        ans = 0
        for x in nums:
            p += x
            ans += seen.get(p - k, 0)
            seen[p] = seen.get(p, 0) + 1
        return ans
