package m02_variables;

import check.Check;

public class Ex2_Overflow {

    static long totalViews(int videos, int viewsEach) {
        return (long) videos * viewsEach;
    }

    static int digitValue(char digit) {
        return digit - '0';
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
