# ---- AlgoForge driver: appended after the user's solution. Runs every test in one process. ----
import json as __af_json
import sys as __af_sys


class __AfBad(Exception):
    pass


def __af_build_list(vals):
    head = None
    for v in reversed(vals):
        head = ListNode(v, head)
    return head


def __af_list_to_array(node):
    out = []
    while node is not None:
        out.append(node.val)
        node = node.next
        if len(out) > 1000000:
            raise __AfBad("the returned linked list is too long, or it has a cycle")
    return out


def __af_build_tree(vals):
    if not vals:
        return None
    root = TreeNode(vals[0])
    queue = [root]
    qi = 0
    i = 1
    while qi < len(queue) and i < len(vals):
        node = queue[qi]
        qi += 1
        if i < len(vals) and vals[i] is not None:
            node.left = TreeNode(vals[i])
            queue.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = TreeNode(vals[i])
            queue.append(node.right)
        i += 1
    return root


def __af_tree_to_array(root):
    if root is None:
        return []
    out = []
    queue = [root]
    qi = 0
    while qi < len(queue):
        node = queue[qi]
        qi += 1
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        queue.append(node.left)
        queue.append(node.right)
        if len(out) > 1000000:
            raise __AfBad("the returned tree is too large, or it has a cycle")
    while out and out[-1] is None:
        out.pop()
    return out


def __af_in(t, v):
    if t == "ListNode":
        return __af_build_list(v)
    if t == "TreeNode":
        return __af_build_tree(v)
    if t == "double":
        return float(v)
    if t.endswith("[]"):
        base = t[:-2]
        return [__af_in(base, x) for x in v]
    return v


def __af_out(t, v):
    if t == "ListNode":
        return __af_list_to_array(v)
    if t == "TreeNode":
        return __af_tree_to_array(v)
    if v is None:
        raise __AfBad("the function returned None")
    if t.endswith("[]"):
        if not isinstance(v, (list, tuple)):
            raise __AfBad("expected a list but got " + type(v).__name__)
        base = t[:-2]
        return [__af_out(base, x) for x in v]
    if t in ("int", "long"):
        if isinstance(v, bool) or not isinstance(v, int):
            raise __AfBad("expected an integer but got " + type(v).__name__)
        return v
    if t == "double":
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            raise __AfBad("expected a number but got " + type(v).__name__)
        return float(v)
    if t == "bool":
        if not isinstance(v, bool):
            raise __AfBad("expected a bool but got " + type(v).__name__)
        return v
    if t in ("string", "char"):
        if not isinstance(v, str):
            raise __AfBad("expected a string but got " + type(v).__name__)
        return v
    raise __AfBad("unsupported return type " + t)


def __af_main():
    cfg = __af_json.loads(__AF_CFG)
    __af_sys.setrecursionlimit(50000)
    lines = __af_sys.stdin.read().split("\n")
    marker = lines[0].strip()

    def emit(tag, payload=""):
        __af_sys.stdout.write("\n" + marker + tag + payload + "\n")
        __af_sys.stdout.flush()

    def fail(idx, e):
        msg = (type(e).__name__ + ": " + str(e))[:300]
        emit("R", __af_json.dumps({"i": idx, "ok": False, "e": msg}, separators=(",", ":")))

    emit("B")
    setup_error = None
    fn = None
    try:
        fn = getattr(Solution(), cfg["name"])
    except Exception as e:  # missing class or method
        setup_error = e
    idx = 0
    for line in lines[1:]:
        if not line.strip():
            continue
        try:
            if setup_error is not None:
                raise setup_error
            raw = __af_json.loads(line)
            args = [__af_in(t, v) for t, v in zip(cfg["params"], raw)]
            res = fn(*args)
            payload = __af_json.dumps({"i": idx, "ok": True, "v": __af_out(cfg["returns"], res)},
                                      separators=(",", ":"), allow_nan=False)
            emit("R", payload)
        except Exception as e:
            fail(idx, e)
        idx += 1
    emit("E")


__af_main()
