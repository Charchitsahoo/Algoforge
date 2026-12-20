class Solution:
    def largestNumberArrangement(self, nums):
        from functools import cmp_to_key
        s = sorted(map(str, nums), key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
        return '0' if s[0] == '0' else ''.join(s)
