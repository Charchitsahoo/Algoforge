class Solution:
    def medianOfTwoSorted(self, a, b):
        m = sorted(a + b)
        n = len(m)
        return float(m[n // 2]) if n % 2 else (m[n // 2 - 1] + m[n // 2]) / 2.0
