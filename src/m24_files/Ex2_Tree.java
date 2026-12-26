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

/*
 * 24.2  Explore folders
 *
 * - countByExtension(dir) counts files in dir and all its subfolders by extension: {java=2,
 *   txt=1}. Files without a dot count as "none"
 * - find(dir, text) returns the names of all files containing the text, sorted by name
 *
 * Files.walk(dir) returns a stream of everything inside. Folders are included, so filter
 * them out, and close the stream.
 */
public class Ex2_Tree {

    static Map<String, Integer> countByExtension(Path dir) throws IOException {
        return new TreeMap<>(); // TODO
    }

    static List<String> find(Path dir, String text) throws IOException {
        return new ArrayList<>(); // TODO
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
