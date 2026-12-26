package m13_interfaces;

import check.Check;

/*
 * 13.2  Abstract characters
 *
 * Every Fighter in a game attacks with the same recipe, but the damage differs.
 *
 * - Finish attack(target) in the abstract class: the target loses damage() health, but
 *   health never goes below 0
 * - Warrior deals 10 damage, or 20 when its own health is below 30
 * - Mage deals 30 damage while it has mana. Each call uses 10 mana. With less than 10 mana
 *   it deals 2
 */
public class Ex2_Game {

    static abstract class Fighter {
        int health = 100;

        abstract int damage();

        final void attack(Fighter target) {
            // TODO
        }
    }

    static class Warrior extends Fighter {
        int damage() {
            return 0; // TODO
        }
    }

    static class Mage extends Fighter {
        int mana = 20;

        int damage() {
            return 0; // TODO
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
