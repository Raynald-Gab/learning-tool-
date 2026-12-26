package m26_threads;

import check.Check;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.IntStream;

public class Ex2_ParallelSum {

    static long parallelSum(int[] nums, int threads) throws InterruptedException {
        long[] results = new long[threads];
        Thread[] workers = new Thread[threads];
        for (int t = 0; t < threads; t++) {
            int id = t;
            int from = (int) ((long) nums.length * t / threads);
            int to = (int) ((long) nums.length * (t + 1) / threads);
            workers[t] = new Thread(() -> {
                long sum = 0;
                for (int i = from; i < to; i++) sum += nums[i];
                results[id] = sum;
            });
            workers[t].start();
        }
        long total = 0;
        for (int t = 0; t < threads; t++) {
            workers[t].join();
            total += results[t];
        }
        return total;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] big = IntStream.rangeClosed(1, 5_000_000).toArray();
        Check.equal("4 threads", 12_500_002_500_000L, () -> parallelSum(big, 4));
        Check.equal("7 threads", 12_500_002_500_000L, () -> parallelSum(big, 7));
        Check.equal("more threads than numbers", 6L, () -> parallelSum(new int[] {1, 2, 3}, 8));
        Check.equal("empty array", 0L, () -> parallelSum(new int[0], 4));
        Check.done();
    }
}
