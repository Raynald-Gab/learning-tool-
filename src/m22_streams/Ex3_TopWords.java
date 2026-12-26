package m22_streams;

import check.Check;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/*
 * 22.3  The top words
 *
 * topWords(text, n) returns the n most common words as "word=count", most frequent first,
 * with ties in alphabetical order. Ignore case and everything that is not a letter a to z.
 *
 * topWords("It is what it is, it is!", 2) gives [is=3, it=3].
 */
public class Ex3_TopWords {

    static List<String> topWords(String text, int n) {
        return List.of(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("top 2", List.of("is=3", "it=3"), () -> topWords("It is what it is, it is!", 2));
        Check.equal("more than there are", List.of("b=2", "a=1"), () -> topWords("...b, a; B?", 10));
        Check.equal("no words", List.of(), () -> topWords("123 !!", 3));
        Check.done();
    }
}
