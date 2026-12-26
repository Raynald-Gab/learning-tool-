package m25_patterns;

import check.Check;
import java.util.Map;

/*
 * 25.2  A formula as a tree
 *
 * 2 + 3 * x can be stored as new Add(new Num(2), new Mul(new Num(3), new Var("x"))). Write
 * three operations on such trees.
 *
 * - eval(e, vars) calculates the value. A missing variable throws IllegalArgumentException
 * - show(e) gives text with brackets around every operation: "(2 + (3 * x))"
 * - simplify(e) removes useless work anywhere in the tree: anything * 0 becomes 0, and * 1
 *   or + 0 disappears, on either side
 */
public class Ex2_Expression {

    sealed interface Expr permits Num, Var, Add, Mul {}

    record Num(int value) implements Expr {}

    record Var(String name) implements Expr {}

    record Add(Expr left, Expr right) implements Expr {}

    record Mul(Expr left, Expr right) implements Expr {}

    static int eval(Expr e, Map<String, Integer> vars) {
        return 0; // TODO
    }

    static String show(Expr e) {
        return ""; // TODO
    }

    static Expr simplify(Expr e) {
        return e; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Var x = new Var("x");
        Expr e = new Add(new Num(2), new Mul(new Num(3), x));
        Check.equal("eval with x = 5", 17, () -> eval(e, Map.of("x", 5)));
        Check.throwsA("x has no value", IllegalArgumentException.class, () -> eval(e, Map.of()));
        Check.equal("show", "(2 + (3 * x))", () -> show(e));
        Check.equal("x * 1 + 0", x, () -> simplify(new Add(new Mul(x, new Num(1)), new Num(0))));
        Check.equal("a zero deep inside", new Num(7), () ->
                simplify(new Add(new Num(7), new Mul(x, new Mul(x, new Num(0))))));
        Check.done();
    }
}
