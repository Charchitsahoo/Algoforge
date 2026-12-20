import heapq
class Solution:
    def mergeKLists(self, lists):
        return list(heapq.merge(*lists))
