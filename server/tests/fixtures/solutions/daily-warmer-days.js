var daysUntilWarmer = function(temps) {
    const ans = new Array(temps.length).fill(0), st = [];
    for (let i = 0; i < temps.length; i++) {
        while (st.length && temps[st[st.length - 1]] < temps[i]) { const j = st.pop(); ans[j] = i - j; }
        st.push(i);
    }
    return ans;
};
