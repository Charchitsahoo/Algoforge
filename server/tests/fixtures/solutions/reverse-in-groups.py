class Solution:
    def reverseInGroups(self, head, k):
        dummy = ListNode(0, head)
        gp = dummy
        while True:
            kth = gp
            for _ in range(k):
                kth = kth.next if kth else None
            if not kth:
                break
            nxt = kth.next
            prev, cur = nxt, gp.next
            while cur is not nxt:
                cur.next, prev, cur = prev, cur, cur.next
            old = gp.next
            gp.next = kth
            gp = old
        return dummy.next
