package m12_inheritance;

import check.Check;

/*
 * 12.1  Shapes
 *
 * Finish Circle and Rectangle so each overrides area(). Then write totalArea(shapes), which
 * adds up any mix of shapes without checking their types.
 */
public class Ex1_Shapes {

    static class Shape {
        double area() {
            return 0;
        }
    }

    static class Circle extends Shape {
        private final double r;

        Circle(double r) {
            this.r = r;
        }
        // TODO: override area()
    }

    static class Rectangle extends Shape {
        private final double w, h;

        Rectangle(double w, double h) {
            this.w = w;
            this.h = h;
        }
        // TODO: override area()
    }

    static double totalArea(Shape[] shapes) {
        return -1; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("circle with radius 2", Math.PI * 4, () -> new Circle(2).area());
        Check.equal("3 by 4 rectangle", 12.0, () -> new Rectangle(3, 4).area());
        Check.equal("total", Math.PI + 10, () -> totalArea(new Shape[] {new Circle(1), new Rectangle(2, 5)}));
        Check.equal("no shapes", 0.0, () -> totalArea(new Shape[0]));
        Check.done();
    }
}
