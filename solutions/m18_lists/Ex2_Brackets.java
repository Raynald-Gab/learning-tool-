package m18_lists;

import check.Check;
import java.util.ArrayDeque;
import java.util.Deque;

public class Ex2_Brackets {

    static boolean isBalanced(String text) {
        Deque<Character> open = new ArrayDeque<>();
        for (char c : text.toCharArray()) {
            switch (c) {
                case '(', '[', '{' -> open.push(c);
                case ')', ']', '}' -> {
                    if (open.isEmpty()) return false;
                    char o = open.pop();
                    char needed = c == ')' ? '(' : c == ']' ? '[' : '{';
                    if (o != needed) return false;
                }
                default -> { }
            }
        }
        return open.isEmpty();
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
