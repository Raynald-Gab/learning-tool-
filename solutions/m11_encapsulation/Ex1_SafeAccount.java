package m11_encapsulation;

import check.Check;
import java.lang.reflect.Modifier;

public class Ex1_SafeAccount {

    static class Account {
        private long balance;

        long getBalance() {
            return balance;
        }

        void deposit(long amount) {
            requirePositive(amount);
            balance += amount;
        }

        void withdraw(long amount) {
            requirePositive(amount);
            if (amount > balance) throw new IllegalStateException("Not enough money");
            balance -= amount;
        }

        private void requirePositive(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("Amount must be positive: " + amount);
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account a = new Account();
        Check.isTrue("balance is private", () ->
                Modifier.isPrivate(Account.class.getDeclaredField("balance").getModifiers()));
        Check.equal("deposit 100", 100L, () -> { a.deposit(100); return a.getBalance(); });
        Check.throwsA("deposit -5", IllegalArgumentException.class, () -> a.deposit(-5));
        Check.throwsA("withdraw 0", IllegalArgumentException.class, () -> a.withdraw(0));
        Check.throwsA("withdraw 101", IllegalStateException.class, () -> a.withdraw(101));
        Check.equal("balance is still 100", 100L, () -> a.getBalance());
        Check.equal("withdraw 40", 60L, () -> { a.withdraw(40); return a.getBalance(); });
        Check.done();
    }
}
