package m08_methods;

import check.Check;

/*
 * 8.3  Tower of Hanoi
 *
 * Move a stack of n disks from peg A to peg C, using B as a spare. Move one disk at a time
 * and never put a bigger disk on a smaller one. Print each move. For two disks:
 *
 * A -> B
 * A -> C
 * B -> C
 */
public class Ex3_Hanoi {

    static void move(int n, String from, String to, String spare) {
        // TODO: 2 recursive calls and 1 println
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("1 disk", "A -> C", () -> move(1, "A", "C", "B"));
        Check.prints("2 disks", "A -> B\nA -> C\nB -> C", () -> move(2, "A", "C", "B"));
        Check.prints("3 disks", "A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C", () -> move(3, "A", "C", "B"));
        Check.done();
    }
}
