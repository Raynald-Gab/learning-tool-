package m07_loops;

import check.Check;

/*
 * 7.2  Text pyramid
 *
 * Print a centred pyramid. pyramid(3) prints:
 *
 * *
 * ***
 * *
 *
 * The checks ignore spaces at the end of a line, but the spaces at the start matter.
 */
public class Ex2_Pyramid {

    static void pyramid(int n) {
        // TODO: use nested loops
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("pyramid(1)", "*", () -> pyramid(1));
        Check.prints("pyramid(3)", "  *\n ***\n*****", () -> pyramid(3));
        Check.prints("pyramid(4)", "   *\n  ***\n *****\n*******", () -> pyramid(4));
        Check.done();
    }
}
