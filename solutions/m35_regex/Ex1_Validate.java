package m35_regex;

import check.Check;

public class Ex1_Validate {

    static boolean isMobile(String text) {
        return text.matches("(09|\\+639)\\d{9}");
    }

    static boolean isUsername(String text) {
        return text.matches("[A-Za-z]\\w{2,15}");
    }

    static boolean isTime(String text) {
        return text.matches("([01]\\d|2[0-3]):[0-5]\\d");
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("09171234567", true, () -> isMobile("09171234567"));
        Check.equal("+639171234567", true, () -> isMobile("+639171234567"));
        Check.equal("one digit short", false, () -> isMobile("0917123456"));
        Check.equal("639171234567 has no plus", false, () -> isMobile("639171234567"));
        Check.equal("ana_19", true, () -> isUsername("ana_19"));
        Check.equal("19ana starts with a digit", false, () -> isUsername("19ana"));
        Check.equal("ab is too short", false, () -> isUsername("ab"));
        Check.equal("17 characters is too long", false, () -> isUsername("a2345678901234567"));
        Check.equal("16 characters is fine", true, () -> isUsername("a234567890123456"));
        Check.equal("a space is not allowed", false, () -> isUsername("ana cruz"));
        Check.equal("23:59", true, () -> isTime("23:59"));
        Check.equal("24:00", false, () -> isTime("24:00"));
        Check.equal("9:30 needs two digits", false, () -> isTime("9:30"));
        Check.equal("12:60", false, () -> isTime("12:60"));
        Check.done();
    }
}
