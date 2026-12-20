class Solution:
    def trappedRainWater(self, heights):
        l, r = 0, len(heights) - 1
        lm = rm = total = 0
        while l < r:
            if heights[l] < heights[r]:
                lm = max(lm, heights[l])
                total += lm - heights[l]
                l += 1
            else:
                rm = max(rm, heights[r])
                total += rm - heights[r]
                r -= 1
        return total
