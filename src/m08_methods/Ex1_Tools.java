package m08_methods;

import check.Check;

/*
 * 8.1  Small useful methods
 *
 * - clamp(value, min, max) keeps a value inside a range: clamp(15, 0, 10) gives 10
 * - max(int... nums) returns the biggest argument. At least one is always given
 * - repeat(text, times) joins copies of text. Write the loop yourself, without calling
 *   String.repeat
 */
public class Ex1_Tools {

    static int clamp(int value, int min, int max) {
        return value; // TODO
    }

    static int max(int... nums) {
        return 0; // TODO
    }

    static String repeat(String text, int times) {
        return text; // TODO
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
