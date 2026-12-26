package m15_enums;

import check.Check;

public class Ex1_Planet {

    enum Planet {
        EARTH(9.8), MARS(3.7), JUPITER(24.8);

        private final double gravity;

        Planet(double gravity) {
            this.gravity = gravity;
        }

        double weight(double earthWeight) {
            return earthWeight * gravity / EARTH.gravity;
        }

        static Planet heaviest() {
            Planet best = EARTH;
            for (Planet p : values()) {
                if (p.gravity > best.gravity) best = p;
            }
            return best;
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("98 on Earth is 98", 98.0, () -> Planet.EARTH.weight(98));
        Check.equal("98 on Earth is 37 on Mars", 37.0, () -> Planet.MARS.weight(98));
        Check.equal("heaviest", Planet.JUPITER, () -> Planet.heaviest());
        Check.done();
    }
}
