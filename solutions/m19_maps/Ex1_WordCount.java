package m19_maps;

import check.Check;
import java.util.Map;
import java.util.TreeMap;

public class Ex1_WordCount {

    static Map<String, Integer> wordCount(String text) {
        Map<String, Integer> counts = new TreeMap<>();
        for (String word : text.toLowerCase().strip().split("\\s+")) {
            counts.merge(word, 1, Integer::sum);
        }
        return counts;
    }

    static String mostCommon(String text) {
        String best = null;
        int bestCount = 0;
        for (Map.Entry<String, Integer> e : wordCount(text).entrySet()) {
            if (e.getValue() > bestCount) {
                best = e.getKey();
                bestCount = e.getValue();
            }
        }
        return best;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("count", Map.of("the", 2, "cat", 1, "dog", 1), () -> wordCount("The cat the  dog"));
        Check.equal("most common", "the", () -> mostCommon("The cat the dog"));
        Check.equal("a tie", "a", () -> mostCommon("b a b a c"));
        Check.done();
    }
}
