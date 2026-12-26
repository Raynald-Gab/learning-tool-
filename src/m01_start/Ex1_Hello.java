package m01_start;

import check.Check;

/*
 * 1.1  Say hello
 *
 * Make greet print exactly these two lines:
 *
 * Hello, Java!
 * I am learning.
 */
public class Ex1_Hello {

    static void greet() {
        // TODO: print the two lines
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("greet() prints both lines", "Hello, Java!\nI am learning.", () -> greet());
        Check.done();
    }
}
