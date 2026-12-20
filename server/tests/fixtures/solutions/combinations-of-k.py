class Solution:
    def combinations(self, n, k):
        import itertools
        return [list(c) for c in itertools.combinations(range(1, n + 1), k)]
