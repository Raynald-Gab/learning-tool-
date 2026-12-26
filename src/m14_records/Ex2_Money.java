package m14_records;

import check.Check;
import java.util.Objects;

/*
 * 14.2  A Money record
 *
 * Turn Money into a proper value. Amounts are in centavos, so there is no rounding trouble.
 *
 * - The compact constructor rejects a null currency with NullPointerException and a
 *   negative amount with IllegalArgumentException
 * - plus(other) returns a new Money. If the currencies differ, throw
 *   IllegalArgumentException
 * - format() gives "PHP 12.05" for 1205 centavos
 */
public class Ex2_Money {

    record Money(String currency, long cents) {
        // TODO: add a compact constructor that checks the values

        Money plus(Money other) {
            return this; // TODO
        }

        String format() {
            return ""; // TODO
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Money a = new Money("PHP", 1000);
        Money b = new Money("PHP", 205);
        Check.equal("plus", new Money("PHP", 1205), () -> a.plus(b));
        Check.equal("a did not change", 1000L, () -> a.cents());
        Check.equal("format", "PHP 12.05", () -> new Money("PHP", 1205).format());
        Check.throwsA("different currencies", IllegalArgumentException.class, () -> a.plus(new Money("USD", 1)));
        Check.throwsA("negative amount", IllegalArgumentException.class, () -> new Money("PHP", -1));
        Check.throwsA("no currency", NullPointerException.class, () -> new Money(null, 1));
        Check.done();
    }
}
