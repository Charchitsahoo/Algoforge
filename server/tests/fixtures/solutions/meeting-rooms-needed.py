class Solution:
    def minMeetingRooms(self, meetings):
        import heapq
        ends = []
        best = 0
        for s, e in sorted(meetings):
            while ends and ends[0] <= s:
                heapq.heappop(ends)
            heapq.heappush(ends, e)
            best = max(best, len(ends))
        return best
