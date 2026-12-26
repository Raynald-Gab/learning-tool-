package m26_threads;

import check.Check;
import java.util.ArrayList;
import java.util.List;

public class Ex1_SafeBank {

    static class Bank {
        private final long[] accounts = new long[10];

        synchronized void deposit(int account, long amount) {
            accounts[account] += amount;
        }

        synchronized boolean transfer(int from, int to, long amount) {
            if (accounts[from] < amount) return false;
            accounts[from] -= amount;
            accounts[to] += amount;
            return true;
        }

        synchronized long total() {
            long sum = 0;
            for (long a : accounts) sum += a;
            return sum;
        }

        synchronized long balance(int account) {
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
