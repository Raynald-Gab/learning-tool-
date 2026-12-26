package m05_input;

import check.Check;

/*
 * 5.1  Print a receipt line
 *
 * line(item, qty, price) returns one receipt line:
 *
 * - the item name, left-aligned, 10 wide
 * - the quantity, right-aligned, 3 wide
 * - the total (qty * price), right-aligned, 9 wide with 2 decimals
 *
 * line("Coffee", 2, 95.5) gives "Coffee      2   191.00".
 */
public class Ex1_Receipt {

    static String line(String item, int qty, double price) {
        return ""; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("two coffees", "Coffee      2   191.00", () -> line("Coffee", 2, 95.5));
        Check.equal("ten teas", "Tea        10   400.00", () -> line("Tea", 10, 40));
        Check.done();
    }
}
