class Solution:
    def relativeSortArray(self, arr1, arr2):
        pos = {v: i for i, v in enumerate(arr2)}
        return sorted(arr1, key=lambda v: (0, pos[v]) if v in pos else (1, v))
