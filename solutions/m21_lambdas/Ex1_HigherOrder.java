package m21_lambdas;

import check.Check;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BinaryOperator;
import java.util.function.Function;
import java.util.function.Predicate;

public class Ex1_HigherOrder {

    static <T> List<T> filter(List<T> list, Predicate<T> test) {
        List<T> out = new ArrayList<>();
        for (T item : list) {
            if (test.test(item)) out.add(item);
        }
        return out;
    }

    static <T, R> List<R> map(List<T> list, Function<T, R> f) {
        List<R> out = new ArrayList<>();
        for (T item : list) out.add(f.apply(item));
        return out;
    }

    static <T> T reduce(List<T> list, T start, BinaryOperator<T> op) {
        T result = start;
        for (T item : list) result = op.apply(result, item);
        return result;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Integer> n = List.of(1, 2, 3, 4);
        Check.equal("filter", List.of(3, 4), () -> filter(n, x -> x > 2));
        Check.equal("map", List.of("#1", "#2", "#3", "#4"), () -> map(n, x -> "#" + x));
        Check.equal("reduce to a sum", 10, () -> reduce(n, 0, Integer::sum));
        Check.equal("reduce to a product", 24, () -> reduce(n, 1, (a, b) -> a * b));
        Check.equal("all together", 25, () -> reduce(map(filter(n, x -> x > 2), x -> x * x), 0, Integer::sum));
        Check.done();
    }
}
