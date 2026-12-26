package check;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.concurrent.Callable;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Marks your exercises. You do not need to change this file.
 * It runs each check, prints PASS or FAIL, and saves the score to progress.js
 * so the course site can tick the exercise for you.
 */
public final class Check {
    private static final String GREEN = "\u001B[32m", RED = "\u001B[31m", DIM = "\u001B[90m", OFF = "\u001B[0m";
    private static final long LIMIT_MS = 6000;
    private static int passed = 0, total = 0;

    private Check() {}

    /** A piece of code that returns nothing and may throw. */
    public interface Body {
        void run() throws Exception;
    }

    /** Passes when the code returns the expected value. */
    public static void equal(String label, Object expected, Callable<?> code) {
        Result r = run(code);
        if (r.error != null) fail(label, "expected " + show(expected), "but it threw " + r.error);
        else if (same(expected, r.value)) pass(label);
        else fail(label, "expected " + show(expected), "but got   " + show(r.value));
    }

    /** Passes when the code returns true. */
    public static void isTrue(String label, Callable<Boolean> code) {
        Result r = run(code);
        if (r.error != null) fail(label, "it threw " + r.error);
        else if (Boolean.TRUE.equals(r.value)) pass(label);
        else fail(label, "this is not true yet");
    }

    /** Passes when the code prints exactly the expected text (spaces at the ends of lines are ignored). */
    public static void prints(String label, String expected, Body code) {
        PrintStream real = System.out;
        ByteArrayOutputStream captured = new ByteArrayOutputStream();
        System.setOut(new PrintStream(captured, true, StandardCharsets.UTF_8));
        Result r;
        try {
            r = run(() -> { code.run(); return null; }, real);
        } finally {
            System.setOut(real);
        }
        String actual = tidy(captured.toString(StandardCharsets.UTF_8));
        if (r.error != null) fail(label, "it threw " + r.error);
        else if (actual.equals(tidy(expected))) pass(label);
        else fail(label, "expected to print:", indent(tidy(expected)), "but printed:", indent(actual));
    }

    /** Passes when the code throws the given exception type. */
    public static void throwsA(String label, Class<? extends Throwable> type, Body code) {
        Result r = run(() -> { code.run(); return null; });
        if (type.isInstance(r.error)) pass(label);
        else fail(label, "expected it to throw " + type.getSimpleName(),
                r.error == null ? "but nothing was thrown" : "but it threw " + r.error);
    }

    /** Prints the score and saves it for the course site. Call this last. */
    public static void done() {
        Class<?> caller = StackWalker.getInstance(StackWalker.Option.RETAIN_CLASS_REFERENCE).getCallerClass();
        System.out.println();
        if (passed == total) System.out.println(GREEN + (total == 1 ? "The check" : "All " + total + " checks") + " passed. Exercise complete!" + OFF);
        else System.out.println(passed + " of " + total + " checks passed. Fix the first FAIL, then run again.");
        save(caller.getName());
        System.out.flush();
        System.exit(0); // also stops any thread the exercise left running
    }

    // ---------------------------------------------------------------- internals

    private record Result(Object value, Throwable error) {}

    private static Result run(Callable<?> code) {
        return run(code, System.out);
    }

    private static Result run(Callable<?> code, PrintStream real) {
        Result[] box = new Result[1];
        Thread t = new Thread(() -> {
            try {
                box[0] = new Result(code.call(), null);
            } catch (Throwable e) {
                box[0] = new Result(null, e);
            }
        });
        t.setDaemon(true);
        t.start();
        try {
            t.join(LIMIT_MS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (t.isAlive()) {
            real.println(RED + "STOPPED" + OFF + "  Your code ran for more than " + LIMIT_MS / 1000
                    + " seconds. Look for a loop that never ends.");
            real.flush();
            Runtime.getRuntime().halt(1);
        }
        return box[0];
    }

    private static void pass(String label) {
        total++;
        passed++;
        System.out.println(GREEN + "PASS" + OFF + "  " + label);
    }

    private static void fail(String label, String... details) {
        total++;
        System.out.println(RED + "FAIL" + OFF + "  " + label);
        for (String d : details) System.out.println(DIM + "      " + d.replace("\n", "\n      ") + OFF);
    }

    private static boolean same(Object a, Object b) {
        if (a instanceof Double x && b instanceof Double y) return Math.abs(x - y) < 1e-6 || x.equals(y);
        return Objects.deepEquals(a, b);
    }

    private static String show(Object o) {
        if (o instanceof String s) return "\"" + s.replace("\n", "\\n") + "\"";
        if (o instanceof Character c) return "'" + c + "'";
        if (o != null && o.getClass().isArray()) {
            String s = java.util.Arrays.deepToString(new Object[] {o});
            return s.substring(1, s.length() - 1);
        }
        return String.valueOf(o);
    }

    private static String tidy(String s) {
        return s.replace("\r", "").replaceAll("[ \\t]+\n", "\n").stripTrailing();
    }

    private static String indent(String s) {
        return "  | " + s.replace("\n", "\n  | ");
    }

    private static void save(String name) {
        try {
            Path root = findRoot();
            if (root == null) return;
            Path file = root.resolve("progress.js");
            Map<String, String> all = new TreeMap<>();
            if (Files.exists(file)) {
                Matcher m = Pattern.compile("\"([\\w.]+)\":\\[(\\d+,\\d+)]").matcher(Files.readString(file));
                while (m.find()) all.put(m.group(1), m.group(2));
            }
            all.put(name, passed + "," + total);
            StringBuilder out = new StringBuilder("window.JAVA_PROGRESS={\n");
            all.forEach((k, v) -> out.append("\"").append(k).append("\":[").append(v).append("],\n"));
            Files.writeString(file, out.append("};\n").toString());
        } catch (Exception e) {
            System.out.println(DIM + "(Could not save progress: " + e.getMessage() + ")" + OFF);
        }
    }

    private static Path findRoot() {
        for (Path p = Path.of("").toAbsolutePath(); p != null; p = p.getParent()) {
            if (isRoot(p)) return p;
            if (isRoot(p.resolve("java-course"))) return p.resolve("java-course");
        }
        return null;
    }

    private static boolean isRoot(Path p) {
        return Files.exists(p.resolve("index.html")) && Files.exists(p.resolve("src/check/Check.java"));
    }
}
