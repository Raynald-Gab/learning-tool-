package m16_exceptions;

import check.Check;

/*
 * 16.1  Parse without crashing
 *
 * - parseOr(text, fallback) returns the number in text, or fallback if text is not a number
 *   or is null
 * - sumValid(parts) adds up all valid numbers and skips the rest: {"1", "x", "3"} gives 4
 */
public class Ex1_Parsing {

    static int parseOr(String text, int fallback) {
        return Integer.parseInt(text); // TODO: this can throw
    }

    static int sumValid(String[] parts) {
        return 0; // TODO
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
