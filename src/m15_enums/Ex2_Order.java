package m15_enums;

import check.Check;

/*
 * 15.2  An order that follows the rules
 *
 * An order moves through these states:
 *
 * - NEW can go to PAID or CANCELLED
 * - PAID can go to SHIPPED or CANCELLED
 * - SHIPPED can go to DELIVERED
 * - DELIVERED and CANCELLED are final
 *
 * Write canGoTo(next) using a switch over this with no default. Then make Order.moveTo
 * throw IllegalStateException for a move that is not allowed.
 */
public class Ex2_Order {

    enum State {
        NEW, PAID, SHIPPED, DELIVERED, CANCELLED;

        boolean canGoTo(State next) {
            return true; // TODO
        }
    }

    static class Order {
        private State state = State.NEW;

        State state() {
            return state;
        }

        void moveTo(State next) {
            state = next; // TODO: check first
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Order o = new Order();
        Check.throwsA("cannot ship before paying", IllegalStateException.class, () -> o.moveTo(State.SHIPPED));
        Check.equal("still NEW", State.NEW, () -> o.state());
        Check.equal("pay, ship, deliver", State.DELIVERED, () -> {
            o.moveTo(State.PAID);
            o.moveTo(State.SHIPPED);
            o.moveTo(State.DELIVERED);
            return o.state();
        });
        Check.throwsA("delivered is final", IllegalStateException.class, () -> o.moveTo(State.CANCELLED));
        Check.equal("a paid order can be cancelled", true, () -> State.PAID.canGoTo(State.CANCELLED));
        Check.equal("a shipped order cannot", false, () -> State.SHIPPED.canGoTo(State.CANCELLED));
        Check.done();
    }
}
