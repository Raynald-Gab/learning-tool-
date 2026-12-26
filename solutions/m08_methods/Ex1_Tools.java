package m08_methods;

import check.Check;

public class Ex1_Tools {

    static int clamp(int value, int min, int max) {
        if (value < min) return min;
        if (value > max) return max;
        return value;
    }

    static int max(int... nums) {
        int best = nums[0];
        for (int n : nums) {
            if (n > best) best = n;
        }
        return best;
    }

    static String repeat(String text, int times) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < times; i++) sb.append(text);
        return sb.toString();
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("clamp above", 10, () -> clamp(15, 0, 10));
        Check.equal("clamp below", 0, () -> clamp(-3, 0, 10));
        Check.equal("clamp inside", 7, () -> clamp(7, 0, 10));
        Check.equal("max(3, 9, 4)", 9, () -> max(3, 9, 4));
        Check.equal("max of negatives", -2, () -> max(-8, -2, -5));
        Check.equal("repeat(ab, 3)", "ababab", () -> repeat("ab", 3));
        Check.equal("repeat zero times", "", () -> repeat("ab", 0));
        Check.done();
    }
}
