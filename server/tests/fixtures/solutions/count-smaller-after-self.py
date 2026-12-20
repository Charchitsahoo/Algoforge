class Solution:
    def countSmaller(self, nums):
        size = 20003
        bit = [0] * (size + 1)
        out = [0] * len(nums)
        for i in range(len(nums) - 1, -1, -1):
            j = nums[i] + 10001 - 1
            s = 0
            while j > 0:
                s += bit[j]; j -= j & -j
            out[i] = s
            j = nums[i] + 10001
            while j <= size:
                bit[j] += 1; j += j & -j
        return out
