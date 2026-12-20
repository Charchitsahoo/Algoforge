class Solution:
    def tripletsSummingToZero(self, nums):
        a = sorted(nums)
        out = []
        for i in range(len(a) - 2):
            if i and a[i] == a[i - 1]:
                continue
            l, r = i + 1, len(a) - 1
            while l < r:
                t = a[i] + a[l] + a[r]
                if t < 0:
                    l += 1
                elif t > 0:
                    r -= 1
                else:
                    out.append([a[i], a[l], a[r]])
                    l += 1
                    r -= 1
                    while l < r and a[l] == a[l - 1]:
                        l += 1
                    while l < r and a[r] == a[r + 1]:
                        r -= 1
        return out
