package m03_operators;

import check.Check;

public class Ex2_Digits {

    static int lastDigit(int n) {
        return n % 10;
    }

    static int reverse3(int n) {
        return n % 10 * 100 + n / 10 % 10 * 10 + n / 100;
    }

    static int pages(int items, int perPage) {
        return (items + perPage - 1) / perPage;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("lastDigit(472)", 2, () -> lastDigit(472));
        Check.equal("reverse3(472)", 274, () -> reverse3(472));
        Check.equal("reverse3(100)", 1, () -> reverse3(100));
        Check.equal("pages(21, 10)", 3, () -> pages(21, 10));
        Check.equal("pages(20, 10)", 2, () -> pages(20, 10));
        Check.equal("pages(0, 10)", 0, () -> pages(0, 10));
        Check.done();
    }
}
