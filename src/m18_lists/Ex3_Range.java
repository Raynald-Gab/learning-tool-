package m18_lists;

import check.Check;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

/*
 * 18.3  Make for-each work on your class
 *
 * Finish Range so this loop visits 3, 4 and 5: for (int n : new Range(3, 6)). The end is
 * not included.
 *
 * You need to write an Iterator<Integer> with hasNext() and next(). When nothing is left,
 * next() throws NoSuchElementException.
 */
public class Ex3_Range {

    static class Range implements Iterable<Integer> {
        private final int start, end;

        Range(int start, int end) {
            this.start = start;
            this.end = end;
        }

        @Override
        public Iterator<Integer> iterator() {
            return new Iterator<>() {
                private int current = start;

                @Override
                public boolean hasNext() {
                    return false; // TODO
                }

                @Override
                public Integer next() {
                    return null; // TODO
                }
            };
        }
    }

    // ---------------- checks (no need to change) ----------------
    static List<Integer> collect(Range r) {
        List<Integer> out = new ArrayList<>();
        for (int n : r) out.add(n);
        return out;
    }

    public static void main(String[] args) {
        Range r = new Range(3, 6);
        Check.equal("3 to 6", List.of(3, 4, 5), () -> collect(r));
        Check.equal("a second loop works too", List.of(3, 4, 5), () -> collect(r));
        Check.equal("an empty range", List.of(), () -> collect(new Range(5, 5)));
        Check.throwsA("next() at the end", NoSuchElementException.class, () -> new Range(1, 1).iterator().next());
        Check.done();
    }
}
