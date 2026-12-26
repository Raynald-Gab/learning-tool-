package m09_arrays;

import check.Check;

/*
 * 9.3  Tic-tac-toe winner
 *
 * winner(board) gets a 3 by 3 char[][] holding 'X', 'O' or ' '. Return the winner's letter,
 * or ' ' when nobody has three in a row. Check rows, columns and both diagonals.
 */
public class Ex3_TicTacToe {

    static char winner(char[][] b) {
        return '?'; // TODO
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
