class Solution:
    def countDivisibleSubarrays(self, nums, k):
        cnt = [0] * k
        cnt[0] = 1
        p = 0
        ans = 0
        for x in nums:
            p = (p + x) % k
            ans += cnt[p]
            cnt[p] += 1
        return ans
