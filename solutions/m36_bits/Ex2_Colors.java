package m36_bits;

import check.Check;

public class Ex2_Colors {

    static int pack(int r, int g, int b) {
        return r << 16 | g << 8 | b;
    }

    static int green(int color) {
        return color >> 8 & 0xFF;
    }

    static int invert(int color) {
        return color ^ 0xFFFFFF;
    }

    static int lonely(int[] nums) {
        int result = 0;
        for (int n : nums) result ^= n;
        return result;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("pack(255, 136, 0) is ff8800", "ff8800", () -> Integer.toHexString(pack(255, 136, 0)));
        Check.equal("pack(0, 0, 7)", 7, () -> pack(0, 0, 7));
        Check.equal("green of ff8800", 136, () -> green(0xFF8800));
        Check.equal("white becomes black", 0, () -> invert(0xFFFFFF));
        Check.equal("ff8800 becomes 0077ff", 0x0077FF, () -> invert(0xFF8800));
        Check.equal("lonely", 9, () -> lonely(new int[] {4, 7, 9, 7, 4}));
        Check.equal("lonely, negative", -3, () -> lonely(new int[] {-3}));
        Check.done();
    }
}
