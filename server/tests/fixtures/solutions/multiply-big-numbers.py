class Solution:
    def multiply(self, num1, num2):
        m, n = len(num1), len(num2)
        res = [0] * (m + n)
        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                p = int(num1[i]) * int(num2[j]) + res[i + j + 1]
                res[i + j + 1] = p % 10
                res[i + j] += p // 10
        s = ''.join(map(str, res)).lstrip('0')
        return s or '0'
