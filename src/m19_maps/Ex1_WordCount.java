package m19_maps;

import check.Check;
import java.util.Map;
import java.util.TreeMap;

/*
 * 19.1  Count words
 *
 * - wordCount(text) returns how often each word appears. Ignore letter case. Words are
 *   separated by one or more spaces
 * - mostCommon(text) returns the most frequent word. If there is a tie, return the one that
 *   comes first alphabetically
 */
public class Ex1_WordCount {

    static Map<String, Integer> wordCount(String text) {
        return new TreeMap<>(); // TODO
    }

    static String mostCommon(String text) {
        return ""; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("count", Map.of("the", 2, "cat", 1, "dog", 1), () -> wordCount("The cat the  dog"));
        Check.equal("most common", "the", () -> mostCommon("The cat the dog"));
        Check.equal("a tie", "a", () -> mostCommon("b a b a c"));
        Check.done();
    }
}
