package m13_interfaces;

import check.Check;

public class Ex2_Game {

    static abstract class Fighter {
        int health = 100;

        abstract int damage();

        final void attack(Fighter target) {
            target.health = Math.max(0, target.health - damage());
        }
    }

    static class Warrior extends Fighter {
        int damage() {
            return health < 30 ? 20 : 10;
        }
    }

    static class Mage extends Fighter {
        int mana = 20;

        int damage() {
            if (mana < 10) return 2;
            mana -= 10;
            return 30;
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Warrior w = new Warrior();
        Mage m = new Mage();
        Check.equal("the warrior hits for 10", 90, () -> { w.attack(m); return m.health; });
        Check.equal("two spells hit for 60", 40, () -> { m.attack(w); m.attack(w); return w.health; });
        Check.equal("no mana left, so 2 damage", 38, () -> { m.attack(w); return w.health; });
        Check.equal("a hurt warrior hits for 20", 70, () -> { w.health = 29; w.attack(m); return m.health; });
        Check.equal("health stops at 0", 0, () -> { m.health = 5; w.attack(m); return m.health; });
        Check.done();
    }
}
