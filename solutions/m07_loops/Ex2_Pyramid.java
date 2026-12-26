package m07_loops;

import check.Check;

public class Ex2_Pyramid {

    static void pyramid(int n) {
        for (int row = 1; row <= n; row++) {
            for (int i = 0; i < n - row; i++) System.out.print(" ");
            for (int i = 0; i < 2 * row - 1; i++) System.out.print("*");
            System.out.println();
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("pyramid(1)", "*", () -> pyramid(1));
        Check.prints("pyramid(3)", "  *\n ***\n*****", () -> pyramid(3));
        Check.prints("pyramid(4)", "   *\n  ***\n *****\n*******", () -> pyramid(4));
        Check.done();
    }
}
