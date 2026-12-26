package m22_streams;

import check.Check;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class Ex3_TopWords {

    static List<String> topWords(String text, int n) {
        Map<String, Long> counts = Arrays.stream(text.toLowerCase().split("[^a-z]+"))
                .filter(w -> !w.isBlank())
                .collect(Collectors.groupingBy(w -> w, Collectors.counting()));
        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(n)
                .map(e -> e.getKey() + "=" + e.getValue())
                .toList();
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("top 2", List.of("is=3", "it=3"), () -> topWords("It is what it is, it is!", 2));
        Check.equal("more than there are", List.of("b=2", "a=1"), () -> topWords("...b, a; B?", 10));
        Check.equal("no words", List.of(), () -> topWords("123 !!", 3));
        Check.done();
    }
}
