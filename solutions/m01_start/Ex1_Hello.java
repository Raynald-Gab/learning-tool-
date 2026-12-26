package m01_start;

import check.Check;

public class Ex1_Hello {

    static void greet() {
        System.out.println("Hello, Java!");
        System.out.println("I am learning.");
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("greet() prints both lines", "Hello, Java!\nI am learning.", () -> greet());
        Check.done();
    }
}
