class Solution:
    def firstAndLastPosition(self, nums, target):
        import bisect
        l = bisect.bisect_left(nums, target)
        if l == len(nums) or nums[l] != target:
            return [-1, -1]
        return [l, bisect.bisect_right(nums, target) - 1]
