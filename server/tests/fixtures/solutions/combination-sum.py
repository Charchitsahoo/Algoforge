class Solution:
    def combinationsWithReuse(self, candidates, target):
        out = []
        def go(start, left, cur):
            if left == 0:
                out.append(cur[:])
                return
            for i in range(start, len(candidates)):
                if candidates[i] <= left:
                    cur.append(candidates[i])
                    go(i, left - candidates[i], cur)
                    cur.pop()
        go(0, target, [])
        return out
