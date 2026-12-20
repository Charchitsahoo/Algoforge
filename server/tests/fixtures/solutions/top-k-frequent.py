class Solution:
    def topKFrequent(self, nums, k):
        from collections import Counter
        return [v for v, _ in Counter(nums).most_common(k)]
