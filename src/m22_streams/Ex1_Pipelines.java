package m22_streams;

import check.Check;
import java.util.List;
import java.util.stream.Collectors;

/*
 * 22.1  First pipelines
 *
 * Use a stream for each. No loops.
 *
 * - shout(names): upper case, sorted, without duplicates
 * - sumOfSquaresOfOdds(nums): 1, 2, 3 gives 1 + 9 = 10
 * - initials(names): ["ana", "ben"] gives "A.B."
 */
public class Ex1_Pipelines {

    static List<String> shout(List<String> names) {
        return names; // TODO
    }

    static int sumOfSquaresOfOdds(List<Integer> nums) {
        return 0; // TODO
    }

    static String initials(List<String> names) {
        return ""; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("shout", List.of("ANA", "BEN"), () -> shout(List.of("ben", "Ana", "ana")));
        Check.equal("squares of odds", 10, () -> sumOfSquaresOfOdds(List.of(1, 2, 3)));
        Check.equal("negative odds count too", 9, () -> sumOfSquaresOfOdds(List.of(-3, 2)));
        Check.equal("initials", "A.B.", () -> initials(List.of("ana", "ben")));
        Check.done();
    }
}
