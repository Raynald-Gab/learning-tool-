package m35_regex;

import check.Check;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/*
 * 35.2  Read a log file
 *
 * - parse(line) turns 2025-03-05 14:02 [ERROR] disk: almost full into an Entry with date,
 *   level, source and message. A line that does not fit gives an empty Optional
 * - hashtags(text) returns all tags without the #: "I #love #java17!" gives [love, java17]
 * - hideEmails(text) keeps only the first character of each name: ana.cruz@mail.com becomes
 *   a***@mail.com
 */
public class Ex2_LogReader {

    record Entry(String date, String level, String source, String message) {}

    // TODO: a good place for a compiled Pattern

    static Optional<Entry> parse(String line) {
        return Optional.empty(); // TODO
    }

    static List<String> hashtags(String text) {
        return new ArrayList<>(); // TODO
    }

    static String hideEmails(String text) {
        return text; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a good line", Optional.of(new Entry("2025-03-05", "ERROR", "disk", "almost full")),
                () -> parse("2025-03-05 14:02 [ERROR] disk: almost full"));
        Check.equal("a message with a colon in it", "code: 7",
                () -> parse("2025-03-05 14:02 [INFO] app: code: 7").map(Entry::message).orElse("nothing"));
        Check.equal("a broken line", Optional.empty(), () -> parse("something else"));
        Check.equal("hashtags", List.of("love", "java17"), () -> hashtags("I #love #java17!"));
        Check.equal("no hashtags", List.of(), () -> hashtags("just # text"));
        Check.equal("two emails", "a***@mail.com and b***@x.org", () -> hideEmails("ana.cruz@mail.com and b@x.org"));
        Check.done();
    }
}
