package m36_bits;

import check.Check;

public class Ex1_BitBasics {

    static String toBinary(int n) {
        if (n == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (n > 0) {
            sb.append(n & 1);
            n >>= 1;
        }
        return sb.reverse().toString();
    }

    static int countOnes(int n) {
        int count = 0;
        while (n != 0) {
            count += n & 1;
            n >>>= 1;
        }
        return count;
    }

    static boolean isPowerOfTwo(int n) {
        return n > 0 && (n & (n - 1)) == 0;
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
