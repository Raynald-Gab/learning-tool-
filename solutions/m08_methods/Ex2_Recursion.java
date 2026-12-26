package m08_methods;

import check.Check;

public class Ex2_Recursion {

    static int sumDigits(int n) {
        if (n < 10) return n;
        return n % 10 + sumDigits(n / 10);
    }

    static long power(int base, int exp) {
        if (exp == 0) return 1;
        return base * power(base, exp - 1);
    }

    static int gcd(int a, int b) {
        if (b == 0) return a;
        return gcd(b, a % b);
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
