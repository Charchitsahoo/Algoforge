class Solution:
    def findInsertPosition(self, nums, target):
        import bisect
        return bisect.bisect_left(nums, target)
