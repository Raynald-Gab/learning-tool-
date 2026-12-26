package m20_sorting;

import check.Check;
import java.util.Arrays;
import java.util.Random;

/*
 * 20.2  Write the algorithms
 *
 * Write these yourself, without Arrays.sort or Arrays.binarySearch.
 *
 * - search(sorted, target): binary search. Return the index, or -1
 * - bubbleSort(a): sort in place by swapping neighbours that are in the wrong order, until
 *   nothing needs swapping
 * - mergeSort(a): return a sorted copy. Split in half, sort each half with recursion, then
 *   merge. This must handle 200,000 numbers quickly
 */
public class Ex2_Search {

    static int search(int[] sorted, int target) {
        return -1; // TODO
    }

    static void bubbleSort(int[] a) {
        // TODO
    }

    static int[] mergeSort(int[] a) {
        return a; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] s = {3, 8, 12, 20, 31, 45, 60};
        Check.equal("find 45", 5, () -> search(s, 45));
        Check.equal("find the first", 0, () -> search(s, 3));
        Check.equal("13 is missing", -1, () -> search(s, 13));
        Check.equal("empty array", -1, () -> search(new int[0], 1));
        Check.equal("bubble sort", new int[] {1, 2, 4, 5, 8}, () -> { int[] a = {5, 1, 4, 2, 8}; bubbleSort(a); return a; });
        Check.equal("merge sort", new int[] {-3, 0, 2, 2, 9}, () -> mergeSort(new int[] {2, 9, -3, 2, 0}));
        int[] big = new Random(1).ints(200_000).toArray();
        int[] expected = big.clone();
        Arrays.sort(expected);
        Check.isTrue("merge sort with 200,000 numbers", () -> Arrays.equals(expected, mergeSort(big)));
        Check.done();
    }
}
