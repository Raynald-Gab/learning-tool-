package m35_regex;

import check.Check;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class Ex2_LogReader {

    record Entry(String date, String level, String source, String message) {}

    private static final Pattern LINE = Pattern.compile(
            "(?<date>\\d{4}-\\d{2}-\\d{2}) \\d{2}:\\d{2} \\[(?<level>[A-Z]+)] (?<source>\\w+): (?<message>.*)");

    static Optional<Entry> parse(String line) {
        Matcher m = LINE.matcher(line);
        if (!m.matches()) return Optional.empty();
        return Optional.of(new Entry(m.group("date"), m.group("level"), m.group("source"), m.group("message")));
    }

    static List<String> hashtags(String text) {
        List<String> tags = new ArrayList<>();
        Matcher m = Pattern.compile("#(\\w+)").matcher(text);
        while (m.find()) tags.add(m.group(1));
        return tags;
    }

    static String hideEmails(String text) {
        return text.replaceAll("(\\w)[\\w.-]*@", "$1***@");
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
