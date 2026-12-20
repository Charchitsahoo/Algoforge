class Solution:
    def evaluatePostfix(self, tokens):
        st = []
        for t in tokens:
            if t in '+-*/' and len(t) == 1:
                b = st.pop()
                a = st.pop()
                st.append(a + b if t == '+' else a - b if t == '-' else a * b if t == '*' else int(a / b))
            else:
                st.append(int(t))
        return st[0]
