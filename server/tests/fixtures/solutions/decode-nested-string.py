class Solution:
    def decodeString(self, s):
        import re
        # repeatedly expand the innermost brackets
        pat = re.compile(r'(\d+)\[([a-z]*)\]')
        while True:
            t = pat.sub(lambda m: m.group(2) * int(m.group(1)), s)
            if t == s:
                return s
            s = t
