class Solution:
    def carFleet(self, target, position, speed):
        cars = sorted(zip(position, speed), reverse=True)
        cnt = 0; lead = None
        for p, s in cars:
            d = target - p
            if lead is None or d * lead[1] > lead[0] * s:
                cnt += 1; lead = (d, s)
        return cnt
