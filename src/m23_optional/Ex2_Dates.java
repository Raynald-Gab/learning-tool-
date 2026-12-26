package m23_optional;

import check.Check;
import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

/*
 * 23.2  Library due dates
 *
 * - ageOn(birthday, day) returns the age in full years
 * - dueDate(borrowed) is 14 days later. If that is a Saturday or Sunday, move it to the
 *   next Monday
 * - fine(due, returned) is 5 per day late, and 0 when it is not late
 * - pretty(date) gives text like "Mar 5, 2025"
 */
public class Ex2_Dates {

    static int ageOn(LocalDate birthday, LocalDate day) {
        return 0; // TODO
    }

    static LocalDate dueDate(LocalDate borrowed) {
        return borrowed; // TODO
    }

    static long fine(LocalDate due, LocalDate returned) {
        return 0; // TODO
    }

    static String pretty(LocalDate date) {
        return date.toString(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        LocalDate born = LocalDate.of(2005, 6, 15);
        Check.equal("the day before the birthday", 18, () -> ageOn(born, LocalDate.of(2024, 6, 14)));
        Check.equal("on the birthday", 19, () -> ageOn(born, LocalDate.of(2024, 6, 15)));
        Check.equal("due on a weekday", LocalDate.of(2025, 3, 19), () -> dueDate(LocalDate.of(2025, 3, 5)));
        Check.equal("Saturday moves to Monday", LocalDate.of(2025, 3, 17), () -> dueDate(LocalDate.of(2025, 3, 1)));
        Check.equal("3 days late", 15L, () -> fine(LocalDate.of(2025, 2, 27), LocalDate.of(2025, 3, 2)));
        Check.equal("early", 0L, () -> fine(LocalDate.of(2025, 3, 2), LocalDate.of(2025, 3, 1)));
        Check.equal("pretty", "Mar 5, 2025", () -> pretty(LocalDate.of(2025, 3, 5)));
        Check.done();
    }
}
