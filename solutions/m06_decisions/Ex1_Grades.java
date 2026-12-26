package m06_decisions;

import check.Check;

public class Ex1_Grades {

    static String grade(int score) {
        if (score < 0 || score > 100) return "invalid";
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        return "F";
    }

    static boolean isLeap(int year) {
        return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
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
