package m13_interfaces;

import check.Check;

/*
 * 13.1  Pay with anything
 *
 * Two classes implement PaymentMethod:
 *
 * - Cash(amount) pays when it holds enough, and then has less
 * - Card(limit) adds up what was spent and refuses to go over the limit
 *
 * Then finish checkout(methods, price). It tries each method in order and returns the
 * name() of the first one that works, or "declined".
 */
public class Ex1_Payments {

    interface PaymentMethod {
        String name();

        /** Returns true and takes the money, or returns false and changes nothing. */
        boolean pay(int price);
    }

    static class Cash implements PaymentMethod {
        private int amount;

        Cash(int amount) {
            this.amount = amount;
        }

        public String name() {
            return "cash";
        }

        public boolean pay(int price) {
            return false; // TODO
        }
    }

    static class Card implements PaymentMethod {
        private final int limit;
        private int spent = 0;

        Card(int limit) {
            this.limit = limit;
        }

        public String name() {
            return "card";
        }

        public boolean pay(int price) {
            return false; // TODO
        }
    }

    static String checkout(PaymentMethod[] methods, int price) {
        return ""; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        PaymentMethod[] wallet = {new Cash(100), new Card(500)};
        Check.equal("80 is paid in cash", "cash", () -> checkout(wallet, 80));
        Check.equal("50 more needs the card", "card", () -> checkout(wallet, 50));
        Check.equal("450 fits the card exactly", "card", () -> checkout(wallet, 450));
        Check.equal("20 uses the last cash", "cash", () -> checkout(wallet, 20));
        Check.equal("now nothing works", "declined", () -> checkout(wallet, 1));
        Check.done();
    }
}
