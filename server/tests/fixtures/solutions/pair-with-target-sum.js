var pairWithTargetSum = function(nums, target) {
    const seen = new Map();
    for (let j = 0; j < nums.length; j++) {
        if (seen.has(target - nums[j])) return [seen.get(target - nums[j]), j];
        seen.set(nums[j], j);
    }
    return [];
};
