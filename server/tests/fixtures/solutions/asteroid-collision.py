class Solution:
    def asteroidCollision(self, asteroids):
        st = []
        for a in asteroids:
            while a < 0 and st and st[-1] > 0:
                if st[-1] < -a:
                    st.pop()
                    continue
                if st[-1] == -a:
                    st.pop()
                a = 0
                break
            if a != 0:
                st.append(a)
        return st
