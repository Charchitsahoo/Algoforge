class Solution:
    def tribonacci(self, n):
        t = [0, 1, 1]
        while len(t) <= n:
            t.append(t[-1] + t[-2] + t[-3])
        return t[n]
