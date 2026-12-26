package m30_testing;

import check.Check;

/*
 * 30.1  Four bugs
 *
 * Each method below has one bug. The comment above it says what it should do. Run the
 * checks, use the debugger to see what goes wrong, and fix each one with the smallest
 * possible change.
 */
public class Ex1_FindBugs {

    /** Returns the largest number. The array has at least one item. */
    static int largest(int[] nums) {
        int best = 0;
        for (int n : nums) {
            if (n > best) best = n;
        }
        return best;
    }

    /** Returns the percentage of correct answers, for example 2 of 3 is 66.67. */
    static double percent(int correct, int total) {
        return correct / total * 100;
    }

    /** Returns the last word of a sentence. A sentence can be a single word. */
    static String lastWord(String sentence) {
        String[] words = sentence.split(" ");
        return words[words.length];
    }

    /** Returns 10% off for totals over 1000 (exactly 1000 gets no discount). */
    static double discounted(double total) {
        if (total >= 1000) {
            return total * 0.9;
        }
        return total;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("largest of {3, 9, 4}", 9, () -> largest(new int[] {3, 9, 4}));
        Check.equal("largest of {-5, -2}", -2, () -> largest(new int[] {-5, -2}));
        Check.equal("2 of 4 correct", 50.0, () -> percent(2, 4));
        Check.equal("last word", "you", () -> lastWord("how are you"));
        Check.equal("a single word", "hi", () -> lastWord("hi"));
        Check.equal("1200 gets a discount", 1080.0, () -> discounted(1200));
        Check.equal("exactly 1000 does not", 1000.0, () -> discounted(1000));
        Check.done();
    }
}
