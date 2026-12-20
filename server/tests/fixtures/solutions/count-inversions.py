class Solution:
    def countInversions(self, nums):
        def sort(a):
            if len(a) < 2:
                return a, 0
            mid = len(a) // 2
            l, x = sort(a[:mid])
            r, y = sort(a[mid:])
            out, i, j, inv = [], 0, 0, x + y
            while i < len(l) and j < len(r):
                if l[i] <= r[j]:
                    out.append(l[i])
                    i += 1
                else:
                    out.append(r[j])
                    j += 1
                    inv += len(l) - i
            out += l[i:] + r[j:]
            return out, inv
        return sort(nums)[1]
