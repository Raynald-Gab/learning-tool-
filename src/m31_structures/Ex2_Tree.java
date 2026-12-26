package m31_structures;

import check.Check;
import java.util.ArrayList;
import java.util.List;

/*
 * 31.2  Search tree
 *
 * insert is done for you. Write the rest with recursion.
 *
 * - contains(t, v) must follow one path only, not search everything
 * - height(t) is the number of levels. An empty tree has height 0
 * - inOrder(t) returns the values in sorted order
 * - isValid(t) checks that a tree really follows the search tree rule everywhere
 */
public class Ex2_Tree {

    static class Tree {
        int value;
        Tree left, right;

        Tree(int value) {
            this.value = value;
        }
    }

    static Tree insert(Tree t, int v) {
        if (t == null) return new Tree(v);
        if (v < t.value) t.left = insert(t.left, v);
        else if (v > t.value) t.right = insert(t.right, v);
        return t;
    }

    static boolean contains(Tree t, int v) {
        return false; // TODO
    }

    static int height(Tree t) {
        return 0; // TODO
    }

    static List<Integer> inOrder(Tree t) {
        return new ArrayList<>(); // TODO
    }

    static boolean isValid(Tree t) {
        return true; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    static Tree of(int... values) {
        Tree t = null;
        for (int v : values) t = insert(t, v);
        return t;
    }

    public static void main(String[] args) {
        Tree t = of(50, 30, 70, 20, 40, 60);
        Check.equal("contains 40", true, () -> contains(t, 40));
        Check.equal("contains 45", false, () -> contains(t, 45));
        Check.equal("height", 3, () -> height(t));
        Check.equal("height when inserted in order", 5, () -> height(of(1, 2, 3, 4, 5)));
        Check.equal("in order", List.of(20, 30, 40, 50, 60, 70), () -> inOrder(t));
        Check.equal("a valid tree", true, () -> isValid(t));
        Check.equal("a sneaky broken tree", false, () -> {
            Tree bad = of(50, 30, 70);
            bad.left.right = new Tree(55); // bigger than 30, but it is on the left of 50
            return isValid(bad);
        });
        Check.done();
    }
}
