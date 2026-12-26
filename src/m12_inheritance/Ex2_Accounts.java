package m12_inheritance;

import check.Check;

/*
 * 12.2  Savings and checking accounts
 *
 * Account is finished. Write two subclasses:
 *
 * - Savings(balance, ratePercent): monthEnd() adds interest of balance × rate / 100
 * - Checking(balance, overdraft): withdraw may go below zero, down to -overdraft. Its
 *   monthEnd() charges a fee of 10 if the balance is negative
 */
public class Ex2_Accounts {

    static class Account {
        protected double balance;

        Account(double balance) {
            this.balance = balance;
        }

        boolean withdraw(double amount) {
            if (amount > balance) return false;
            balance -= amount;
            return true;
        }

        void monthEnd() {
            // a plain account does nothing at the end of the month
        }
    }

    static class Savings extends Account {
        Savings(double balance, double ratePercent) {
            super(balance); // TODO: also remember the rate, and override monthEnd()
        }
    }

    static class Checking extends Account {
        Checking(double balance, double overdraft) {
            super(balance); // TODO: also remember the overdraft, and override 2 methods
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account s = new Savings(1000, 2);
        Account c = new Checking(100, 50);
        Check.equal("savings earns 2 percent", 1020.0, () -> { s.monthEnd(); return s.balance; });
        Check.equal("savings cannot go below zero", false, () -> s.withdraw(5000));
        Check.equal("checking can go to -50", true, () -> c.withdraw(150));
        Check.equal("but not further", false, () -> c.withdraw(1));
        Check.equal("a negative balance costs 10", -60.0, () -> { c.monthEnd(); return c.balance; });
        Check.done();
    }
}
