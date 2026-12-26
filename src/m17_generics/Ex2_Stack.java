package m17_generics;

import check.Check;
import java.util.Arrays;
import java.util.NoSuchElementException;

/*
 * 17.2  Build your own stack
 *
 * Write a generic Stack<E> on top of an array. The last item in is the first one out.
 *
 * - push(item) adds an item. When the array is full, move to one twice as big
 * - pop() removes and returns the newest item, or throws NoSuchElementException when empty
 * - isEmpty() and size()
 *
 * Object[] is used because Java does not allow new E[4].
 */
public class Ex2_Stack {

    static class Stack<E> {
        private Object[] items = new Object[4];
        private int size = 0;

        void push(E item) {
            // TODO
        }

        @SuppressWarnings("unchecked")
        E pop() {
            return null; // TODO: you will need the cast (E)
        }

        boolean isEmpty() {
            return true; // TODO
        }

        int size() {
            return size;
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Stack<String> s = new Stack<>();
        Check.equal("starts empty", true, () -> s.isEmpty());
        Check.equal("last in, first out", "cba", () -> {
            s.push("a");
            s.push("b");
            s.push("c");
            return s.pop() + s.pop() + s.pop();
        });
        Check.throwsA("pop when empty", NoSuchElementException.class, () -> s.pop());
        Stack<Integer> big = new Stack<>();
        Check.equal("it grows", 1000, () -> {
            for (int i = 0; i < 1000; i++) big.push(i);
            return big.size();
        });
        Check.equal("nothing was lost", 999, () -> big.pop());
        Check.done();
    }
}
