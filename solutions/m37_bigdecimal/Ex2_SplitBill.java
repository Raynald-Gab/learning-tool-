package m37_bigdecimal;

import check.Check;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class Ex2_SplitBill {

    static List<BigDecimal> split(BigDecimal total, int people) {
        BigDecimal cent = new BigDecimal("0.01");
        BigDecimal count = BigDecimal.valueOf(people);
        BigDecimal base = total.divide(count, 2, RoundingMode.DOWN);
        int extra = total.subtract(base.multiply(count)).divide(cent).intValueExact();
        List<BigDecimal> shares = new ArrayList<>();
        for (int i = 0; i < people; i++) {
            shares.add(i < extra ? base.add(cent) : base);
        }
        return shares;
    }

    static BigInteger factorial(int n) {
        BigInteger result = BigInteger.ONE;
        for (int i = 2; i <= n; i++) result = result.multiply(BigInteger.valueOf(i));
        return result;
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
