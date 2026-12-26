package m17_generics;

import check.Check;
import java.util.List;

/*
 * 17.1  A generic Pair
 *
 * - Finish the generic class Pair<A, B> with first(), second() and swap(), which returns a
 *   new Pair with the sides exchanged
 * - Write the generic method firstOr(list, fallback): the first item, or fallback when the
 *   list is empty
 */
public class Ex1_Pair {

    static class Pair<A, B> {
        private final A first;
        private final B second;

        Pair(A first, B second) {
            this.first = first;
            this.second = second;
        }

        A first() {
            return first;
        }

        B second() {
            return second;
        }

        Pair<B, A> swap() {
            return null; // TODO
        }
    }

    static <T> T firstOr(List<T> list, T fallback) {
        return null; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("Ana", 19);
        Check.equal("swap, first", 19, () -> p.swap().first());
        Check.equal("swap, second", "Ana", () -> p.swap().second());
        Check.equal("firstOr with items", "x", () -> firstOr(List.of("x", "y"), "none"));
        Check.equal("firstOr when empty", 0, () -> firstOr(List.<Integer>of(), 0));
        Check.done();
    }
}
