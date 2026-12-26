package m07_loops;

import check.Check;

public class Ex3_Primes {

    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; (long) d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    static int countPrimes(int limit) {
        int count = 0;
        for (int n = 2; n <= limit; n++) {
            if (isPrime(n)) count++;
        }
        return count;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("1 is not prime", false, () -> isPrime(1));
        Check.equal("2 is prime", true, () -> isPrime(2));
        Check.equal("49 is not prime", false, () -> isPrime(49));
        Check.equal("2147483647 is prime", true, () -> isPrime(2147483647));
        Check.equal("primes up to 10", 4, () -> countPrimes(10));
        Check.equal("primes up to 1000", 168, () -> countPrimes(1000));
        Check.done();
    }
}
