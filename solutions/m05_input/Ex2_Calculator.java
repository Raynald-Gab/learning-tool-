package m05_input;

import check.Check;
import java.util.Scanner;

public class Ex2_Calculator {

    static double calculate(Scanner in) {
        double a = Double.parseDouble(in.nextLine().strip());
        String op = in.nextLine().strip();
        double b = Double.parseDouble(in.nextLine().strip());
        if (op.equals("+")) return a + b;
        if (op.equals("-")) return a - b;
        if (op.equals("*")) return a * b;
        return a / b;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("2 + 3", 5.0, () -> calculate(new Scanner("2\n+\n3\n")));
        Check.equal("10 - 4.5", 5.5, () -> calculate(new Scanner("10\n-\n4.5\n")));
        Check.equal("6 * 7", 42.0, () -> calculate(new Scanner("6\n*\n7\n")));
        Check.equal("1 / 4", 0.25, () -> calculate(new Scanner("1\n/\n4\n")));

        // Try it yourself: remove the // on the next two lines
        // System.out.println("Type a number, an operator and a number, with Enter after each:");
        // System.out.println(calculate(new Scanner(System.in)));
        Check.done();
    }
}
