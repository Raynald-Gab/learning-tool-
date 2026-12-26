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

public class Ex1_MiniTest {

    @Retention(RetentionPolicy.RUNTIME)
    @interface Test {}

    static List<String> run(Class<?> testClass) throws Exception {
        List<String> report = new ArrayList<>();
        Method[] methods = testClass.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));
        for (Method m : methods) {
            if (!m.isAnnotationPresent(Test.class)) continue;
            Object instance = testClass.getDeclaredConstructor().newInstance();
            try {
                m.invoke(instance);
                report.add(m.getName() + ": ok");
            } catch (InvocationTargetException e) {
                report.add(m.getName() + ": failed, " + e.getCause().getMessage());
            }
        }
        return report;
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
