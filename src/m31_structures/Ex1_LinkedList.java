package m31_structures;

import check.Check;

/*
 * 31.1  Linked list
 *
 * Finish the list. Use nodes only, with no arrays or Java collections.
 *
 * - addFirst(v) and addLast(v)
 * - remove(v) removes the first match and returns whether it found one
 * - reverse() reverses the list by changing links, without creating nodes
 */
public class Ex1_LinkedList {

    static class Node {
        int value;
        Node next;

        Node(int value) {
            this.value = value;
        }
    }

    static class LinkedList {
        Node head;

        void addFirst(int v) {
            // TODO
        }

        void addLast(int v) {
            // TODO: remember the empty list
        }

        boolean remove(int v) {
            return false; // TODO
        }

        void reverse() {
            // TODO
        }

        @Override
        public String toString() {
            StringBuilder sb = new StringBuilder();
            for (Node n = head; n != null; n = n.next) sb.append(n.value).append(' ');
            return sb.toString().strip();
        }
    }

    // ---------------- checks (no need to change) ----------------
    static LinkedList of(int... values) {
        LinkedList l = new LinkedList();
        for (int v : values) l.addLast(v);
        return l;
    }

    public static void main(String[] args) {
        Check.equal("addLast", "1 2 3", () -> of(1, 2, 3).toString());
        Check.equal("addFirst", "0 1 2", () -> { LinkedList l = of(1, 2); l.addFirst(0); return l.toString(); });
        Check.equal("remove the head", "2 3", () -> { LinkedList l = of(1, 2, 3); l.remove(1); return l.toString(); });
        Check.equal("remove the last", "1 2", () -> { LinkedList l = of(1, 2, 3); l.remove(3); return l.toString(); });
        Check.equal("remove a missing value", false, () -> of(1, 2).remove(9));
        Check.equal("reverse", "4 3 2 1", () -> { LinkedList l = of(1, 2, 3, 4); l.reverse(); return l.toString(); });
        Check.equal("reverse an empty list", "", () -> { LinkedList l = of(); l.reverse(); return l.toString(); });
        Check.done();
    }
}
