package m09_arrays;

import check.Check;

/*
 * 9.2  Reverse and rotate
 *
 * - reverse(nums) reverses the array in place. It returns nothing and makes no second array
 * - rotated(nums, k) returns a new array where every value moved k places to the right,
 *   wrapping around. {1,2,3,4,5} moved by 2 gives {4,5,1,2,3}. k can be larger than the
 *   length
 */
public class Ex2_Reverse {

    static void reverse(int[] nums) {
        // TODO
    }

    static int[] rotated(int[] nums, int k) {
        return nums; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    static int[] afterReverse(int... nums) {
        reverse(nums);
        return nums;
    }

    public static void main(String[] args) {
        Check.equal("reverse odd length", new int[] {3, 2, 1}, () -> afterReverse(1, 2, 3));
        Check.equal("reverse even length", new int[] {4, 3, 2, 1}, () -> afterReverse(1, 2, 3, 4));
        int[] original = {1, 2, 3, 4, 5};
        Check.equal("rotate by 2", new int[] {4, 5, 1, 2, 3}, () -> rotated(original, 2));
        Check.equal("rotate by 7", new int[] {4, 5, 1, 2, 3}, () -> rotated(original, 7));
        Check.equal("the original did not change", new int[] {1, 2, 3, 4, 5}, () -> original);
        Check.done();
    }
}
