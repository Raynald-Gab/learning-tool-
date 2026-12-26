package m11_encapsulation;

import check.Check;

public class Ex2_Student {

    static class Student {
        private static int nextId = 1001;
        private final int id;
        private final int[] grades;

        Student(int[] grades) {
            this.id = nextId++;
            this.grades = grades.clone();
        }

        int getId() {
            return id;
        }

        int[] getGrades() {
            return grades.clone();
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] mine = {90, 85};
        Student a = new Student(mine);
        Student b = new Student(new int[] {70});
        Check.equal("first id", 1001, () -> a.getId());
        Check.equal("second id", 1002, () -> b.getId());
        mine[0] = 0;
        Check.equal("changing the original array has no effect", 90, () -> a.getGrades()[0]);
        a.getGrades()[1] = 0;
        Check.equal("changing the returned array has no effect", 85, () -> a.getGrades()[1]);
        Check.done();
    }
}
