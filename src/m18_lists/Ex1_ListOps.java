package m18_lists;

import check.Check;
import java.util.ArrayList;
import java.util.List;

/*
 * 18.1  Everyday list work
 *
 * - evens(nums) returns a new list with only the even numbers, in order
 * - withoutDuplicates(items) keeps the first of each value, in order
 * - merge(a, b) takes two sorted lists and returns one sorted list. Do not call sort
 */
public class Ex1_ListOps {

    static List<Integer> evens(List<Integer> nums) {
        return new ArrayList<>(); // TODO
    }

    static List<String> withoutDuplicates(List<String> items) {
        return items; // TODO
    }

    static List<Integer> merge(List<Integer> a, List<Integer> b) {
        return new ArrayList<>(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("evens", List.of(2, 4), () -> evens(List.of(1, 2, 3, 4)));
        Check.equal("without duplicates", List.of("b", "a", "c"), () -> withoutDuplicates(List.of("b", "a", "b", "c", "a")));
        Check.equal("merge", List.of(1, 2, 3, 5, 8, 9), () -> merge(List.of(1, 5, 9), List.of(2, 3, 8)));
        Check.equal("merge with an empty list", List.of(1, 2), () -> merge(List.of(), List.of(1, 2)));
        Check.done();
    }
}
