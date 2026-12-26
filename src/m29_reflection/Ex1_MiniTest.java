package m29_reflection;

import check.Check;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/*
 * 29.1  Build a tiny JUnit
 *
 * Write run(testClass), which works like a test framework:
 *
 * - Find all methods labelled @Test, and handle them in alphabetical order
 * - For each one, create a new object with the no-argument constructor, then call the
 *   method
 * - Return one line per test: "adds: ok", or "divides: failed, / by zero" using the message
 *   of the original exception
 *
 * You also need to repair the annotation. It is missing something.
 */
public class Ex1_MiniTest {

    // TODO: what is missing here?
    @interface Test {}

    static List<String> run(Class<?> testClass) throws Exception {
        return new ArrayList<>(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    static class SampleTests {
        private int count = 0;

        @Test void adds() { count++; if (count != 1) throw new IllegalStateException("shared object"); }
        @Test void counts() { count++; if (count != 1) throw new IllegalStateException("shared object"); }
        @Test void divides() { System.out.println(1 / count); }
        void helper() { throw new IllegalStateException("not a test"); }
    }

    public static void main(String[] args) {
        Check.equal("the report", List.of("adds: ok", "counts: ok", "divides: failed, / by zero"),
                () -> run(SampleTests.class));
        Check.equal("a class without tests", List.of(), () -> run(String.class));
        Check.done();
    }
}
