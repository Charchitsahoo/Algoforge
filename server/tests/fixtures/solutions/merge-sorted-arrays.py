class Solution:
    def mergeSorted(self, a, b):
        import heapq
        return list(heapq.merge(a, b))
