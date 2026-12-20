class Solution:
    def kSmallestPairSums(self, nums1, nums2, k):
        import heapq
        h = [(nums1[i] + nums2[0], i, 0) for i in range(min(len(nums1), k))]
        heapq.heapify(h)
        out = []
        while h and len(out) < k:
            s, i, j = heapq.heappop(h)
            out.append(s)
            if j + 1 < len(nums2):
                heapq.heappush(h, (nums1[i] + nums2[j + 1], i, j + 1))
        return out
