var isValidBrackets = function(s) {
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const st = [];
    for (const c of s) {
        if (pairs[c]) { if (!st.length || st.pop() !== pairs[c]) return false; }
        else st.push(c);
    }
    return st.length === 0;
};
