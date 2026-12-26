package m02_variables;

import check.Check;

public class Ex1_Convert {

    static double toCelsius(double f) {
        return (f - 32) * 5 / 9;
    }

    static int wholePart(double d) {
        return (int) d;
    }

    static char nextLetter(char c) {
        return (char) (c + 1);
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("212 F is 100 C", 100.0, () -> toCelsius(212));
        Check.equal("98.6 F is 37 C", 37.0, () -> toCelsius(98.6));
        Check.equal("wholePart(9.99)", 9, () -> wholePart(9.99));
        Check.equal("nextLetter('a')", 'b', () -> nextLetter('a'));
        Check.done();
    }
}
