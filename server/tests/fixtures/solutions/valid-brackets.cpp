class Solution {
public:
    bool isValidBrackets(string s) {
        string st;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') st += c;
            else {
                if (st.empty()) return false;
                char o = st.back(); st.pop_back();
                if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
            }
        }
        return st.empty();
    }
};
