package m09_arrays;

import check.Check;

/*
 * 9.1  Array statistics
 *
 * - average(nums) returns the average, or 0 for an empty array
 * - indexOf(nums, target) returns the first position of target, or -1
 * - countAbove(nums, limit) counts the values greater than limit
 */
public class Ex1_Stats {

    static double average(int[] nums) {
        return 0; // TODO
    }

    static int indexOf(int[] nums, int target) {
        return 0; // TODO
    }

    static int countAbove(int[] nums, int limit) {
        return 0; // TODO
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
