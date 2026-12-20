class Solution:
    def distinctSubsets(self, nums):
        nums = sorted(nums)
        res = [[]]
        out = []
        def go(start, cur):
            out.append(list(cur))
            for i in range(start, len(nums)):
                if i > start and nums[i] == nums[i - 1]:
                    continue
                cur.append(nums[i])
                go(i + 1, cur)
                cur.pop()
        go(0, [])
        return out
