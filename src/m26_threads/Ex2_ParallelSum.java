package m26_threads;

import check.Check;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.IntStream;

/*
 * 26.2  Split the work
 *
 * parallelSum(nums, threads) adds up a big array using several threads. Give each thread
 * its own part of the array and its own result slot, then add the slots together at the
 * end. Because nothing is shared, you need no locks.
 */
public class Ex2_ParallelSum {

    static long parallelSum(int[] nums, int threads) throws InterruptedException {
        return 0; // TODO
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
