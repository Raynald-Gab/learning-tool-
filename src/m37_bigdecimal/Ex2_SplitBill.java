package m37_bigdecimal;

import check.Check;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/*
 * 37.2  Split the bill, lose nothing
 *
 * Three friends split 100.00. If everyone pays 33.33, one centavo is missing.
 *
 * - split(total, people) returns one amount per person that add up to exactly the total.
 *   The first people pay one centavo more when it does not divide evenly: 33.34, 33.33,
 *   33.33. The total has 2 decimals, and each amount must have 2 decimals too
 * - factorial(n) returns the exact value, even for 50
 */
public class Ex2_SplitBill {

    static List<BigDecimal> split(BigDecimal total, int people) {
        return new ArrayList<>(); // TODO
    }

    static BigInteger factorial(int n) {
        return BigInteger.ZERO; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("100.00 for 3", "[33.34, 33.33, 33.33]", () -> split(new BigDecimal("100.00"), 3).toString());
        Check.equal("10.00 for 4", "[2.50, 2.50, 2.50, 2.50]", () -> split(new BigDecimal("10.00"), 4).toString());
        Check.equal("0.05 for 3", "[0.02, 0.02, 0.01]", () -> split(new BigDecimal("0.05"), 3).toString());
        Check.equal("1234.56 for 7 adds up", new BigDecimal("1234.56"), () ->
                split(new BigDecimal("1234.56"), 7).stream().reduce(BigDecimal.ZERO, BigDecimal::add));
        Check.equal("factorial(0)", BigInteger.ONE, () -> factorial(0));
        Check.equal("factorial(20)", new BigInteger("2432902008176640000"), () -> factorial(20));
        Check.equal("factorial(50)", new BigInteger("30414093201713378043612608166064768844377641568960512000000000000"),
                () -> factorial(50));
        Check.done();
    }
}
