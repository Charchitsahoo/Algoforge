class Solution:
    def minRefuelStops(self, target, startFuel, stations):
        import heapq
        h = []
        reach = startFuel
        stops = 0
        for pos, fuel in stations + [[target, 0]]:
            while reach < pos:
                if not h:
                    return -1
                reach += -heapq.heappop(h)
                stops += 1
            heapq.heappush(h, -fuel)
        return stops
