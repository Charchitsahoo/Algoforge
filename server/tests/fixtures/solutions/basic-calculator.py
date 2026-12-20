class Solution:
    def calculate(self, s):
        st = []; res = num = 0; sign = 1
        for c in s:
            if c.isdigit():
                num = num * 10 + int(c)
            elif c in '+-':
                res += sign * num; num = 0; sign = 1 if c == '+' else -1
            elif c == '(':
                st.append(res); st.append(sign); res = 0; sign = 1; num = 0
            elif c == ')':
                res += sign * num; num = 0
                sg = st.pop(); prev = st.pop()
                res = prev + sg * res; sign = 1
        return res + sign * num
