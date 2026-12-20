class Solution:
    def fewestCoins(self, coins, amount):
        best = [0] + [10 ** 9] * amount
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a and best[a - c] + 1 < best[a]:
                    best[a] = best[a - c] + 1
        return -1 if best[amount] >= 10 ** 9 else best[amount]
