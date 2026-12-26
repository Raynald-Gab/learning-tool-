package m24_files;

import check.Check;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Stream;

public class Ex2_Tree {

    static Map<String, Integer> countByExtension(Path dir) throws IOException {
        Map<String, Integer> counts = new TreeMap<>();
        for (Path p : filesIn(dir)) {
            String name = p.getFileName().toString();
            int dot = name.lastIndexOf('.');
            counts.merge(dot < 0 ? "none" : name.substring(dot + 1), 1, Integer::sum);
        }
        return counts;
    }

    static List<String> find(Path dir, String text) throws IOException {
        List<String> names = new ArrayList<>();
        for (Path p : filesIn(dir)) {
            if (Files.readString(p).contains(text)) names.add(p.getFileName().toString());
        }
        names.sort(null);
        return names;
    }

    static List<Path> filesIn(Path dir) throws IOException {
        try (Stream<Path> paths = Files.walk(dir)) {
            return paths.filter(Files::isRegularFile).toList();
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("tree");
        Path sub = Files.createDirectories(dir.resolve("a").resolve("b"));
        Files.writeString(dir.resolve("Main.java"), "class Main {}");
        Files.writeString(sub.resolve("App.java"), "class App { TODO }");
        Files.writeString(sub.resolve("notes.txt"), "TODO: sleep");
        Files.writeString(dir.resolve("README"), "hello");
        Check.equal("count by extension", Map.of("java", 2, "txt", 1, "none", 1), () -> countByExtension(dir));
        Check.equal("files with TODO", List.of("App.java", "notes.txt"), () -> find(dir, "TODO"));
        Check.equal("no match", List.of(), () -> find(dir, "banana"));
        Check.done();
    }
}
