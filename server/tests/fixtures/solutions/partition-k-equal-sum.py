class Solution:
    def canPartitionKSubsets(self, nums, k):
        total = sum(nums)
        if total % k:
            return False
        target = total // k
        a = sorted(nums, reverse=True)
        if a[0] > target:
            return False
        buckets = [0] * k
        def go(i):
            if i == len(a):
                return True
            tried = set()
            for b in range(k):
                if buckets[b] + a[i] > target or buckets[b] in tried:
                    continue
                tried.add(buckets[b])
                buckets[b] += a[i]
                if go(i + 1):
                    return True
                buckets[b] -= a[i]
            return False
        return go(0)
