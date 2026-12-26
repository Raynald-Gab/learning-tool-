package m15_enums;

import check.Check;

/*
 * 15.1  Planet weights
 *
 * Give each planet a gravity (metres per second squared) and finish the method.
 *
 * - EARTH 9.8, MARS 3.7, JUPITER 24.8
 * - weight(earthWeight) returns what something weighs there: earthWeight * gravity /
 *   EARTH's gravity
 * - heaviest() returns the planet with the highest gravity, by looping over values()
 */
public class Ex1_Planet {

    enum Planet {
        EARTH(0), MARS(0), JUPITER(0); // TODO: the real numbers

        private final double gravity;

        Planet(double gravity) {
            this.gravity = 1; // TODO
        }

        double weight(double earthWeight) {
            return 0; // TODO
        }

        static Planet heaviest() {
            return null; // TODO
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
