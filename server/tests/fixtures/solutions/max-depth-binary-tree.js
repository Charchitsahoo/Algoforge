var maxDepthBinaryTree = function(root) {
    if (!root) return 0;
    let level = [root], d = 0;
    while (level.length) {
        d++;
        const next = [];
        for (const n of level) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); }
        level = next;
    }
    return d;
};
