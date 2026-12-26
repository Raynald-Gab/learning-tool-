package m06_decisions;

import check.Check;

/*
 * 6.1  Grades and leap years
 *
 * grade(score) returns "A" for 90 and up, "B" for 80 and up, "C" for 70 and up, and "F"
 * below that. Scores under 0 or over 100 return "invalid".
 *
 * isLeap(year): a year is a leap year if it divides by 4, except years that divide by 100,
 * unless they also divide by 400.
 */
public class Ex1_Grades {

    static String grade(int score) {
        return ""; // TODO
    }

    static boolean isLeap(int year) {
        return year % 4 == 0; // TODO: 1900 was not a leap year
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("grade(90)", "A", () -> grade(90));
        Check.equal("grade(89)", "B", () -> grade(89));
        Check.equal("grade(70)", "C", () -> grade(70));
        Check.equal("grade(12)", "F", () -> grade(12));
        Check.equal("grade(101)", "invalid", () -> grade(101));
        Check.equal("2024 is leap", true, () -> isLeap(2024));
        Check.equal("1900 is not leap", false, () -> isLeap(1900));
        Check.equal("2000 is leap", true, () -> isLeap(2000));
        Check.done();
    }
}
