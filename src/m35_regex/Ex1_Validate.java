package m35_regex;

import check.Check;

/*
 * 35.1  Check the format
 *
 * Each method returns true only when the whole text fits.
 *
 * - isMobile: a Philippine mobile number, either 09 plus 9 digits or +639 plus 9 digits
 * - isUsername: 3 to 16 characters, only letters, digits and _, starting with a letter
 * - isTime: 24-hour time from 00:00 to 23:59
 */
public class Ex1_Validate {

    static boolean isMobile(String text) {
        return false; // TODO
    }

    static boolean isUsername(String text) {
        return false; // TODO
    }

    static boolean isTime(String text) {
        return false; // TODO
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
