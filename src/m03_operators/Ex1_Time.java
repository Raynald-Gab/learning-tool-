package m03_operators;

import check.Check;

/*
 * 3.1  Split the seconds
 *
 * clock(totalSeconds) turns seconds into h:m:s. For example, 3725 gives "1:2:5".
 *
 * average(a, b, c) returns the exact average of three ints, decimals included.
 */
public class Ex1_Time {

    static String clock(int totalSeconds) {
        return ""; // TODO
    }

    static double average(int a, int b, int c) {
        return (a + b + c) / 3; // TODO: why does this lose the decimals?
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("clock(3725)", "1:2:5", () -> clock(3725));
        Check.equal("clock(59)", "0:0:59", () -> clock(59));
        Check.equal("clock(7200)", "2:0:0", () -> clock(7200));
        Check.equal("average(1, 2, 2)", 5 / 3.0, () -> average(1, 2, 2));
        Check.done();
    }
}
