package m09_arrays;

import check.Check;

public class Ex1_Stats {

    static double average(int[] nums) {
        if (nums.length == 0) return 0;
        double sum = 0;
        for (int n : nums) sum += n;
        return sum / nums.length;
    }

    static int indexOf(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) return i;
        }
        return -1;
    }

    static int countAbove(int[] nums, int limit) {
        int count = 0;
        for (int n : nums) {
            if (n > limit) count++;
        }
        return count;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] data = {4, 8, 15, 16, 8};
        Check.equal("average", 10.2, () -> average(data));
        Check.equal("average of nothing", 0.0, () -> average(new int[0]));
        Check.equal("first 8", 1, () -> indexOf(data, 8));
        Check.equal("99 is missing", -1, () -> indexOf(data, 99));
        Check.equal("above 8", 2, () -> countAbove(data, 8));
        Check.done();
    }
}
