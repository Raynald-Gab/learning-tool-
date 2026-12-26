package m31_structures;

import check.Check;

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
            Node n = new Node(v);
            n.next = head;
            head = n;
        }

        void addLast(int v) {
            if (head == null) {
                addFirst(v);
                return;
            }
            Node n = head;
            while (n.next != null) n = n.next;
            n.next = new Node(v);
        }

        boolean remove(int v) {
            if (head == null) return false;
            if (head.value == v) {
                head = head.next;
                return true;
            }
            for (Node n = head; n.next != null; n = n.next) {
                if (n.next.value == v) {
                    n.next = n.next.next;
                    return true;
                }
            }
            return false;
        }

        void reverse() {
            Node prev = null;
            Node cur = head;
            while (cur != null) {
                Node next = cur.next;
                cur.next = prev;
                prev = cur;
                cur = next;
            }
            head = prev;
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
