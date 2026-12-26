package m09_arrays;

import check.Check;

public class Ex3_TicTacToe {

    static char winner(char[][] b) {
        for (int i = 0; i < 3; i++) {
            if (line(b[i][0], b[i][1], b[i][2])) return b[i][0];
            if (line(b[0][i], b[1][i], b[2][i])) return b[0][i];
        }
        if (line(b[0][0], b[1][1], b[2][2])) return b[1][1];
        if (line(b[0][2], b[1][1], b[2][0])) return b[1][1];
        return ' ';
    }

    static boolean line(char a, char b, char c) {
        return a != ' ' && a == b && b == c;
    }

    // ---------------- checks (no need to change) ----------------
    static char[][] board(String a, String b, String c) {
        return new char[][] {a.toCharArray(), b.toCharArray(), c.toCharArray()};
    }

    public static void main(String[] args) {
        Check.equal("row", 'X', () -> winner(board("XXX", "OO ", "   ")));
        Check.equal("column", 'O', () -> winner(board("XO ", "XO ", " OX")));
        Check.equal("diagonal", 'X', () -> winner(board("XO ", "OX ", "  X")));
        Check.equal("other diagonal", 'O', () -> winner(board("XXO", "XO ", "O  ")));
        Check.equal("no winner", ' ', () -> winner(board("XOX", "XOO", "OXX")));
        Check.equal("empty board", ' ', () -> winner(board("   ", "   ", "   ")));
        Check.done();
    }
}
