class Solution:
    def permutationsInOrder(self, nums):
        from itertools import permutations
        return [list(p) for p in permutations(nums)]
