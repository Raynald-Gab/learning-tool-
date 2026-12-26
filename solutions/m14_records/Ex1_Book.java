package m14_records;

import check.Check;
import java.util.HashSet;
import java.util.Set;

public class Ex1_Book {

    static class Book {
        private final String isbn;
        private final String title;

        Book(String isbn, String title) {
            this.isbn = isbn;
            this.title = title;
        }

        @Override
        public boolean equals(Object o) {
            return o instanceof Book b && isbn.equals(b.isbn);
        }

        @Override
        public int hashCode() {
            return isbn.hashCode();
        }

        @Override
        public String toString() {
            return title + " (" + isbn + ")";
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Book a = new Book("111", "Dune");
        Book b = new Book(new String("111"), "Dune, special edition");
        Book c = new Book("222", "Dune");
        Check.equal("same isbn", true, () -> a.equals(b));
        Check.equal("different isbn", false, () -> a.equals(c));
        Check.equal("not equal to null", false, () -> a.equals(null));
        Check.equal("not equal to a String", false, () -> a.equals((Object) "111"));
        Check.equal("equal books share a hash", true, () -> a.hashCode() == b.hashCode());
        Check.equal("a set keeps 2 of the 3", 2, () -> {
            Set<Book> set = new HashSet<>();
            set.add(a);
            set.add(b);
            set.add(c);
            return set.size();
        });
        Check.equal("toString", "Dune (111)", () -> a.toString());
        Check.done();
    }
}
