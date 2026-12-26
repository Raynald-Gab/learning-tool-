package m01_start;

import check.Check;

/*
 * 1.2  Draw with text
 *
 * Make drawBox print this shape, and make quote print the line with its quotes and
 * backslash.
 *
 * +---+
 * |   |
 * +---+
 *
 * quote prints: Path: "C:\java"
 */
public class Ex2_Box {

    static void drawBox() {
        // TODO: three println statements
    }

    static void quote() {
        // TODO: print the path line
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("drawBox() prints the box", "+---+\n|   |\n+---+", () -> drawBox());
        Check.prints("quote() prints quotes and a backslash", "Path: \"C:\\java\"", () -> quote());
        Check.done();
    }
}
