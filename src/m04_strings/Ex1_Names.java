package m04_strings;

import check.Check;

/*
 * 4.1  Clean up a name
 *
 * - initials("Ana", "Cruz") gives "A.C."
 * - tidy("  aNA ") gives "Ana": no outer spaces, first letter capital, the rest small
 * - sameWord(a, b) is true when the words match, ignoring upper and lower case
 */
public class Ex1_Names {

    static String initials(String first, String last) {
        return ""; // TODO
    }

    static String tidy(String name) {
        return name; // TODO
    }

    static boolean sameWord(String a, String b) {
        return a == b; // TODO: this compares objects, not text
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
