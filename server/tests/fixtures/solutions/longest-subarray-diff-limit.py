class Solution:
    def longestSubarray(self, nums, limit):
        from collections import deque
        mx, mn = deque(), deque()
        left = best = 0
        for right, v in enumerate(nums):
            while mx and nums[mx[-1]] <= v:
                mx.pop()
            mx.append(right)
            while mn and nums[mn[-1]] >= v:
                mn.pop()
            mn.append(right)
            while nums[mx[0]] - nums[mn[0]] > limit:
                left += 1
                if mx[0] < left:
                    mx.popleft()
                if mn[0] < left:
                    mn.popleft()
            best = max(best, right - left + 1)
        return best
