package m16_exceptions;

import check.Check;

public class Ex1_Parsing {

    static int parseOr(String text, int fallback) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    static int sumValid(String[] parts) {
        int sum = 0;
        for (String p : parts) sum += parseOr(p, 0);
        return sum;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a valid number", 42, () -> parseOr("42", -1));
        Check.equal("letters", -1, () -> parseOr("4x2", -1));
        Check.equal("null", 7, () -> parseOr(null, 7));
        Check.equal("sumValid", 4, () -> sumValid(new String[] {"1", "x", "3", "", null}));
        Check.done();
    }
}
