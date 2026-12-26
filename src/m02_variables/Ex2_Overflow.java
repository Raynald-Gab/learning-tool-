package m02_variables;

import check.Check;

/*
 * 2.2  Fix the overflow bug
 *
 * A video site counts total views as videos times views per video. The current code gives a
 * wrong, even negative, answer for big numbers. Fix totalViews so it is correct.
 *
 * Then finish digitValue: '7' gives the number 7.
 */
public class Ex2_Overflow {

    static long totalViews(int videos, int viewsEach) {
        return videos * viewsEach; // TODO: this overflows
    }

    static int digitValue(char digit) {
        return digit; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("3 * 10", 30L, () -> totalViews(3, 10));
        Check.equal("50,000 * 100,000", 5_000_000_000L, () -> totalViews(50_000, 100_000));
        Check.equal("digitValue('7')", 7, () -> digitValue('7'));
        Check.equal("digitValue('0')", 0, () -> digitValue('0'));
        Check.done();
    }
}
