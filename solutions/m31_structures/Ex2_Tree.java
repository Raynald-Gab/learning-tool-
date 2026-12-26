package m31_structures;

import check.Check;
import java.util.ArrayList;
import java.util.List;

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
        if (t == null) return false;
        if (t.value == v) return true;
        return contains(v < t.value ? t.left : t.right, v);
    }

    static int height(Tree t) {
        if (t == null) return 0;
        return 1 + Math.max(height(t.left), height(t.right));
    }

    static List<Integer> inOrder(Tree t) {
        List<Integer> out = new ArrayList<>();
        if (t != null) {
            out.addAll(inOrder(t.left));
            out.add(t.value);
            out.addAll(inOrder(t.right));
        }
        return out;
    }

    static boolean isValid(Tree t) {
        return valid(t, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    static boolean valid(Tree t, long min, long max) {
        if (t == null) return true;
        if (t.value <= min || t.value >= max) return false;
        return valid(t.left, min, t.value) && valid(t.right, t.value, max);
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
