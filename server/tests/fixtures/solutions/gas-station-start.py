class Solution:
    def canCompleteCircuit(self, gas, cost):
        total = tank = start = 0
        for i in range(len(gas)):
            d = gas[i] - cost[i]
            total += d
            tank += d
            if tank < 0:
                start = i + 1
                tank = 0
        return -1 if total < 0 else start
