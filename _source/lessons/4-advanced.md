PART Advanced Java

@@@ m25_patterns | Sealed types and pattern matching | Let the compiler prove that you handled every case.
## Sealed: a closed family

```java top
sealed interface Shape permits Circle, Square, Rect {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}
record Rect(double w, double h) implements Shape {}

static double area(Shape s) {
    return switch (s) {
        case Circle c -> Math.PI * c.r() * c.r();
        case Square q -> q.side() * q.side();
        case Rect(double w, double h) -> w * h;   // takes the record apart
    };
}

void main() {
    System.out.println(area(new Rect(3, 4)) + " " + area(new Square(5)));
}
```
```out
12.0 25.0
```

`sealed` lists every class allowed to implement the interface. The compiler therefore knows the switch covers everything, and no `default` is needed. Add a `Triangle` to the list and **every** such switch stops compiling until you handle it.

The permitted classes must be `final`, `sealed` or `non-sealed`. Records are always final.

## Patterns in switch

```java
for (Object o : new Object[] {42, -5, "hi", "", List.of(1, 2), 3.5}) {
    String text = switch (o) {
        case Integer i when i < 0 -> "negative";
        case Integer i -> "int " + i;
        case String s when s.isEmpty() -> "empty text";
        case String s -> "text " + s;
        case List<?> l -> "list of " + l.size();
        default -> "something else";
    };
    System.out.println(text);
}
```
```out
int 42
negative
text hi
empty text
list of 2
something else
```

`when` adds a condition, called a **guard**. Order matters: put the specific case first. If a general case hides a later one, the compiler reports an error.

A switch throws `NullPointerException` on null unless you write `case null -> ...`.

## Nested patterns

```java top
record Point(int x, int y) {}
record Line(Point from, Point to) {}

static String kind(Object o) {
    return switch (o) {
        case Line(Point(var x1, var y1), Point(var x2, var y2)) when x1 == x2 -> "vertical at " + x1;
        case Line(Point(var x1, var y1), Point p) when y1 == p.y() -> "horizontal at " + y1;
        case Line l -> "sloped";
        default -> "not a line";
    };
}

void main() {
    System.out.println(kind(new Line(new Point(2, 0), new Point(2, 9))));
    System.out.println(kind(new Line(new Point(0, 4), new Point(8, 4))));
}
```
```out
vertical at 2
horizontal at 4
```

## Polymorphism or a sealed switch?

:::quiz
Lesson 12 said to put `area()` in each class. Here one switch handles all of them. When is each one better?
:::answer
**Overridden methods** make it easy to add a new **type**: write one new class and you are done. A **sealed switch** makes it easy to add a new **operation**: write one new method and touch no class.

Use methods when others may add types. Use sealed types when the set of types is fixed and you keep adding operations, for example the results of a payment, the parts of a formula or the messages in a protocol.
:::

> Sealed types plus records are a clean way to return "success or failure" without exceptions: `sealed interface Result permits Ok, Failed {}`.

=== Ex1_PayResult | Every possible result | 2
A payment ends as `Approved(code)`, `Declined(reason)` or `NeedsPin(attemptsLeft)`. Write `message(result)` with a pattern switch and no `default`:

- Approved: `"Paid, code X1"`
- Declined: `"Declined: no funds"`
- NeedsPin with 0 attempts left: `"Card blocked"`
- NeedsPin otherwise: `"Enter PIN (2 left)"`
--- hint
The guarded case goes first: `case NeedsPin(int left) when left == 0 -> ...` and then `case NeedsPin(int left) -> ...`.
--- code
public class Ex1_PayResult {

    sealed interface Result permits Approved, Declined, NeedsPin {}

    record Approved(String code) implements Result {}

    record Declined(String reason) implements Result {}

    record NeedsPin(int attemptsLeft) implements Result {}

    static String message(Result result) {
        //>> return ""; // TODO: return switch (result) { ... };
        return switch (result) {
            case Approved(String code) -> "Paid, code " + code;
            case Declined(String reason) -> "Declined: " + reason;
            case NeedsPin(int left) when left == 0 -> "Card blocked";
            case NeedsPin(int left) -> "Enter PIN (" + left + " left)";
        };
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("approved", "Paid, code X1", () -> message(new Approved("X1")));
        Check.equal("declined", "Declined: no funds", () -> message(new Declined("no funds")));
        Check.equal("2 attempts left", "Enter PIN (2 left)", () -> message(new NeedsPin(2)));
        Check.equal("0 attempts left", "Card blocked", () -> message(new NeedsPin(0)));
        Check.done();
    }
}

=== Ex2_Expression | A formula as a tree | 3
`2 + 3 * x` can be stored as `new Add(new Num(2), new Mul(new Num(3), new Var("x")))`. Write three operations on such trees.

- `eval(e, vars)` calculates the value. A missing variable throws `IllegalArgumentException`
- `show(e)` gives text with brackets around every operation: `"(2 + (3 * x))"`
- `simplify(e)` removes useless work anywhere in the tree: anything `* 0` becomes 0, and `* 1` or `+ 0` disappears, on either side
--- hint
Each method calls itself on the two sides. In `simplify`, simplify both sides **first**, then look at the new pair. Records have `equals`, so `l.equals(new Num(0))` works.
--- code
import java.util.Map;
public class Ex2_Expression {

    sealed interface Expr permits Num, Var, Add, Mul {}

    record Num(int value) implements Expr {}

    record Var(String name) implements Expr {}

    record Add(Expr left, Expr right) implements Expr {}

    record Mul(Expr left, Expr right) implements Expr {}

    static int eval(Expr e, Map<String, Integer> vars) {
        //>> return 0; // TODO
        return switch (e) {
            case Num(int value) -> value;
            case Var(String name) -> {
                Integer v = vars.get(name);
                if (v == null) throw new IllegalArgumentException("No value for " + name);
                yield v;
            }
            case Add(Expr l, Expr r) -> eval(l, vars) + eval(r, vars);
            case Mul(Expr l, Expr r) -> eval(l, vars) * eval(r, vars);
        };
        //<<
    }

    static String show(Expr e) {
        //>> return ""; // TODO
        return switch (e) {
            case Num(int value) -> String.valueOf(value);
            case Var(String name) -> name;
            case Add(Expr l, Expr r) -> "(" + show(l) + " + " + show(r) + ")";
            case Mul(Expr l, Expr r) -> "(" + show(l) + " * " + show(r) + ")";
        };
        //<<
    }

    static Expr simplify(Expr e) {
        //>> return e; // TODO
        Num zero = new Num(0), one = new Num(1);
        return switch (e) {
            case Num n -> n;
            case Var v -> v;
            case Add(Expr left, Expr right) -> {
                Expr l = simplify(left), r = simplify(right);
                if (l.equals(zero)) yield r;
                if (r.equals(zero)) yield l;
                yield new Add(l, r);
            }
            case Mul(Expr left, Expr right) -> {
                Expr l = simplify(left), r = simplify(right);
                if (l.equals(zero) || r.equals(zero)) yield zero;
                if (l.equals(one)) yield r;
                if (r.equals(one)) yield l;
                yield new Mul(l, r);
            }
        };
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Var x = new Var("x");
        Expr e = new Add(new Num(2), new Mul(new Num(3), x));
        Check.equal("eval with x = 5", 17, () -> eval(e, Map.of("x", 5)));
        Check.throwsA("x has no value", IllegalArgumentException.class, () -> eval(e, Map.of()));
        Check.equal("show", "(2 + (3 * x))", () -> show(e));
        Check.equal("x * 1 + 0", x, () -> simplify(new Add(new Mul(x, new Num(1)), new Num(0))));
        Check.equal("a zero deep inside", new Num(7), () ->
                simplify(new Add(new Num(7), new Mul(x, new Mul(x, new Num(0))))));
        Check.done();
    }
}

@@@ m26_threads | Threads | Do two things at once, and see why shared data goes wrong.
## Starting a thread

```java
Thread t = new Thread(() -> System.out.println("from the other thread"));
t.start();      // runs at the same time as the code below
t.join();       // wait until it has finished
System.out.println("done");
```
```out
from the other thread
done
```

A **thread** is a separate path of execution. Your program begins with one, called `main`. Threads share the same objects, but each has its own call stack and local variables.

Call `start()`, not `run()`. `run()` is an ordinary method call and executes in the current thread.

Without `join`, the order of the two lines is not guaranteed. The operating system decides who runs when, and it can differ every time.

## Race conditions

```java x
class Counter { int n = 0; void add() { n++; } }
Counter c = new Counter();
Runnable work = () -> { for (int i = 0; i < 100_000; i++) c.add(); };
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start();
a.join(); b.join();
System.out.println(c.n);   // usually less than 200000, different every time
```

`n++` looks like one step but is three: read n, add 1, write n. If both threads read 41 before either writes, both write 42, and one addition is lost. This is a **race condition**. It is a nasty kind of bug, because it may pass a hundred tests and fail in front of a customer.

## Fix 1: synchronized

Every object has a lock. Only one thread at a time can be inside a `synchronized` method of the same object. The others wait.

```java
class Counter {
    private int n = 0;
    synchronized void add() { n++; }
    synchronized int get() { return n; }   // reading needs the lock too
}
Counter c = new Counter();
Runnable work = () -> { for (int i = 0; i < 100_000; i++) c.add(); };
Thread a = new Thread(work), b = new Thread(work);
a.start(); b.start();
a.join(); b.join();
System.out.println(c.get());
```
```out
200000
```

## Fix 2: atomic classes and concurrent collections

For a single number, `AtomicInteger` is simpler and faster: `count.incrementAndGet()`. For maps, use `ConcurrentHashMap`. Its `merge` and `computeIfAbsent` each happen as one step.

:::quiz
`ConcurrentHashMap` is thread-safe. Is this code?
```java x
if (!map.containsKey(key)) {
    map.put(key, 1);
} else {
    map.put(key, map.get(key) + 1);
}
```
:::answer
No. Each call is safe on its own, but another thread can act **between** them. This is called check-then-act. Do it in one call: `map.merge(key, 1, Integer::sum)`.
:::

## Visibility and volatile

A thread may keep its own copy of a variable for speed, so another thread's change might never be seen. Marking a field `volatile` makes changes visible. It does **not** make `n++` safe. Use it for simple flags such as `volatile boolean running = true;`. `synchronized` and the atomic classes also give visibility.

## Deadlock

Thread 1 holds lock A and waits for B. Thread 2 holds B and waits for A. Both wait forever. The usual cure is to **always take locks in the same order**, for example by account number.

> The easiest way to be thread-safe is to share nothing that changes. Records, `List.of` and other immutable objects can be used by any number of threads without locks.

=== Ex1_SafeBank | A bank with many tellers | 2
Many threads use the same `Bank`. In the starter, money disappears. Fix it so that:

- `deposit` never loses an update
- `transfer` moves money only if there is enough, and returns whether it did. Nobody should ever see the money in neither account or in both
- `total()` is always correct, even in the middle of transfers
--- hint
The simplest correct answer is one lock for the whole bank: make all the methods `synchronized`, including the ones that only read.
--- code
import java.util.ArrayList;
import java.util.List;
public class Ex1_SafeBank {

    static class Bank {
        private final long[] accounts = new long[10];

        //>> void deposit(int account, long amount) { // TODO: not thread-safe
        synchronized void deposit(int account, long amount) {
        //<<
            accounts[account] += amount;
        }

        //>> boolean transfer(int from, int to, long amount) {
        //>>     return false; // TODO
        //>> }
        synchronized boolean transfer(int from, int to, long amount) {
            if (accounts[from] < amount) return false;
            accounts[from] -= amount;
            accounts[to] += amount;
            return true;
        }
        //<<

        //>> long total() { // TODO: not thread-safe
        synchronized long total() {
        //<<
            long sum = 0;
            for (long a : accounts) sum += a;
            return sum;
        }

        //>> long balance(int account) { // TODO: not thread-safe
        synchronized long balance(int account) {
        //<<
            return accounts[account];
        }
    }

    // ---------------- checks (no need to change) ----------------
    static void inThreads(int count, Runnable work) throws InterruptedException {
        List<Thread> all = new ArrayList<>();
        for (int i = 0; i < count; i++) all.add(new Thread(work));
        for (Thread t : all) t.start();
        for (Thread t : all) t.join();
    }

    public static void main(String[] args) {
        Bank small = new Bank();
        Check.equal("transfer works", true, () -> { small.deposit(0, 100); return small.transfer(0, 1, 60); });
        Check.equal("both balances are right", "40 60", () -> small.balance(0) + " " + small.balance(1));
        Check.equal("not enough money", false, () -> small.transfer(0, 1, 41));

        Bank bank = new Bank();
        Check.equal("8 threads make 800,000 deposits", 800_000L, () -> {
            inThreads(8, () -> { for (int i = 0; i < 100_000; i++) bank.deposit(i % 10, 1); });
            return bank.total();
        });
        Check.equal("the total is right during transfers", 0L, () -> {
            long[] wrong = new long[1];
            Thread mover = new Thread(() -> { for (int i = 0; i < 200_000; i++) bank.transfer(i % 10, (i + 3) % 10, 5); });
            mover.start();
            while (mover.isAlive()) if (bank.total() != 800_000L) wrong[0]++;
            return wrong[0];
        });
        Check.done();
    }
}

=== Ex2_ParallelSum | Split the work | 2
`parallelSum(nums, threads)` adds up a big array using several threads. Give each thread its own part of the array and its own result slot, then add the slots together at the end. Because nothing is shared, you need no locks.
--- hint
Thread t handles indexes from `(long) nums.length * t / threads` up to `(long) nums.length * (t + 1) / threads`. That covers every index exactly once, even when the length does not divide evenly. Start all the threads in one loop, then join them in a second loop.
--- code
import java.util.HashSet;
import java.util.Set;
import java.util.stream.IntStream;
public class Ex2_ParallelSum {

    static long parallelSum(int[] nums, int threads) throws InterruptedException {
        //>> return 0; // TODO
        long[] results = new long[threads];
        Thread[] workers = new Thread[threads];
        for (int t = 0; t < threads; t++) {
            int id = t;
            int from = (int) ((long) nums.length * t / threads);
            int to = (int) ((long) nums.length * (t + 1) / threads);
            workers[t] = new Thread(() -> {
                long sum = 0;
                for (int i = from; i < to; i++) sum += nums[i];
                results[id] = sum;
            });
            workers[t].start();
        }
        long total = 0;
        for (int t = 0; t < threads; t++) {
            workers[t].join();
            total += results[t];
        }
        return total;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] big = IntStream.rangeClosed(1, 5_000_000).toArray();
        Check.equal("4 threads", 12_500_002_500_000L, () -> parallelSum(big, 4));
        Check.equal("7 threads", 12_500_002_500_000L, () -> parallelSum(big, 7));
        Check.equal("more threads than numbers", 6L, () -> parallelSum(new int[] {1, 2, 3}, 8));
        Check.equal("empty array", 0L, () -> parallelSum(new int[0], 4));
        Check.done();
    }
}

@@@ m27_executors | Executors and virtual threads | Hand out tasks instead of managing threads yourself.
## Executors

Creating a thread per task by hand does not scale well, and getting a result back is awkward. An `ExecutorService` takes tasks and runs them on its threads. A `Future` is a ticket for a result that will come later.

```java
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> f = pool.submit(() -> 6 * 7);
    System.out.println(f.get());          // waits for the answer
    List<Callable<String>> jobs = List.of(() -> "a", () -> "b", () -> "c");
    for (Future<String> r : pool.invokeAll(jobs)) System.out.print(r.get() + " ");
    System.out.println();
}                                         // close() waits for all tasks
```
```out
42
a b c
```

If the task throws, `get()` throws `ExecutionException` with the real problem as its cause. If you never call `get()`, the error is lost silently.

For calculations, use about as many threads as the computer has cores: `Runtime.getRuntime().availableProcessors()`.

## Virtual threads

Most server work is **waiting**: for a database, a file or another service. A normal thread is expensive to keep around while it waits. **Virtual threads**, added in Java 21, are so light that you can have a million of them.

```java
long start = System.nanoTime();
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1_000; i++) {
        pool.submit(() -> { Thread.sleep(200); return null; });
    }
}
long ms = (System.nanoTime() - start) / 1_000_000;
System.out.println(ms < 5_000 ? "1,000 waits of 0.2 s, together" : "slow");
```
```out
1,000 waits of 0.2 s, together
```

One after another, that would take 200 seconds. Virtual threads help with waiting. They do not make calculations faster, because the number of cores stays the same.

## CompletableFuture

This class chains steps that run when the previous result is ready:

```java
CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> 100);
CompletableFuture<Integer> tax = CompletableFuture.supplyAsync(() -> 12);
String text = price.thenCombine(tax, Integer::sum)
        .thenApply(t -> "Total " + t)
        .exceptionally(e -> "Failed")
        .join();
System.out.println(text);
```
```out
Total 112
```

| Method | Use it to |
|---|---|
| `thenApply(f)` | Change the result, like `map` |
| `thenCompose(f)` | Start another async step, like `flatMap` |
| `thenCombine(other, f)` | Join two results |
| `exceptionally(f)` | Recover from an error |
| `orTimeout(2, SECONDS)` | Give up after a while |

:::quiz
Each `load` takes 1 second. How long does each version take?
```java x
int a = CompletableFuture.supplyAsync(() -> load(1)).join()
      + CompletableFuture.supplyAsync(() -> load(2)).join();

var x = CompletableFuture.supplyAsync(() -> load(1));
var y = CompletableFuture.supplyAsync(() -> load(2));
int b = x.join() + y.join();
```
:::answer
The first takes about 2 seconds, because it waits for the first result before it even starts the second. The other takes about 1 second. Start **everything** first, then wait.
:::

> To stop a task, call `future.cancel(true)`, which **interrupts** it. If you catch `InterruptedException` and cannot throw it on, call `Thread.currentThread().interrupt();` so the request to stop is not lost.

=== Ex1_FetchAll | Fetch everything at once | 2
`fetch(id)` takes 100 ms to answer. `fetchAll(ids)` must return the results **in the same order as the ids**, and 50 ids have to take far less than the 5 seconds that one-by-one would.

If any fetch fails, let the exception out.
--- hint
Use `Executors.newVirtualThreadPerTaskExecutor()` in a try-with-resources. First submit everything and keep the futures in a list. Only then loop over the list and call `get()`.
--- code
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;
public class Ex1_FetchAll {

    static String fetch(int id) throws InterruptedException {
        Thread.sleep(100); // pretend this is a slow website
        if (id < 0) throw new IllegalArgumentException("bad id " + id);
        return "user" + id;
    }

    static List<String> fetchAll(List<Integer> ids) throws Exception {
        //>> List<String> results = new ArrayList<>();
        //>> for (int id : ids) results.add(fetch(id)); // TODO: correct, but far too slow
        //>> return results;
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<String>> futures = new ArrayList<>();
            for (int id : ids) futures.add(pool.submit(() -> fetch(id)));
            List<String> results = new ArrayList<>();
            for (Future<String> f : futures) results.add(f.get());
            return results;
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("order is kept", List.of("user3", "user1", "user2"), () -> fetchAll(List.of(3, 1, 2)));
        Check.isTrue("50 fetches in under 2 seconds", () -> {
            long start = System.nanoTime();
            List<String> all = fetchAll(IntStream.range(0, 50).boxed().toList());
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println("      took " + ms + " ms");
            return all.size() == 50 && ms < 2000;
        });
        Check.throwsA("a failure is not hidden", Exception.class, () -> fetchAll(List.of(1, -1)));
        Check.done();
    }
}

=== Ex2_Checkout | Combine async results | 3
`quote(service)` loads a price and a discount **at the same time**, then returns `"Pay 90"` (price minus discount).

- If the discount fails, use a discount of 0
- If the price fails, return `"Try again later"`

Each call takes about 300 ms, so the whole thing must stay under 550 ms.
--- hint
Put `.exceptionally(e -> 0)` on the discount future alone, and another `.exceptionally(...)` at the end of the whole chain. Where you attach it decides which failures it covers.
--- code
import java.util.concurrent.CompletableFuture;
public class Ex2_Checkout {

    interface Service {
        int price();

        int discount();
    }

    static String quote(Service service) {
        //>> return "Pay " + (service.price() - service.discount()); // TODO: one after the other, and errors escape
        CompletableFuture<Integer> price = CompletableFuture.supplyAsync(service::price);
        CompletableFuture<Integer> discount = CompletableFuture.supplyAsync(service::discount)
                .exceptionally(e -> 0);
        return price.thenCombine(discount, (p, d) -> "Pay " + (p - d))
                .exceptionally(e -> "Try again later")
                .join();
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static Service service(Integer price, Integer discount) {
        return new Service() {
            public int price() { return slow(price); }
            public int discount() { return slow(discount); }
        };
    }

    static int slow(Integer value) {
        try {
            Thread.sleep(300);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (value == null) throw new IllegalStateException("service is down");
        return value;
    }

    public static void main(String[] args) {
        Check.equal("both work", "Pay 90", () -> quote(service(100, 10)));
        Check.equal("no discount service", "Pay 100", () -> quote(service(100, null)));
        Check.equal("no price service", "Try again later", () -> quote(service(null, 10)));
        Check.isTrue("both load at the same time", () -> {
            long start = System.nanoTime();
            quote(service(100, 10));
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println("      took " + ms + " ms");
            return ms < 550;
        });
        Check.done();
    }
}

@@@ m28_jvm | Inside the JVM | Memory, garbage collection, and why some code is slow.
## Stack and heap

| | Stack | Heap |
|---|---|---|
| Holds | Method calls, local variables, references | All objects and arrays |
| Belongs to | One thread each | Shared by all threads |
| Cleaned up | When the method returns | By the garbage collector |
| When full | `StackOverflowError` | `OutOfMemoryError` |

In `Dog d = new Dog();` inside a method, the variable `d` is on the stack and the dog itself is on the heap.

## Garbage collection

You never free memory yourself. The **garbage collector** starts from the "roots" (local variables of running methods, static fields) and follows every reference. Whatever it cannot reach is garbage, and its memory is reused.

Most objects die young. So the heap is split: new objects go to a small **young** area that is cleaned often and quickly, and survivors move to the **old** area. This is why creating many short-lived objects is cheap in Java.

## Memory leaks are still possible

If something can be reached, it is kept, even if you will never use it again. Typical causes:

- A `static` map used as a cache that only grows
- Listeners that are added but never removed
- An inner class instance keeping its big outer object alive

:::quiz
After this runs, how many of the two arrays can be garbage collected?
```java x
static List<int[]> cache = new ArrayList<>();

static void work() {
    int[] a = new int[1_000_000];
    int[] b = new int[1_000_000];
    cache.add(a);
}
```
:::answer
One: `b`. Its only reference was the local variable, which disappeared when the method ended. `a` can still be reached through the static `cache`, so it stays in memory.
:::

## Strings and small integers are shared

```java
String a = "hi", b = "hi", c = new String("hi");
System.out.println((a == b) + " " + (a == c) + " " + (a == c.intern()));
Integer x = 127, y = 127, p = 1000, q = 1000;
System.out.println((x == y) + " " + x.equals(y) + " " + p.equals(q));
```
```out
true false true
true true true
```

Java keeps one copy of each string literal in the **string pool**. It also keeps ready-made `Integer` objects from -128 to 127. So `==` on Integers works for small numbers in your tests and then usually fails with larger ones. Always use `equals`.

## Boxing costs

An `int` takes 4 bytes. An `Integer` is a whole object, typically 16 bytes plus a reference to it. `Long sum = 0L; for (...) sum += i;` creates a new object nearly every round. Use `long`.

## The JIT compiler

The JVM starts by interpreting bytecode. It counts how often each method runs, and compiles the busy ones into fast machine code while the program runs. This is **just-in-time** compilation, and it is why Java programs speed up after a short warm-up. It is also why timing one run of a small method tells you little. Use a tool called JMH for serious measurements.

## Useful options and tools

- `java -Xmx512m App` limits the heap to 512 MB
- `jcmd` lists running Java programs and can print their threads
- `javap -c Hello` shows the bytecode of a class
- VisualVM and Java Flight Recorder show where time and memory go

> Write clear code first. If it is too slow, **measure** to find the slow part, and change only that. The slow part is rarely where you expect.

=== Ex1_LruCache | A cache that does not leak | 2
Build `LruCache<K, V>` with a maximum size. When it is full and a new key arrives, it drops the entry that was **used least recently**. Both `get` and `put` count as using.

- `get(key)` returns the value or null
- `put(key, value)` adds or replaces
- `size()`
--- hint
A `LinkedHashMap` remembers insertion order. To mark a key as recently used, remove it and put it back, which moves it to the end. The oldest key is then `map.keySet().iterator().next()`.
--- code
import java.util.LinkedHashMap;
import java.util.Map;
public class Ex1_LruCache {

    static class LruCache<K, V> {
        private final int max;
        private final Map<K, V> map = new LinkedHashMap<>();

        LruCache(int max) {
            this.max = max;
        }

        V get(K key) {
            //>> return map.get(key); // TODO: this does not count as "used"
            if (!map.containsKey(key)) return null;
            V value = map.remove(key);
            map.put(key, value);
            return value;
            //<<
        }

        void put(K key, V value) {
            //>> map.put(key, value); // TODO: this grows forever
            map.remove(key);
            if (map.size() == max) map.remove(map.keySet().iterator().next());
            map.put(key, value);
            //<<
        }

        int size() {
            return map.size();
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        LruCache<String, Integer> c = new LruCache<>(2);
        Check.equal("two entries", 2, () -> { c.put("a", 1); c.put("b", 2); return c.size(); });
        Check.equal("a third pushes one out", 2, () -> { c.get("a"); c.put("c", 3); return c.size(); });
        Check.equal("b was used least recently", null, () -> c.get("b"));
        Check.equal("a survived because we read it", 1, () -> c.get("a"));
        Check.equal("replacing does not push anything out", 3, () -> { c.put("a", 10); return c.get("c"); });
        Check.equal("the new value is there", 10, () -> c.get("a"));
        Check.equal("a million puts, still 2", 2, () -> {
            for (int i = 0; i < 1_000_000; i++) c.put("k" + i, i);
            return c.size();
        });
        Check.done();
    }
}

@@@ m29_reflection | Annotations and reflection | See how frameworks find and call your code.
## Annotations are labels

You have already used `@Override` and `@SuppressWarnings`. An annotation does nothing by itself. Some tool has to read it: the compiler, a framework or your own code.

```java top
@Retention(RetentionPolicy.RUNTIME)   // keep it so running code can see it
@Target(ElementType.METHOD)           // only allowed on methods
@interface Command {
    String value();
    String help() default "no help";
}

static class Bot {
    @Command(value = "hi", help = "says hello")
    public String greet() { return "Hello!"; }

    @Command("time")
    public String time() { return "It is noon"; }

    public String secret() { return "not a command"; }
}

void main() throws Exception {
    Bot bot = new Bot();
    List<String> lines = new ArrayList<>();
    for (Method m : Bot.class.getDeclaredMethods()) {
        Command c = m.getAnnotation(Command.class);
        if (c != null) lines.add(c.value() + " (" + c.help() + "): " + m.invoke(bot));
    }
    Collections.sort(lines);          // the order of methods is not guaranteed
    lines.forEach(System.out::println);
}
```
```out
hi (says hello): Hello!
time (no help): It is noon
```

The imports come from `java.lang.annotation` and `java.lang.reflect`. If you forget `RetentionPolicy.RUNTIME`, the label is gone by the time the program runs. This is a very common mistake.

## Reflection

**Reflection** lets a program inspect and use classes it did not know when it was compiled.

```java
Class<?> type = Class.forName("java.util.ArrayList");
Object list = type.getDeclaredConstructor().newInstance();
type.getMethod("add", Object.class).invoke(list, "made by reflection");
System.out.println(list + " " + type.getSimpleName());

record Point(int x, int y) {}
for (var part : Point.class.getRecordComponents()) {
    System.out.print(part.getName() + "=" + part.getAccessor().invoke(new Point(3, 4)) + " ");
}
System.out.println();
```
```out
[made by reflection] ArrayList
x=3 y=4
```

This is how the big tools work:

- **JUnit** finds methods labelled `@Test` and calls them
- **Spring** finds classes labelled `@Service`, creates them and hands them to each other
- **Jackson** reads the fields of your object and writes them as JSON

## The price

Reflection gives up the compiler's checks, so typos become runtime errors. It is slower than a direct call and can break encapsulation. Use it to build tools and frameworks, not for everyday code.

:::quiz
You call a method with `m.invoke(obj)`, and the method itself throws `IllegalStateException`. What do you have to catch?
:::answer
`InvocationTargetException`. Reflection wraps whatever the method threw, and you get the original with `e.getCause()`. This lets you tell a problem in the call itself apart from a problem inside the method.
:::

=== Ex1_MiniTest | Build a tiny JUnit | 3
Write `run(testClass)`, which works like a test framework:

- Find all methods labelled `@Test`, and handle them in alphabetical order
- For each one, create a **new** object with the no-argument constructor, then call the method
- Return one line per test: `"adds: ok"`, or `"divides: failed, / by zero"` using the message of the original exception

You also need to repair the annotation. It is missing something.
--- hint
Without `@Retention(RetentionPolicy.RUNTIME)`, `isAnnotationPresent` always answers false. Catch `InvocationTargetException` and use `e.getCause().getMessage()`.
--- code
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
public class Ex1_MiniTest {

    //>> // TODO: what is missing here?
    @Retention(RetentionPolicy.RUNTIME)
    //<<
    @interface Test {}

    static List<String> run(Class<?> testClass) throws Exception {
        //>> return new ArrayList<>(); // TODO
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
        //<<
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

=== Ex2_ToJson | Objects to JSON | 3
Write `toJson(record)` for any record, using reflection:

- Strings get quotes, numbers and booleans do not, and null becomes `null`
- Records inside records work too

`new Person("Ana", 19, new City("Cebu"))` gives `{"name":"Ana","age":19,"city":{"name":"Cebu"}}`.
--- hint
Write a helper `value(Object o)` that decides by type, and calls `toJson` when `o instanceof Record`. Join the parts with `String.join(",", parts)`. The classes here are nested and not public, so call `accessor.setAccessible(true)` before `invoke`.
--- code
import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.util.ArrayList;
import java.util.List;
public class Ex2_ToJson {

    static String toJson(Record r) throws ReflectiveOperationException {
        //>> return "{}"; // TODO: loop over r.getClass().getRecordComponents()
        List<String> parts = new ArrayList<>();
        for (RecordComponent c : r.getClass().getRecordComponents()) {
            Method accessor = c.getAccessor();
            accessor.setAccessible(true);
            parts.add("\"" + c.getName() + "\":" + value(accessor.invoke(r)));
        }
        return "{" + String.join(",", parts) + "}";
        //<<
    }
    //>>

    static String value(Object o) throws ReflectiveOperationException {
        if (o instanceof Record r) return toJson(r);
        if (o instanceof String s) return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
        return String.valueOf(o);
    }
    //<<

    // ---------------- checks (no need to change) ----------------
    record City(String name) {}

    record Person(String name, int age, City city) {}

    record Flags(boolean on, String note) {}

    public static void main(String[] args) {
        Check.equal("simple", "{\"name\":\"Cebu\"}", () -> toJson(new City("Cebu")));
        Check.equal("nested", "{\"name\":\"Ana\",\"age\":19,\"city\":{\"name\":\"Cebu\"}}",
                () -> toJson(new Person("Ana", 19, new City("Cebu"))));
        Check.equal("boolean and null", "{\"on\":true,\"note\":null}", () -> toJson(new Flags(true, null)));
        Check.done();
    }
}
