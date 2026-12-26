package m08_methods;

import check.Check;

public class Ex3_Hanoi {

    static void move(int n, String from, String to, String spare) {
        if (n == 0) return;
        move(n - 1, from, spare, to);
        System.out.println(from + " -> " + to);
        move(n - 1, spare, to, from);
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("1 disk", "A -> C", () -> move(1, "A", "C", "B"));
        Check.prints("2 disks", "A -> B\nA -> C\nB -> C", () -> move(2, "A", "C", "B"));
        Check.prints("3 disks", "A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C", () -> move(3, "A", "C", "B"));
        Check.done();
    }
}
