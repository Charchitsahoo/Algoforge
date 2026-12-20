class Solution:
    def cancelAdjacent(self, s):
        out = []
        for ch in s:
            if out and out[-1] == ch:
                out.pop()
            else:
                out.append(ch)
        return ''.join(out)
