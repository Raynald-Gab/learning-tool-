package m30_testing;

import check.Check;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Predicate;

public class Ex2_WriteTests {

    static Map<String, Boolean> testCases() {
        Map<String, Boolean> cases = new LinkedHashMap<>();
        cases.put("Password1", true);
        cases.put("Passwo1x", true);   // exactly 8
        cases.put("Passw1x", false);   // exactly 7
        cases.put("Passwords", false); // no digit
        cases.put("password1", false); // no capital
        cases.put("1Passwords", true); // digit at the start
        cases.put("passworD1", true);  // capital not at the start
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
