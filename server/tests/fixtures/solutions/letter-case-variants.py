class Solution:
    def letterCaseVariants(self, s):
        import itertools
        opts = [(c.lower(), c.upper()) if c.isalpha() else (c,) for c in s]
        return sorted(set(''.join(p) for p in itertools.product(*opts)))
