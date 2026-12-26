package m03_operators;

import check.Check;

/*
 * 3.2  Take a number apart
 *
 * Use only /, % and arithmetic. No strings.
 *
 * - lastDigit(n): 472 gives 2
 * - reverse3(n) reverses a three-digit number: 472 gives 274
 * - pages(items, perPage) returns how many pages are needed: 21 items at 10 per page need 3
 */
public class Ex2_Digits {

    static int lastDigit(int n) {
        return 0; // TODO
    }

    static int reverse3(int n) {
        return 0; // TODO
    }

    static int pages(int items, int perPage) {
        return items / perPage; // TODO: this rounds down
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("lastDigit(472)", 2, () -> lastDigit(472));
        Check.equal("reverse3(472)", 274, () -> reverse3(472));
        Check.equal("reverse3(100)", 1, () -> reverse3(100));
        Check.equal("pages(21, 10)", 3, () -> pages(21, 10));
        Check.equal("pages(20, 10)", 2, () -> pages(20, 10));
        Check.equal("pages(0, 10)", 0, () -> pages(0, 10));
        Check.done();
    }
}
