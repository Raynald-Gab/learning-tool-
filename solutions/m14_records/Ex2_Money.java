package m14_records;

import check.Check;
import java.util.Objects;

public class Ex2_Money {

    record Money(String currency, long cents) {
        Money {
            Objects.requireNonNull(currency, "currency");
            if (cents < 0) throw new IllegalArgumentException("Negative amount: " + cents);
        }

        Money plus(Money other) {
            if (!currency.equals(other.currency)) {
                throw new IllegalArgumentException(currency + " and " + other.currency);
            }
            return new Money(currency, cents + other.cents);
        }

        String format() {
            return String.format("%s %d.%02d", currency, cents / 100, cents % 100);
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
