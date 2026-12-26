package m10_classes;

import check.Check;

/*
 * 10.1  Bank account
 *
 * Finish the Account class.
 *
 * - The constructor saves the owner. A new account starts with a balance of 0
 * - deposit(amount) adds to the balance
 * - withdraw(amount) takes money out and returns true. If there is not enough, it changes
 *   nothing and returns false
 */
public class Ex1_Account {

    static class Account {
        String owner;
        double balance;

        Account(String owner) {
            // TODO
        }

        void deposit(double amount) {
            // TODO
        }

        boolean withdraw(double amount) {
            return false; // TODO
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account a = new Account("Ana");
        Account b = new Account("Ben");
        Check.equal("owner is saved", "Ana", () -> a.owner);
        Check.equal("deposit 100", 100.0, () -> { a.deposit(100); return a.balance; });
        Check.equal("withdraw 30 works", true, () -> a.withdraw(30));
        Check.equal("70 is left", 70.0, () -> a.balance);
        Check.equal("withdraw 500 is refused", false, () -> a.withdraw(500));
        Check.equal("still 70", 70.0, () -> a.balance);
        Check.equal("Ben is not affected", 0.0, () -> b.balance);
        Check.done();
    }
}
