package m36_bits;

import check.Check;

/*
 * 36.1  Bit basics
 *
 * Do not use Integer.toBinaryString, Integer.bitCount or strings from the library that do
 * the work for you.
 *
 * - toBinary(n) for n of 0 or more: 10 gives "1010" and 0 gives "0"
 * - countOnes(n) counts the 1 bits. It must also work for negative numbers
 * - isPowerOfTwo(n): true for 1, 2, 4, 8 and so on. Write it without a loop
 */
public class Ex1_BitBasics {

    static String toBinary(int n) {
        return ""; // TODO
    }

    static int countOnes(int n) {
        return 0; // TODO
    }

    static boolean isPowerOfTwo(int n) {
        return false; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("toBinary(10)", "1010", () -> toBinary(10));
        Check.equal("toBinary(0)", "0", () -> toBinary(0));
        Check.equal("toBinary(255)", "11111111", () -> toBinary(255));
        Check.equal("countOnes(13)", 3, () -> countOnes(13));
        Check.equal("countOnes(-1)", 32, () -> countOnes(-1));
        Check.equal("64 is a power of two", true, () -> isPowerOfTwo(64));
        Check.equal("1 is a power of two", true, () -> isPowerOfTwo(1));
        Check.equal("12 is not", false, () -> isPowerOfTwo(12));
        Check.equal("0 is not", false, () -> isPowerOfTwo(0));
        Check.equal("the smallest int is not", false, () -> isPowerOfTwo(Integer.MIN_VALUE));
        Check.done();
    }
}
