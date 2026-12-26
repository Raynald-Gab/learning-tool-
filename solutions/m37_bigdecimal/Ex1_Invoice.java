package m37_bigdecimal;

import check.Check;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

public class Ex1_Invoice {

    record Item(String name, BigDecimal price, int quantity) {}

    static BigDecimal subtotal(List<Item> items) {
        BigDecimal total = BigDecimal.ZERO;
        for (Item i : items) {
            total = total.add(i.price().multiply(BigDecimal.valueOf(i.quantity())));
        }
        return total;
    }

    static BigDecimal withVat(BigDecimal amount) {
        return amount.multiply(new BigDecimal("1.12")).setScale(2, RoundingMode.HALF_UP);
    }

    static boolean samePrice(BigDecimal a, BigDecimal b) {
        return a.compareTo(b) == 0;
    }

    // ---------------- checks (no need to change) ----------------
    static BigDecimal d(String s) {
        return new BigDecimal(s);
    }

    public static void main(String[] args) {
        List<Item> cart = List.of(new Item("pen", d("12.75"), 3), new Item("gum", d("0.10"), 7));
        Check.equal("subtotal", d("38.95"), () -> subtotal(cart));
        Check.equal("an empty cart", 0, () -> subtotal(List.of()).signum());
        Check.equal("VAT on 100", d("112.00"), () -> withVat(d("100")));
        Check.equal("VAT on 38.95 is rounded", d("43.62"), () -> withVat(d("38.95")));
        Check.equal("exactly half a centavo goes up", d("0.11"), () -> withVat(d("0.09375")));
        Check.equal("5.0 and 5.00", true, () -> samePrice(d("5.0"), d("5.00")));
        Check.equal("5.0 and 5.01", false, () -> samePrice(d("5.0"), d("5.01")));
        Check.done();
    }
}
