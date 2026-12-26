package m20_sorting;

import check.Check;
import java.util.Arrays;
import java.util.Random;

public class Ex2_Search {

    static int search(int[] sorted, int target) {
        int low = 0, high = sorted.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    static void bubbleSort(int[] a) {
        boolean swapped = true;
        for (int end = a.length - 1; swapped; end--) {
            swapped = false;
            for (int i = 0; i < end; i++) {
                if (a[i] > a[i + 1]) {
                    int t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                    swapped = true;
                }
            }
        }
    }

    static int[] mergeSort(int[] a) {
        if (a.length < 2) return a.clone();
        int mid = a.length / 2;
        int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));
        int[] right = mergeSort(Arrays.copyOfRange(a, mid, a.length));
        int[] out = new int[a.length];
        int i = 0, j = 0;
        for (int k = 0; k < out.length; k++) {
            if (j == right.length || (i < left.length && left[i] <= right[j])) out[k] = left[i++];
            else out[k] = right[j++];
        }
        return out;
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
