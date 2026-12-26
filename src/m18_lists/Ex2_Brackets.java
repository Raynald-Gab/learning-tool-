package m18_lists;

import check.Check;
import java.util.ArrayDeque;
import java.util.Deque;

/*
 * 18.2  Balanced brackets
 *
 * isBalanced(text) checks that every (, [ and { is closed by the right partner in the right
 * order. "([]{})" is balanced, but "([)]" and "((" are not. Ignore all other characters.
 */
public class Ex2_Brackets {

    static boolean isBalanced(String text) {
        return true; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("([]{})", true, () -> isBalanced("([]{})"));
        Check.equal("if (a[0]) { b(); }", true, () -> isBalanced("if (a[0]) { b(); }"));
        Check.equal("([)]", false, () -> isBalanced("([)]"));
        Check.equal("((", false, () -> isBalanced("(("));
        Check.equal("))", false, () -> isBalanced("))"));
        Check.equal("empty text", true, () -> isBalanced(""));
        Check.done();
    }
}
