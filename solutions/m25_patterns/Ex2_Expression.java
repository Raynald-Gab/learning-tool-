package m25_patterns;

import check.Check;
import java.util.Map;

public class Ex2_Expression {

    sealed interface Expr permits Num, Var, Add, Mul {}

    record Num(int value) implements Expr {}

    record Var(String name) implements Expr {}

    record Add(Expr left, Expr right) implements Expr {}

    record Mul(Expr left, Expr right) implements Expr {}

    static int eval(Expr e, Map<String, Integer> vars) {
        return switch (e) {
            case Num(int value) -> value;
            case Var(String name) -> {
                Integer v = vars.get(name);
                if (v == null) throw new IllegalArgumentException("No value for " + name);
                yield v;
            }
            case Add(Expr l, Expr r) -> eval(l, vars) + eval(r, vars);
            case Mul(Expr l, Expr r) -> eval(l, vars) * eval(r, vars);
        };
    }

    static String show(Expr e) {
        return switch (e) {
            case Num(int value) -> String.valueOf(value);
            case Var(String name) -> name;
            case Add(Expr l, Expr r) -> "(" + show(l) + " + " + show(r) + ")";
            case Mul(Expr l, Expr r) -> "(" + show(l) + " * " + show(r) + ")";
        };
    }

    static Expr simplify(Expr e) {
        Num zero = new Num(0), one = new Num(1);
        return switch (e) {
            case Num n -> n;
            case Var v -> v;
            case Add(Expr left, Expr right) -> {
                Expr l = simplify(left), r = simplify(right);
                if (l.equals(zero)) yield r;
                if (r.equals(zero)) yield l;
                yield new Add(l, r);
            }
            case Mul(Expr left, Expr right) -> {
                Expr l = simplify(left), r = simplify(right);
                if (l.equals(zero) || r.equals(zero)) yield zero;
                if (l.equals(one)) yield r;
                if (r.equals(one)) yield l;
                yield new Mul(l, r);
            }
        };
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
