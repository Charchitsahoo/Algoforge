var mergeTwoSortedLists = function(list1, list2) {
    const dummy = new ListNode(); let t = dummy;
    while (list1 && list2) {
        if (list2.val < list1.val) { t.next = list2; list2 = list2.next; }
        else { t.next = list1; list1 = list1.next; }
        t = t.next;
    }
    t.next = list1 || list2;
    return dummy.next;
};
