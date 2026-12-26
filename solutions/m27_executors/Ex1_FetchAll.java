package m27_executors;

import check.Check;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

public class Ex1_FetchAll {

    static String fetch(int id) throws InterruptedException {
        Thread.sleep(100); // pretend this is a slow website
        if (id < 0) throw new IllegalArgumentException("bad id " + id);
        return "user" + id;
    }

    static List<String> fetchAll(List<Integer> ids) throws Exception {
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<String>> futures = new ArrayList<>();
            for (int id : ids) futures.add(pool.submit(() -> fetch(id)));
            List<String> results = new ArrayList<>();
            for (Future<String> f : futures) results.add(f.get());
            return results;
        }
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
