package m30_testing;

import check.Check;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Predicate;

/*
 * 30.2  Now you write the tests
 *
 * Someone has written several versions of passwordOk. Only one is right. The rule: at least
 * 8 characters, with at least one digit and at least one capital letter.
 *
 * Fill in testCases() with passwords and the correct answer for each. Your test cases must
 * accept the correct version and catch every wrong one.
 */
public class Ex2_WriteTests {

    static Map<String, Boolean> testCases() {
        Map<String, Boolean> cases = new LinkedHashMap<>();
        cases.put("Password1", true);
        // TODO: add more cases, each with the CORRECT answer
        return cases;
    }

    // ---------------- checks (no need to change) ----------------
    static boolean digit(String p) { return p.chars().anyMatch(Character::isDigit); }

    static boolean capital(String p) { return p.chars().anyMatch(Character::isUpperCase); }

    static boolean correct(String p) { return p.length() >= 8 && digit(p) && capital(p); }

    static boolean allPass(Predicate<String> version) {
        return testCases().entrySet().stream().allMatch(e -> version.test(e.getKey()) == e.getValue());
    }

    public static void main(String[] args) {
        Check.isTrue("your answers match the rule", () -> allPass(Ex2_WriteTests::correct));
        Check.isTrue("you catch bug A", () -> !allPass(p -> p.length() > 8 && digit(p) && capital(p)));
        Check.isTrue("you catch bug B", () -> !allPass(p -> p.length() >= 7 && digit(p) && capital(p)));
        Check.isTrue("you catch bug C", () -> !allPass(p -> p.length() >= 8 && capital(p)));
        Check.isTrue("you catch bug D", () -> !allPass(p -> p.length() >= 8 && digit(p)));
        Check.isTrue("you catch bug E", () -> !allPass(p -> correct(p) && !Character.isDigit(p.charAt(0))));
        Check.isTrue("you catch bug F", () -> !allPass(p -> correct(p) && Character.isUpperCase(p.charAt(0))));
        Check.done();
    }
}
