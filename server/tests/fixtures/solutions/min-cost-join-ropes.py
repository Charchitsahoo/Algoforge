class Solution:
    def connectSticks(self, sticks):
        import heapq
        h = list(sticks)
        heapq.heapify(h)
        total = 0
        while len(h) > 1:
            a = heapq.heappop(h)
            b = heapq.heappop(h)
            total += a + b
            heapq.heappush(h, a + b)
        return total
