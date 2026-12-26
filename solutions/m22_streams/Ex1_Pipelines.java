package m22_streams;

import check.Check;
import java.util.List;
import java.util.stream.Collectors;

public class Ex1_Pipelines {

    static List<String> shout(List<String> names) {
        return names.stream().map(String::toUpperCase).distinct().sorted().toList();
    }

    static int sumOfSquaresOfOdds(List<Integer> nums) {
        return nums.stream().filter(n -> n % 2 != 0).mapToInt(n -> n * n).sum();
    }

    static String initials(List<String> names) {
        return names.stream()
                .map(n -> n.substring(0, 1).toUpperCase() + ".")
                .collect(Collectors.joining());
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
