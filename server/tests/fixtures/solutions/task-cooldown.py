class Solution:
    def minimumTime(self, tasks, n):
        from collections import Counter
        c = Counter(tasks)
        m = max(c.values())
        top = sum(1 for v in c.values() if v == m)
        return max(len(tasks), (m - 1) * (n + 1) + top)
