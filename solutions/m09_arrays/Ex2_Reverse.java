package m09_arrays;

import check.Check;

public class Ex2_Reverse {

    static void reverse(int[] nums) {
        for (int i = 0; i < nums.length / 2; i++) {
            int j = nums.length - 1 - i;
            int temp = nums[i];
            nums[i] = nums[j];
            nums[j] = temp;
        }
    }

    static int[] rotated(int[] nums, int k) {
        int[] result = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            result[(i + k) % nums.length] = nums[i];
        }
        return result;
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
