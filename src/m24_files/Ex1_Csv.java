package m24_files;

import check.Check;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/*
 * 24.1  Read and write CSV
 *
 * Products are stored one per line as name,price,quantity.
 *
 * - save(file, products) writes one line per product
 * - load(file) reads them back. Skip blank lines, and skip broken lines (not 3 parts, or a
 *   number that is not a number)
 */
public class Ex1_Csv {

    record Product(String name, double price, int quantity) {}

    static void save(Path file, List<Product> products) throws IOException {
        // TODO
    }

    static List<Product> load(Path file) throws IOException {
        return new ArrayList<>(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("products", ".csv");
        List<Product> items = List.of(new Product("pen", 12.5, 100), new Product("book", 250, 7));
        Check.equal("saved lines", List.of("pen,12.5,100", "book,250.0,7"), () -> {
            save(file, items);
            return Files.readAllLines(file);
        });
        Check.equal("save, then load", items, () -> { save(file, items); return load(file); });
        Check.equal("bad lines are skipped", List.of(new Product("cup", 80, 3)), () -> {
            Files.writeString(file, "\ncup,80,3\nbroken line\nmug,cheap,1\nbag,5,\n");
            return load(file);
        });
        Files.deleteIfExists(file);
        Check.done();
    }
}
