class Solution:
    def maxXorPair(self, nums):
        trie = {}
        best = 0
        def insert(x):
            node = trie
            for b in range(29, -1, -1):
                node = node.setdefault((x >> b) & 1, {})
        def query(x):
            node = trie
            r = 0
            for b in range(29, -1, -1):
                bit = (x >> b) & 1
                if (1 - bit) in node:
                    r |= 1 << b
                    node = node[1 - bit]
                else:
                    node = node[bit]
            return r
        insert(nums[0])
        for x in nums[1:]:
            best = max(best, query(x))
            insert(x)
        return best
