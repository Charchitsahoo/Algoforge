// ---- AlgoForge driver: appended after the user's solution. Runs every test in one process. ----
namespace af {

struct JV {
  char t = 'z';  // z null, b bool, d number, s string, a array
  bool b = false;
  string s;
  vector<JV> a;
};

static void putUtf8(string& o, unsigned cp) {
  if (cp < 0x80) o += (char)cp;
  else if (cp < 0x800) { o += (char)(0xC0 | (cp >> 6)); o += (char)(0x80 | (cp & 0x3F)); }
  else if (cp < 0x10000) { o += (char)(0xE0 | (cp >> 12)); o += (char)(0x80 | ((cp >> 6) & 0x3F)); o += (char)(0x80 | (cp & 0x3F)); }
  else { o += (char)(0xF0 | (cp >> 18)); o += (char)(0x80 | ((cp >> 12) & 0x3F)); o += (char)(0x80 | ((cp >> 6) & 0x3F)); o += (char)(0x80 | (cp & 0x3F)); }
}

struct Parser {
  const string& s;
  size_t p = 0;
  explicit Parser(const string& str) : s(str) {}
  void ws() { while (p < s.size() && (s[p] == ' ' || s[p] == '\t' || s[p] == '\r' || s[p] == '\n')) p++; }
  [[noreturn]] void bad() { throw runtime_error("invalid test input"); }
  JV parse() {
    ws();
    if (p >= s.size()) bad();
    char c = s[p];
    JV v;
    if (c == '[') {
      v.t = 'a';
      p++;
      ws();
      if (p < s.size() && s[p] == ']') { p++; return v; }
      while (true) {
        v.a.push_back(parse());
        ws();
        if (p < s.size() && s[p] == ',') { p++; continue; }
        if (p < s.size() && s[p] == ']') { p++; break; }
        bad();
      }
      return v;
    }
    if (c == '"') {
      v.t = 's';
      p++;
      while (p < s.size() && s[p] != '"') {
        char d = s[p++];
        if (d != '\\') { v.s += d; continue; }
        if (p >= s.size()) bad();
        char e = s[p++];
        switch (e) {
          case 'n': v.s += '\n'; break;
          case 't': v.s += '\t'; break;
          case 'r': v.s += '\r'; break;
          case 'b': v.s += '\b'; break;
          case 'f': v.s += '\f'; break;
          case 'u': {
            if (p + 4 > s.size()) bad();
            unsigned cp = (unsigned)stoul(s.substr(p, 4), nullptr, 16);
            p += 4;
            if (cp >= 0xD800 && cp < 0xDC00 && p + 6 <= s.size() && s[p] == '\\' && s[p + 1] == 'u') {
              unsigned lo = (unsigned)stoul(s.substr(p + 2, 4), nullptr, 16);
              if (lo >= 0xDC00 && lo < 0xE000) { cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00); p += 6; }
            }
            putUtf8(v.s, cp);
            break;
          }
          default: v.s += e;  // \" \\ \/
        }
      }
      if (p >= s.size()) bad();
      p++;
      return v;
    }
    if (c == 't') { p += 4; v.t = 'b'; v.b = true; return v; }
    if (c == 'f') { p += 5; v.t = 'b'; return v; }
    if (c == 'n') { p += 4; v.t = 'z'; return v; }
    size_t st = p;
    while (p < s.size() && (isdigit((unsigned char)s[p]) || s[p] == '-' || s[p] == '+' || s[p] == '.' || s[p] == 'e' || s[p] == 'E')) p++;
    if (st == p) bad();
    v.t = 'd';
    v.s = s.substr(st, p - st);
    return v;
  }
};

static void quote(string& o, const string& x) {
  o += '"';
  for (unsigned char c : x) {
    switch (c) {
      case '"': o += "\\\""; break;
      case '\\': o += "\\\\"; break;
      case '\n': o += "\\n"; break;
      case '\r': o += "\\r"; break;
      case '\t': o += "\\t"; break;
      default:
        if (c < 0x20) { char buf[8]; snprintf(buf, sizeof buf, "\\u%04x", c); o += buf; }
        else o += (char)c;
    }
  }
  o += '"';
}

template <class T> struct C;

template <> struct C<int> {
  static int from(const JV& v) { if (v.t != 'd') throw runtime_error("expected a number"); return (int)stoll(v.s); }
  static void to(string& o, int x) { o += to_string(x); }
};
template <> struct C<long long> {
  static long long from(const JV& v) { if (v.t != 'd') throw runtime_error("expected a number"); return stoll(v.s); }
  static void to(string& o, long long x) { o += to_string(x); }
};
template <> struct C<double> {
  static double from(const JV& v) { if (v.t != 'd') throw runtime_error("expected a number"); return stod(v.s); }
  static void to(string& o, double x) {
    if (!isfinite(x)) throw runtime_error("the returned number is not finite");
    char buf[40];
    snprintf(buf, sizeof buf, "%.17g", x);
    o += buf;
  }
};
template <> struct C<bool> {
  static bool from(const JV& v) { if (v.t != 'b') throw runtime_error("expected a boolean"); return v.b; }
  static void to(string& o, bool x) { o += x ? "true" : "false"; }
};
template <> struct C<string> {
  static string from(const JV& v) { if (v.t != 's') throw runtime_error("expected a string"); return v.s; }
  static void to(string& o, const string& x) { quote(o, x); }
};
template <> struct C<char> {
  static char from(const JV& v) { if (v.t != 's' || v.s.empty()) throw runtime_error("expected a character"); return v.s[0]; }
  static void to(string& o, char x) { quote(o, string(1, x)); }
};
template <class T> struct C<vector<T>> {
  static vector<T> from(const JV& v) {
    if (v.t != 'a') throw runtime_error("expected an array");
    vector<T> r;
    r.reserve(v.a.size());
    for (const JV& e : v.a) r.push_back(C<T>::from(e));
    return r;
  }
  static void to(string& o, const vector<T>& x) {
    o += '[';
    for (size_t i = 0; i < x.size(); i++) {
      if (i) o += ',';
      C<T>::to(o, x[i]);
    }
    o += ']';
  }
};
template <> struct C<ListNode*> {
  static ListNode* from(const JV& v) {
    vector<int> vals = C<vector<int>>::from(v);
    ListNode* head = nullptr;
    for (size_t i = vals.size(); i-- > 0;) head = new ListNode(vals[i], head);
    return head;
  }
  static void to(string& o, ListNode* n) {
    o += '[';
    size_t count = 0;
    for (; n; n = n->next) {
      if (count++) o += ',';
      o += to_string(n->val);
      if (count > 1000000) throw runtime_error("the returned linked list is too long, or it has a cycle");
    }
    o += ']';
  }
};
template <> struct C<TreeNode*> {
  static TreeNode* from(const JV& v) {
    if (v.t != 'a') throw runtime_error("expected an array");
    if (v.a.empty()) return nullptr;
    TreeNode* root = new TreeNode(C<int>::from(v.a[0]));
    vector<TreeNode*> q{root};
    size_t qi = 0, i = 1;
    while (qi < q.size() && i < v.a.size()) {
      TreeNode* n = q[qi++];
      if (i < v.a.size() && v.a[i].t != 'z') { n->left = new TreeNode(C<int>::from(v.a[i])); q.push_back(n->left); }
      i++;
      if (i < v.a.size() && v.a[i].t != 'z') { n->right = new TreeNode(C<int>::from(v.a[i])); q.push_back(n->right); }
      i++;
    }
    return root;
  }
  static void to(string& o, TreeNode* root) {
    vector<string> out;
    if (root) {
      vector<TreeNode*> q{root};
      size_t qi = 0;
      while (qi < q.size()) {
        TreeNode* n = q[qi++];
        if (!n) { out.push_back("null"); continue; }
        out.push_back(to_string(n->val));
        q.push_back(n->left);
        q.push_back(n->right);
        if (out.size() > 1000000) throw runtime_error("the returned tree is too large, or it has a cycle");
      }
    }
    while (!out.empty() && out.back() == "null") out.pop_back();
    o += '[';
    for (size_t i = 0; i < out.size(); i++) { if (i) o += ','; o += out[i]; }
    o += ']';
  }
};

}  // namespace af

// __AF_GLUE__

static string af_marker;
static void af_emit(const string& tag, const string& payload) {
  cout.flush();
  string line = "\n" + af_marker + tag + payload + "\n";
  fputs(line.c_str(), stdout);
  fflush(stdout);
}
static string af_error(int idx, const string& msg) {
  string o = "{\"i\":" + to_string(idx) + ",\"ok\":false,\"e\":";
  af::quote(o, msg.substr(0, 300));
  return o + "}";
}

int main() {
  getline(cin, af_marker);
  while (!af_marker.empty() && (af_marker.back() == '\r' || af_marker.back() == ' ')) af_marker.pop_back();
  af_emit("B", "");
  string line;
  int idx = 0;
  while (getline(cin, line)) {
    bool blank = true;
    for (char c : line) if (!isspace((unsigned char)c)) { blank = false; break; }
    if (blank) continue;
    try {
      af::Parser parser(line);
      af::JV v = parser.parse();
      string value = af_call(v.a);
      af_emit("R", "{\"i\":" + to_string(idx) + ",\"ok\":true,\"v\":" + value + "}");
    } catch (const exception& e) {
      af_emit("R", af_error(idx, string("Exception: ") + e.what()));
    } catch (...) {
      af_emit("R", af_error(idx, "Exception: unknown error"));
    }
    idx++;
  }
  af_emit("E", "");
  return 0;
}
