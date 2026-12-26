package m06_decisions;

import check.Check;

/*
 * 6.2  Rock, paper, scissors
 *
 * daysIn(month, leap) returns the number of days in month 1 to 12. Use a switch expression
 * with several values per case. Return 0 for other numbers.
 *
 * winner(a, b) takes "rock", "paper" or "scissors" for each player and returns "tie",
 * "first" or "second".
 */
public class Ex2_Switch {

    static int daysIn(int month, boolean leap) {
        return 0; // TODO: use a switch expression
    }

    static String winner(String a, String b) {
        return ""; // TODO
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
