package m25_patterns;

import check.Check;

public class Ex1_PayResult {

    sealed interface Result permits Approved, Declined, NeedsPin {}

    record Approved(String code) implements Result {}

    record Declined(String reason) implements Result {}

    record NeedsPin(int attemptsLeft) implements Result {}

    static String message(Result result) {
        return switch (result) {
            case Approved(String code) -> "Paid, code " + code;
            case Declined(String reason) -> "Declined: " + reason;
            case NeedsPin(int left) when left == 0 -> "Card blocked";
            case NeedsPin(int left) -> "Enter PIN (" + left + " left)";
        };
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
