var allSubsets = function(nums) {
    let out = [[]];
    for (const x of nums) out = out.concat(out.map((s) => s.concat([x])));
    return out;
};
