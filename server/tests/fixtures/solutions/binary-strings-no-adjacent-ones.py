class Solution:
    def generateStrings(self, n):
        out = []
        def go(cur):
            if len(cur) == n:
                out.append(cur)
                return
            go(cur + '0')
            if not cur.endswith('1'):
                go(cur + '1')
        go('')
        return out
