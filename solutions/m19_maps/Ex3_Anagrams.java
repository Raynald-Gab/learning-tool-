package m19_maps;

import check.Check;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Ex3_Anagrams {

    static List<List<String>> group(List<String> words) {
        Map<String, List<String>> groups = new LinkedHashMap<>();
        for (String word : words) {
            char[] letters = word.toCharArray();
            Arrays.sort(letters);
            groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("three groups", List.of(List.of("eat", "ate"), List.of("tan", "nat"), List.of("bat")),
                () -> group(List.of("eat", "tan", "ate", "nat", "bat")));
        Check.equal("one word", List.of(List.of("a")), () -> group(List.of("a")));
        Check.done();
    }
}
