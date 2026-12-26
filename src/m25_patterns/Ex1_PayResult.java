package m25_patterns;

import check.Check;

/*
 * 25.1  Every possible result
 *
 * A payment ends as Approved(code), Declined(reason) or NeedsPin(attemptsLeft). Write
 * message(result) with a pattern switch and no default:
 *
 * - Approved: "Paid, code X1"
 * - Declined: "Declined: no funds"
 * - NeedsPin with 0 attempts left: "Card blocked"
 * - NeedsPin otherwise: "Enter PIN (2 left)"
 */
public class Ex1_PayResult {

    sealed interface Result permits Approved, Declined, NeedsPin {}

    record Approved(String code) implements Result {}

    record Declined(String reason) implements Result {}

    record NeedsPin(int attemptsLeft) implements Result {}

    static String message(Result result) {
        return ""; // TODO: return switch (result) { ... };
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("approved", "Paid, code X1", () -> message(new Approved("X1")));
        Check.equal("declined", "Declined: no funds", () -> message(new Declined("no funds")));
        Check.equal("2 attempts left", "Enter PIN (2 left)", () -> message(new NeedsPin(2)));
        Check.equal("0 attempts left", "Card blocked", () -> message(new NeedsPin(0)));
        Check.done();
    }
}
