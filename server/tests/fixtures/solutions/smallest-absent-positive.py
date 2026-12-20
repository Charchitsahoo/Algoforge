class Solution:
    def smallestAbsentPositive(self, nums):
        present = set(nums)
        x = 1
        while x in present:
            x += 1
        return x
