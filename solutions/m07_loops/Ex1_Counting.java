package m07_loops;

import check.Check;

public class Ex1_Counting {

    static int sumTo(int n) {
        int sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        return sum;
    }

    static long factorial(int n) {
        long result = 1;
        for (int i = 2; i <= n; i++) result *= i;
        return result;
    }

    static void fizzBuzz(int n) {
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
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
