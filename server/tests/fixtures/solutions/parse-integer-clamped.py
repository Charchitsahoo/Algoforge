class Solution:
    def parseInteger(self, s):
        import re
        m = re.match(r' *([+-]?)(\d+)', s)
        if not m:
            return 0
        v = int(m.group(2))
        if m.group(1) == '-':
            v = -v
        return max(-2**31, min(2**31 - 1, v))
