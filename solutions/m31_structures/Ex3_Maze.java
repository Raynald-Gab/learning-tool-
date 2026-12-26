package m31_structures;

import check.Check;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;

public class Ex3_Maze {

    static int shortest(String[] maze) {
        int rows = maze.length, cols = maze[0].length();
        int[][] distance = new int[rows][cols];
        for (int[] row : distance) Arrays.fill(row, -1);
        Queue<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < rows; r++) {
            int c = maze[r].indexOf('S');
            if (c >= 0) {
                queue.add(new int[] {r, c});
                distance[r][c] = 0;
            }
        }
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!queue.isEmpty()) {
            int[] at = queue.remove();
            if (maze[at[0]].charAt(at[1]) == 'E') return distance[at[0]][at[1]];
            for (int[] m : moves) {
                int r = at[0] + m[0], c = at[1] + m[1];
                if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
                if (maze[r].charAt(c) == '#' || distance[r][c] >= 0) continue;
                distance[r][c] = distance[at[0]][at[1]] + 1;
                queue.add(new int[] {r, c});
            }
        }
        return -1;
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
