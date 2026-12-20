class Solution:
    def kthLargestElement(self, nums, k):
        import heapq
        return heapq.nlargest(k, nums)[-1]
