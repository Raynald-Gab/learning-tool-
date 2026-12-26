package m26_threads;

import check.Check;
import java.util.ArrayList;
import java.util.List;

/*
 * 26.1  A bank with many tellers
 *
 * Many threads use the same Bank. In the starter, money disappears. Fix it so that:
 *
 * - deposit never loses an update
 * - transfer moves money only if there is enough, and returns whether it did. Nobody should
 *   ever see the money in neither account or in both
 * - total() is always correct, even in the middle of transfers
 */
public class Ex1_SafeBank {

    static class Bank {
        private final long[] accounts = new long[10];

        void deposit(int account, long amount) { // TODO: not thread-safe
            accounts[account] += amount;
        }

        boolean transfer(int from, int to, long amount) {
            return false; // TODO
        }

        long total() { // TODO: not thread-safe
            long sum = 0;
            for (long a : accounts) sum += a;
            return sum;
        }

        long balance(int account) { // TODO: not thread-safe
            return accounts[account];
        }
    }

    // ---------------- checks (no need to change) ----------------
    static void inThreads(int count, Runnable work) throws InterruptedException {
        List<Thread> all = new ArrayList<>();
        for (int i = 0; i < count; i++) all.add(new Thread(work));
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }

    public static void main(String[] args) {
        Bank small = new Bank();
        Check.equal("transfer works", true, () -> { small.deposit(0, 100); return small.transfer(0, 1, 60); });
        Check.equal("both balances are right", "40 60", () -> small.balance(0) + " " + small.balance(1));
        Check.equal("not enough money", false, () -> small.transfer(0, 1, 41));

        Bank bank = new Bank();
        Check.equal("8 threads make 800,000 deposits", 800_000L, () -> {
            inThreads(8, () -> { for (int i = 0; i < 100_000; i++) bank.deposit(i % 10, 1); });
            return bank.total();
        });
        Check.equal("the total is right during transfers", 0L, () -> {
            long[] wrong = new long[1];
            Thread mover = new Thread(() -> { for (int i = 0; i < 200_000; i++) bank.transfer(i % 10, (i + 3) % 10, 5); });
            mover.start();
            while (mover.isAlive()) if (bank.total() != 800_000L) wrong[0]++;
            return wrong[0];
        });
        Check.done();
    }
}
