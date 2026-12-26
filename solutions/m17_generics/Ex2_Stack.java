package m17_generics;

import check.Check;
import java.util.Arrays;
import java.util.NoSuchElementException;

public class Ex2_Stack {

    static class Stack<E> {
        private Object[] items = new Object[4];
        private int size = 0;

        void push(E item) {
            if (size == items.length) items = Arrays.copyOf(items, size * 2);
            items[size++] = item;
        }

        @SuppressWarnings("unchecked")
        E pop() {
            if (size == 0) throw new NoSuchElementException("The stack is empty");
            size--;
            E item = (E) items[size];
            items[size] = null;
            return item;
        }

        boolean isEmpty() {
            return size == 0;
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
