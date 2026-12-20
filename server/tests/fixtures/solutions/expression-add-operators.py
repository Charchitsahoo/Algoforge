class Solution:
    def addOperators(self, num, target):
        out = []
        def go(i, expr, total, last):
            if i == len(num):
                if total == target:
                    out.append(expr)
                return
            for j in range(i, len(num)):
                if j > i and num[i] == '0':
                    break
                piece = num[i:j + 1]
                v = int(piece)
                if i == 0:
                    go(j + 1, piece, v, v)
                else:
                    go(j + 1, expr + '+' + piece, total + v, v)
                    go(j + 1, expr + '-' + piece, total - v, -v)
                    go(j + 1, expr + '*' + piece, total - last + last * v, last * v)
        go(0, '', 0, 0)
        return sorted(out)
