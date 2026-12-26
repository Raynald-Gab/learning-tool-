package m07_loops;

import check.Check;

/*
 * 7.1  Sum, factorial, FizzBuzz
 *
 * - sumTo(n) returns 1 + 2 + ... + n
 * - factorial(n) returns 1 × 2 × ... × n, and factorial(0) is 1
 * - fizzBuzz(n) prints 1 to n, one per line, but Fizz for multiples of 3, Buzz for
 *   multiples of 5, and FizzBuzz for both
 */
public class Ex1_Counting {

    static int sumTo(int n) {
        return 0; // TODO
    }

    static long factorial(int n) {
        return 0; // TODO
    }

    static void fizzBuzz(int n) {
        // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("sumTo(100)", 5050, () -> sumTo(100));
        Check.equal("factorial(5)", 120L, () -> factorial(5));
        Check.equal("factorial(0)", 1L, () -> factorial(0));
        Check.equal("factorial(20)", 2432902008176640000L, () -> factorial(20));
        Check.prints("fizzBuzz(15)", "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", () -> fizzBuzz(15));
        Check.done();
    }
}
