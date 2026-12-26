package m07_loops;

import check.Check;

/*
 * 7.3  Primes
 *
 * A prime is a whole number above 1 that divides only by 1 and itself.
 *
 * - isPrime(n) must be fast even for 2,147,483,647. Stop looking at the square root of n
 * - countPrimes(limit) counts the primes from 2 up to and including limit
 */
public class Ex3_Primes {

    static boolean isPrime(int n) {
        return false; // TODO
    }

    static int countPrimes(int limit) {
        return 0; // TODO: use isPrime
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
