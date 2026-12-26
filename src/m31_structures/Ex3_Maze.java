package m31_structures;

import check.Check;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;

/*
 * 31.3  Shortest way out
 *
 * shortest(maze) returns the fewest steps from S to E, moving up, down, left or right. # is
 * a wall. Return -1 when there is no way.
 */
public class Ex3_Maze {

    static int shortest(String[] maze) {
        return 0; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a straight line", 3, () -> shortest(new String[] {"S..E"}));
        Check.equal("around a wall", 6, () -> shortest(new String[] {
                "S#E",
                ".#.",
                "..."}));
        Check.equal("two ways, take the short one", 4, () -> shortest(new String[] {
                "S....",
                ".###.",
                "..E#.",
                "....."}));
        Check.equal("no way out", -1, () -> shortest(new String[] {"S#E"}));
        Check.done();
    }
}
