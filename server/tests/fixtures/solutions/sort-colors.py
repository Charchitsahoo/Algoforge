class Solution:
    def sortColors(self, nums):
        a = list(nums)
        lo = mid = 0; hi = len(a) - 1
        while mid <= hi:
            if a[mid] == 0:
                a[lo], a[mid] = a[mid], a[lo]; lo += 1; mid += 1
            elif a[mid] == 1:
                mid += 1
            else:
                a[mid], a[hi] = a[hi], a[mid]; hi -= 1
        return a
