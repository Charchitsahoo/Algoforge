class Solution:
    def smallestRange(self, nums):
        import heapq
        h = [(lst[0], i, 0) for i, lst in enumerate(nums)]
        heapq.heapify(h)
        mx = max(lst[0] for lst in nums)
        best = [h[0][0], mx]
        while True:
            v, i, j = heapq.heappop(h)
            if mx - v < best[1] - best[0] or (mx - v == best[1] - best[0] and v < best[0]):
                best = [v, mx]
            if j + 1 == len(nums[i]):
                break
            nv = nums[i][j + 1]
            mx = max(mx, nv)
            heapq.heappush(h, (nv, i, j + 1))
        return best
