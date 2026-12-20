from typing import Optional

class Solution:
    def mergeTwoSortedLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode()
        t = dummy
        while list1 and list2:
            if list2.val < list1.val:
                t.next, list2 = list2, list2.next
            else:
                t.next, list1 = list1, list1.next
            t = t.next
        t.next = list1 or list2
        return dummy.next
