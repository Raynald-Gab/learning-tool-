package m12_inheritance;

import check.Check;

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
        private final double ratePercent;

        Savings(double balance, double ratePercent) {
            super(balance);
            this.ratePercent = ratePercent;
        }

        @Override
        void monthEnd() {
            balance += balance * ratePercent / 100;
        }
    }

    static class Checking extends Account {
        private final double overdraft;

        Checking(double balance, double overdraft) {
            super(balance);
            this.overdraft = overdraft;
        }

        @Override
        boolean withdraw(double amount) {
            if (balance - amount < -overdraft) return false;
            balance -= amount;
            return true;
        }

        @Override
        void monthEnd() {
            if (balance < 0) balance -= 10;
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
