package m11_encapsulation;

import check.Check;

/*
 * 11.2  IDs and safe copies
 *
 * Each new Student gets the next id: 1001, 1002, 1003 and so on. Use a static counter.
 *
 * The class also has two leaks. Fix them so that outside code cannot change a student's
 * grades, neither through the array given to the constructor nor through the array returned
 * by getGrades().
 */
public class Ex2_Student {

    static class Student {
        // TODO: add a static counter
        private final int id;
        private final int[] grades;

        Student(int[] grades) {
            this.id = 0; // TODO: use the counter
            this.grades = grades; // TODO: leak 1
        }

        int getId() {
            return id;
        }

        int[] getGrades() {
            return grades; // TODO: leak 2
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
