package m27_executors;

import check.Check;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

/*
 * 27.1  Fetch everything at once
 *
 * fetch(id) takes 100 ms to answer. fetchAll(ids) must return the results in the same order
 * as the ids, and 50 ids have to take far less than the 5 seconds that one-by-one would.
 *
 * If any fetch fails, let the exception out.
 */
public class Ex1_FetchAll {

    static String fetch(int id) throws InterruptedException {
        Thread.sleep(100); // pretend this is a slow website
        if (id < 0) throw new IllegalArgumentException("bad id " + id);
        return "user" + id;
    }

    static List<String> fetchAll(List<Integer> ids) throws Exception {
        List<String> results = new ArrayList<>();
        for (int id : ids) results.add(fetch(id)); // TODO: correct, but far too slow
        return results;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("order is kept", List.of("user3", "user1", "user2"), () -> fetchAll(List.of(3, 1, 2)));
        Check.isTrue("50 fetches in under 2 seconds", () -> {
            long start = System.nanoTime();
            List<String> all = fetchAll(IntStream.range(0, 50).boxed().toList());
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println("      took " + ms + " ms");
            return all.size() == 50 && ms < 2000;
        });
        Check.throwsA("a failure is not hidden", Exception.class, () -> fetchAll(List.of(1, -1)));
        Check.done();
    }
}
