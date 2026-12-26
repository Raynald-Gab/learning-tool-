package m36_bits;

import check.Check;

/*
 * 36.2  Colors and the lonely number
 *
 * A color such as 0xFF8800 holds red, green and blue in one int, 8 bits each: 0xRRGGBB.
 *
 * - pack(r, g, b) builds the color from three values of 0 to 255
 * - green(color) takes out the green part
 * - invert(color) flips all 24 bits: white becomes black
 * - lonely(nums): every number appears exactly twice except one. Return that one, using a
 *   single loop and no collection
 */
public class Ex2_Colors {

    static int pack(int r, int g, int b) {
        return 0; // TODO
    }

    static int green(int color) {
        return 0; // TODO
    }

    static int invert(int color) {
        return color; // TODO
    }

    static int lonely(int[] nums) {
        return 0; // TODO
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
