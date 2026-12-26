package m08_methods;

import check.Check;

/*
 * 8.2  Think recursively
 *
 * No loops in this one.
 *
 * - sumDigits(n): 1234 gives 10
 * - power(base, exp): power(2, 10) gives 1024. The exponent is 0 or more
 * - gcd(a, b), the greatest common divisor: it is a when b is 0, and otherwise it equals
 *   gcd(b, a % b)
 */
public class Ex2_Recursion {

    static int sumDigits(int n) {
        return 0; // TODO
    }

    static long power(int base, int exp) {
        return 0; // TODO
    }

    static int gcd(int a, int b) {
        return 0; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("sumDigits(1234)", 10, () -> sumDigits(1234));
        Check.equal("sumDigits(7)", 7, () -> sumDigits(7));
        Check.equal("power(2, 10)", 1024L, () -> power(2, 10));
        Check.equal("power(5, 0)", 1L, () -> power(5, 0));
        Check.equal("gcd(48, 18)", 6, () -> gcd(48, 18));
        Check.equal("gcd(17, 5)", 1, () -> gcd(17, 5));
        Check.done();
    }
}
