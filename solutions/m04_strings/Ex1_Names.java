package m04_strings;

import check.Check;

public class Ex1_Names {

    static String initials(String first, String last) {
        return first.charAt(0) + "." + last.charAt(0) + ".";
    }

    static String tidy(String name) {
        name = name.strip();
        return name.substring(0, 1).toUpperCase() + name.substring(1).toLowerCase();
    }

    static boolean sameWord(String a, String b) {
        return a.equalsIgnoreCase(b);
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("initials(Ana, Cruz)", "A.C.", () -> initials("Ana", "Cruz"));
        Check.equal("tidy(\"  aNA \")", "Ana", () -> tidy("  aNA "));
        Check.equal("tidy(\"b\")", "B", () -> tidy("b"));
        Check.equal("Java and JAVA match", true, () -> sameWord("Java", "JAVA"));
        Check.equal("Java and Jaca differ", false, () -> sameWord("Java", "Jaca"));
        Check.done();
    }
}
