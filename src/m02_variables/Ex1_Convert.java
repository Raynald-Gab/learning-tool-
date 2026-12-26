package m02_variables;

import check.Check;

/*
 * 2.1  Convert and cut
 *
 * Finish the three methods.
 *
 * - toCelsius(f) returns (f - 32) * 5 / 9 as a double
 * - wholePart(d) returns the number without its decimals: 9.99 gives 9
 * - nextLetter(c) returns the following letter: 'a' gives 'b'
 */
public class Ex1_Convert {

    static double toCelsius(double f) {
        return 0; // TODO
    }

    static int wholePart(double d) {
        return 0; // TODO
    }

    static char nextLetter(char c) {
        return '?'; // TODO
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
