package m19_maps;

import check.Check;
import java.util.HashMap;
import java.util.Map;

public class Ex2_TwoSum {

    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[] {j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("2 + 7 = 9", new int[] {0, 1}, () -> twoSum(new int[] {2, 7, 11, 15}, 9));
        Check.equal("3 + 3 = 6", new int[] {0, 1}, () -> twoSum(new int[] {3, 3}, 6));
        Check.equal("do not use the same number twice", new int[] {1, 2}, () -> twoSum(new int[] {3, 2, 4}, 6));
        Check.equal("no pair", new int[0], () -> twoSum(new int[] {1, 2}, 50));
        int[] big = new int[200_000];
        for (int i = 0; i < big.length; i++) big[i] = i * 2;
        Check.equal("200,000 numbers", new int[] {199_998, 199_999}, () -> twoSum(big, 799_994));
        Check.done();
    }
}
