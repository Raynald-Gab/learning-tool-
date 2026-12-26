package m19_maps;

import check.Check;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/*
 * 19.3  Group anagrams
 *
 * Anagrams use the same letters: eat, tea and ate. group(words) returns a list of groups.
 * Groups appear in the order their first word appears, and words keep their order.
 *
 * ["eat", "tan", "ate", "nat", "bat"] gives [[eat, ate], [tan, nat], [bat]].
 */
public class Ex3_Anagrams {

    static List<List<String>> group(List<String> words) {
        return new ArrayList<>(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("three groups", List.of(List.of("eat", "ate"), List.of("tan", "nat"), List.of("bat")),
                () -> group(List.of("eat", "tan", "ate", "nat", "bat")));
        Check.equal("one word", List.of(List.of("a")), () -> group(List.of("a")));
        Check.done();
    }
}
