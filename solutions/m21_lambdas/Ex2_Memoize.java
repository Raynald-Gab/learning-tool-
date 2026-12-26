package m21_lambdas;

import check.Check;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;
import java.util.function.UnaryOperator;

public class Ex2_Memoize {

    static <T> UnaryOperator<T> twice(UnaryOperator<T> f) {
        return x -> f.apply(f.apply(x));
    }

    static <T, R> Function<T, R> memoize(Function<T, R> f) {
        Map<T, R> cache = new HashMap<>();
        return x -> cache.computeIfAbsent(x, f);
    }

    // ---------------- checks (no need to change) ----------------
    static int calls = 0;

    static int slowSquare(int x) {
        calls++;
        return x * x;
    }

    public static void main(String[] args) {
        Check.equal("add 3 twice", 16, () -> twice((Integer x) -> x + 3).apply(10));
        Check.equal("shout twice", "hi!!", () -> twice((String s) -> s + "!").apply("hi"));
        Function<Integer, Integer> fast = memoize(Ex2_Memoize::slowSquare);
        Check.equal("the result is right", 81, () -> fast.apply(9));
        Check.equal("and again", 81, () -> fast.apply(9));
        Check.equal("slowSquare ran only once", 1, () -> calls);
        Check.equal("a new input runs it again", 2, () -> { fast.apply(5); return calls; });
        Check.done();
    }
}
