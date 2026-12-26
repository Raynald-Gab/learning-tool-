package m18_lists;

import check.Check;
import java.util.ArrayList;
import java.util.List;

public class Ex1_ListOps {

    static List<Integer> evens(List<Integer> nums) {
        List<Integer> result = new ArrayList<>();
        for (int n : nums) {
            if (n % 2 == 0) result.add(n);
        }
        return result;
    }

    static List<String> withoutDuplicates(List<String> items) {
        List<String> result = new ArrayList<>();
        for (String s : items) {
            if (!result.contains(s)) result.add(s);
        }
        return result;
    }

    static List<Integer> merge(List<Integer> a, List<Integer> b) {
        List<Integer> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < a.size() && j < b.size()) {
            if (a.get(i) <= b.get(j)) result.add(a.get(i++));
            else result.add(b.get(j++));
        }
        while (i < a.size()) result.add(a.get(i++));
        while (j < b.size()) result.add(b.get(j++));
        return result;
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
