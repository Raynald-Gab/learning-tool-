package m15_enums;

import check.Check;

public class Ex2_Order {

    enum State {
        NEW, PAID, SHIPPED, DELIVERED, CANCELLED;

        boolean canGoTo(State next) {
            return switch (this) {
                case NEW -> next == PAID || next == CANCELLED;
                case PAID -> next == SHIPPED || next == CANCELLED;
                case SHIPPED -> next == DELIVERED;
                case DELIVERED, CANCELLED -> false;
            };
        }
    }

    static class Order {
        private State state = State.NEW;

        State state() {
            return state;
        }

        void moveTo(State next) {
            if (!state.canGoTo(next)) {
                throw new IllegalStateException("Cannot go from " + state + " to " + next);
            }
            state = next;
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
