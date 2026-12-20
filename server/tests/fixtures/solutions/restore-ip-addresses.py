class Solution:
    def restoreIpAddresses(self, s):
        out = []
        def go(i, parts):
            if len(parts) == 4:
                if i == len(s):
                    out.append('.'.join(parts))
                return
            for ln in range(1, 4):
                if i + ln > len(s):
                    break
                piece = s[i:i + ln]
                if len(piece) > 1 and piece[0] == '0':
                    continue
                if int(piece) > 255:
                    continue
                go(i + ln, parts + [piece])
        go(0, [])
        return sorted(out)
