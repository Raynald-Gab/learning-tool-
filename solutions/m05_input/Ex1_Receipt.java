package m05_input;

import check.Check;

public class Ex1_Receipt {

    static String line(String item, int qty, double price) {
        return String.format("%-10s%3d%9.2f", item, qty, qty * price);
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("two coffees", "Coffee      2   191.00", () -> line("Coffee", 2, 95.5));
        Check.equal("ten teas", "Tea        10   400.00", () -> line("Tea", 10, 40));
        Check.done();
    }
}
