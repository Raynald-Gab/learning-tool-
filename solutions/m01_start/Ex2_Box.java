package m01_start;

import check.Check;

public class Ex2_Box {

    static void drawBox() {
        System.out.println("+---+");
        System.out.println("|   |");
        System.out.println("+---+");
    }

    static void quote() {
        System.out.println("Path: \"C:\\java\"");
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("drawBox() prints the box", "+---+\n|   |\n+---+", () -> drawBox());
        Check.prints("quote() prints quotes and a backslash", "Path: \"C:\\java\"", () -> quote());
        Check.done();
    }
}
