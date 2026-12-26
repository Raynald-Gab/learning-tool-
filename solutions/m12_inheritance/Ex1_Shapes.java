package m12_inheritance;

import check.Check;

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

        @Override
        double area() {
            return Math.PI * r * r;
        }
    }

    static class Rectangle extends Shape {
        private final double w, h;

        Rectangle(double w, double h) {
            this.w = w;
            this.h = h;
        }

        @Override
        double area() {
            return w * h;
        }
    }

    static double totalArea(Shape[] shapes) {
        double total = 0;
        for (Shape s : shapes) total += s.area();
        return total;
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
