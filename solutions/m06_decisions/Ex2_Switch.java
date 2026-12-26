package m06_decisions;

import check.Check;

public class Ex2_Switch {

    static int daysIn(int month, boolean leap) {
        return switch (month) {
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            case 4, 6, 9, 11 -> 30;
            case 2 -> leap ? 29 : 28;
            default -> 0;
        };
    }

    static String winner(String a, String b) {
        if (a.equals(b)) return "tie";
        String beatenByA = switch (a) {
            case "rock" -> "scissors";
            case "paper" -> "rock";
            default -> "paper";
        };
        return b.equals(beatenByA) ? "first" : "second";
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("January", 31, () -> daysIn(1, false));
        Check.equal("November", 30, () -> daysIn(11, false));
        Check.equal("February in a leap year", 29, () -> daysIn(2, true));
        Check.equal("February in a normal year", 28, () -> daysIn(2, false));
        Check.equal("month 13", 0, () -> daysIn(13, false));
        Check.equal("rock beats scissors", "first", () -> winner("rock", "scissors"));
        Check.equal("paper loses to scissors", "second", () -> winner("paper", "scissors"));
        Check.equal("scissors beats paper", "first", () -> winner("scissors", "paper"));
        Check.equal("same choice", "tie", () -> winner("rock", "rock"));
        Check.done();
    }
}
