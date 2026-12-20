class Solution:
    def rotateRight(self, head, k):
        if not head:
            return None
        nodes = []
        while head:
            nodes.append(head)
            head = head.next
        n = len(nodes)
        k %= n
        if k == 0:
            return nodes[0]
        nodes[-1].next = nodes[0]
        nodes[n - k - 1].next = None
        return nodes[n - k]
