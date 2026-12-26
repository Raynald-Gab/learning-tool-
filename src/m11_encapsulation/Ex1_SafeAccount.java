package m11_encapsulation;

import check.Check;
import java.lang.reflect.Modifier;

/*
 * 11.1  An account that cannot break
 *
 * Make Account protect itself.
 *
 * - The field balance must be private, with a getBalance() method
 * - deposit and withdraw throw IllegalArgumentException when the amount is zero or negative
 * - withdraw throws IllegalStateException when there is not enough money
 * - After an exception the balance must be unchanged
 */
public class Ex1_SafeAccount {

    static class Account {
        long balance; // TODO: make this private

        long getBalance() {
            return 0; // TODO
        }

        void deposit(long amount) {
            balance += amount; // TODO: check first
        }

        void withdraw(long amount) {
            balance -= amount; // TODO: check first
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
