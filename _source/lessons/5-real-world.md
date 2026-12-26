PART Building real software

@@@ m30_testing | Testing and debugging | Find bugs quickly, and stop them from coming back.
## Use the debugger

Printing values works, but the debugger shows you everything at once. In VS Code:

1. Click to the left of a line number. A red dot appears. This is a **breakpoint**
2. Click **Debug** above `main`. The program stops at that line, **before** running it
3. Look at the Variables panel on the left, or hover over a variable in the code
4. **F10** runs one line. **F11** goes into the method being called. **Shift+F11** goes back out. **F5** continues

Right-click a breakpoint and choose Edit Breakpoint to add a condition such as `i == 500`. That is a big help inside long loops.

Try it now: open exercise 8.2, put a breakpoint inside `gcd`, and watch the Call Stack panel grow with each recursive call.

## A method for hard bugs

1. **Reproduce** it with the smallest input you can find
2. **Read** the whole error message and find your own line in the stack trace
3. **Guess** one cause, and think of a check that would prove you wrong
4. Change **one** thing at a time
5. When it is fixed, write a test so that the bug cannot return unseen

## Unit tests

A **unit test** is code that calls your code and checks the answer. The `Check` lines in these exercises are simple unit tests. Real projects use **JUnit**:

```java x
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class PriceTest {
    @Test
    void discountOver1000() {
        Price price = new Price(1200);           // arrange
        int total = price.withDiscount();        // act
        assertEquals(1080, total);               // assert
    }

    @Test
    void rejectsNegativePrice() {
        assertThrows(IllegalArgumentException.class, () -> new Price(-1));
    }
}
```

The name says what should happen, and each test checks one idea. Tests must not depend on each other or on their order.

## What to test

Bugs live at the edges. For each method, try:

- Nothing: an empty list, an empty string, 0, null
- One item, and two items
- The boundary itself, one below it and one above it
- Duplicates, negative numbers and very large numbers

:::quiz
A shop says: "10% off for orders **over** 1000." Which three amounts give the most useful tests?
:::answer
999, 1000 and 1001. If someone wrote `>=` when the rule means `>`, only the test with exactly 1000 catches it. A test with 5000 passes either way and tells you nothing about the boundary.
:::

## Code that is easy to test

Methods that take values in and return a value are easy to test. Hidden inputs, such as the clock, random numbers or a database, are hard. Pass them in through an interface, as `Greeter` did in lesson 13. In a test you can then pass a **fake**.

> Program output is for users. For messages to developers, use a logger with levels (info, warning, error). Java has `java.util.logging`, and many projects use SLF4J with Logback.

=== Ex1_FindBugs | Four bugs | 2
Each method below has one bug. The comment above it says what it should do. Run the checks, use the **debugger** to see what goes wrong, and fix each one with the smallest possible change.
--- hint
Look at the boundaries: the start value, `<` or `<=`, the type of a division, and what is being compared. Put a breakpoint in the method, then compare what you expect with what the Variables panel shows.
--- code
public class Ex1_FindBugs {

    /** Returns the largest number. The array has at least one item. */
    static int largest(int[] nums) {
        //>> int best = 0;
        int best = nums[0]; // starting at 0 is wrong when all numbers are negative
        //<<
        for (int n : nums) {
            if (n > best) best = n;
        }
        return best;
    }

    /** Returns the percentage of correct answers, for example 2 of 3 is 66.67. */
    static double percent(int correct, int total) {
        //>> return correct / total * 100;
        return 100.0 * correct / total; // integer division gave 0
        //<<
    }

    /** Returns the last word of a sentence. A sentence can be a single word. */
    static String lastWord(String sentence) {
        String[] words = sentence.split(" ");
        //>> return words[words.length];
        return words[words.length - 1]; // the last index is length - 1
        //<<
    }

    /** Returns 10% off for totals over 1000 (exactly 1000 gets no discount). */
    static double discounted(double total) {
        //>> if (total >= 1000) {
        if (total > 1000) {
        //<<
            return total * 0.9;
        }
        return total;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("largest of {3, 9, 4}", 9, () -> largest(new int[] {3, 9, 4}));
        Check.equal("largest of {-5, -2}", -2, () -> largest(new int[] {-5, -2}));
        Check.equal("2 of 4 correct", 50.0, () -> percent(2, 4));
        Check.equal("last word", "you", () -> lastWord("how are you"));
        Check.equal("a single word", "hi", () -> lastWord("hi"));
        Check.equal("1200 gets a discount", 1080.0, () -> discounted(1200));
        Check.equal("exactly 1000 does not", 1000.0, () -> discounted(1000));
        Check.done();
    }
}

=== Ex2_WriteTests | Now you write the tests | 3
Someone has written several versions of `passwordOk`. Only one is right. The rule: **at least 8 characters, with at least one digit and at least one capital letter.**

Fill in `testCases()` with passwords and the correct answer for each. Your test cases must accept the correct version and catch **every** wrong one.
--- hint
You need passwords that break only **one** rule at a time, such as 8 or more characters with a capital but no digit. For the length rule, test at the boundary: exactly 7 and exactly 8 characters. Also think about a digit at the very start and at the very end.
--- code
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Predicate;
public class Ex2_WriteTests {

    static Map<String, Boolean> testCases() {
        Map<String, Boolean> cases = new LinkedHashMap<>();
        cases.put("Password1", true);
        //>> // TODO: add more cases, each with the CORRECT answer
        cases.put("Passwo1x", true);   // exactly 8
        cases.put("Passw1x", false);   // exactly 7
        cases.put("Passwords", false); // no digit
        cases.put("password1", false); // no capital
        cases.put("1Passwords", true); // digit at the start
        cases.put("passworD1", true);  // capital not at the start
        //<<
        return cases;
    }

    // ---------------- checks (no need to change) ----------------
    static boolean digit(String p) { return p.chars().anyMatch(Character::isDigit); }

    static boolean capital(String p) { return p.chars().anyMatch(Character::isUpperCase); }

    static boolean correct(String p) { return p.length() >= 8 && digit(p) && capital(p); }

    static boolean allPass(Predicate<String> version) {
        return testCases().entrySet().stream().allMatch(e -> version.test(e.getKey()) == e.getValue());
    }

    public static void main(String[] args) {
        Check.isTrue("your answers match the rule", () -> allPass(Ex2_WriteTests::correct));
        Check.isTrue("you catch bug A", () -> !allPass(p -> p.length() > 8 && digit(p) && capital(p)));
        Check.isTrue("you catch bug B", () -> !allPass(p -> p.length() >= 7 && digit(p) && capital(p)));
        Check.isTrue("you catch bug C", () -> !allPass(p -> p.length() >= 8 && capital(p)));
        Check.isTrue("you catch bug D", () -> !allPass(p -> p.length() >= 8 && digit(p)));
        Check.isTrue("you catch bug E", () -> !allPass(p -> correct(p) && !Character.isDigit(p.charAt(0))));
        Check.isTrue("you catch bug F", () -> !allPass(p -> correct(p) && Character.isUpperCase(p.charAt(0))));
        Check.done();
    }
}

@@@ m31_structures | Data structures from scratch | Build a linked list, a search tree and a graph search yourself.
## Why build what Java already has?

You will use `ArrayList` and `HashMap` at work. Building the simpler ones teaches you to think in references, prepares you for interviews and shows you why the library versions behave as they do.

## Linked list

Each **node** holds a value and a reference to the next node. The last one points to null.

```java
class Node {
    int value;
    Node next;
    Node(int value, Node next) { this.value = value; this.next = next; }
}
Node head = new Node(1, new Node(2, new Node(3, null)));
head = new Node(0, head);                      // add at the front: one step
head.next.next = head.next.next.next;          // unlink the third node
for (Node n = head; n != null; n = n.next) System.out.print(n.value + " ");
System.out.println();
```
```out
0 1 3
```

That for loop is the standard way to walk a list. Draw boxes and arrows on paper before you change any links. The **order** in which you change them matters, because once you overwrite a reference you lose what it pointed to.

## Binary search tree

Each node has up to two children. Everything smaller goes left and everything bigger goes right.

```java top
static class Tree {
    int value;
    Tree left, right;
    Tree(int value) { this.value = value; }
}

static Tree insert(Tree t, int v) {
    if (t == null) return new Tree(v);
    if (v < t.value) t.left = insert(t.left, v);
    else if (v > t.value) t.right = insert(t.right, v);
    return t;
}

static void print(Tree t) {       // left, self, right: sorted order
    if (t == null) return;
    print(t.left);
    System.out.print(t.value + " ");
    print(t.right);
}

void main() {
    Tree root = null;
    for (int v : new int[] {50, 30, 70, 20, 40}) root = insert(root, v);
    print(root);
    System.out.println();
}
```
```out
20 30 40 50 70
```

Tree code is naturally recursive: handle null, handle this node, and let recursion do the two sides.

:::quiz
Searching a balanced tree of a million values takes about 20 steps. What happens if you insert 1, 2, 3, 4, 5 and so on, in order?
:::answer
Every value goes to the right of the one before, so the tree becomes a linked list and a search takes up to a million steps. `TreeMap` avoids this with a **red-black tree**, which rearranges itself to stay balanced.
:::

## Graphs

A **graph** is a set of things with connections: cities and roads, people and friendships, squares in a maze. A handy way to store one is `Map<String, List<String>>`, from each node to its neighbours.

**Breadth-first search** (BFS) explores level by level with a queue, so it finds the shortest path when every step costs the same. **Depth-first search** (DFS) goes as deep as possible first, with recursion or a stack. Both need a `visited` set, or they walk in circles forever.

| Structure | Find | Insert | Good for |
|---|---|---|---|
| Array list | O(n), by index O(1) | O(1) at the end | Most things |
| Linked list | O(n) | O(1) at the front | Queues |
| Hash table | O(1) | O(1) | Lookups by key |
| Balanced tree | O(log n) | O(log n) | Sorted data, ranges |

=== Ex1_LinkedList | Linked list | 2
Finish the list. Use nodes only, with no arrays or Java collections.

- `addFirst(v)` and `addLast(v)`
- `remove(v)` removes the first match and returns whether it found one
- `reverse()` reverses the list by changing links, without creating nodes
--- hint
In `remove`, the head is a special case because no node comes before it. For `reverse`, walk with three references: `prev`, `cur` and `next`. In each step, save `cur.next`, point `cur.next` back to `prev`, then move all of them forward.
--- code
public class Ex1_LinkedList {

    static class Node {
        int value;
        Node next;

        Node(int value) {
            this.value = value;
        }
    }

    static class LinkedList {
        Node head;

        void addFirst(int v) {
            //>> // TODO
            Node n = new Node(v);
            n.next = head;
            head = n;
            //<<
        }

        void addLast(int v) {
            //>> // TODO: remember the empty list
            if (head == null) {
                addFirst(v);
                return;
            }
            Node n = head;
            while (n.next != null) n = n.next;
            n.next = new Node(v);
            //<<
        }

        boolean remove(int v) {
            //>> return false; // TODO
            if (head == null) return false;
            if (head.value == v) {
                head = head.next;
                return true;
            }
            for (Node n = head; n.next != null; n = n.next) {
                if (n.next.value == v) {
                    n.next = n.next.next;
                    return true;
                }
            }
            return false;
            //<<
        }

        void reverse() {
            //>> // TODO
            Node prev = null;
            Node cur = head;
            while (cur != null) {
                Node next = cur.next;
                cur.next = prev;
                prev = cur;
                cur = next;
            }
            head = prev;
            //<<
        }

        @Override
        public String toString() {
            StringBuilder sb = new StringBuilder();
            for (Node n = head; n != null; n = n.next) sb.append(n.value).append(' ');
            return sb.toString().strip();
        }
    }

    // ---------------- checks (no need to change) ----------------
    static LinkedList of(int... values) {
        LinkedList l = new LinkedList();
        for (int v : values) l.addLast(v);
        return l;
    }

    public static void main(String[] args) {
        Check.equal("addLast", "1 2 3", () -> of(1, 2, 3).toString());
        Check.equal("addFirst", "0 1 2", () -> { LinkedList l = of(1, 2); l.addFirst(0); return l.toString(); });
        Check.equal("remove the head", "2 3", () -> { LinkedList l = of(1, 2, 3); l.remove(1); return l.toString(); });
        Check.equal("remove the last", "1 2", () -> { LinkedList l = of(1, 2, 3); l.remove(3); return l.toString(); });
        Check.equal("remove a missing value", false, () -> of(1, 2).remove(9));
        Check.equal("reverse", "4 3 2 1", () -> { LinkedList l = of(1, 2, 3, 4); l.reverse(); return l.toString(); });
        Check.equal("reverse an empty list", "", () -> { LinkedList l = of(); l.reverse(); return l.toString(); });
        Check.done();
    }
}

=== Ex2_Tree | Search tree | 3
`insert` is done for you. Write the rest with recursion.

- `contains(t, v)` must follow one path only, not search everything
- `height(t)` is the number of levels. An empty tree has height 0
- `inOrder(t)` returns the values in sorted order
- `isValid(t)` checks that a tree really follows the search tree rule **everywhere**
--- hint
For `isValid`, comparing each node with its two children is not enough: a value deep in the left part can still be bigger than the root. Pass the allowed range down: `valid(t, min, max)`, using `Long` limits or null for "no limit".
--- code
import java.util.ArrayList;
import java.util.List;
public class Ex2_Tree {

    static class Tree {
        int value;
        Tree left, right;

        Tree(int value) {
            this.value = value;
        }
    }

    static Tree insert(Tree t, int v) {
        if (t == null) return new Tree(v);
        if (v < t.value) t.left = insert(t.left, v);
        else if (v > t.value) t.right = insert(t.right, v);
        return t;
    }

    static boolean contains(Tree t, int v) {
        //>> return false; // TODO
        if (t == null) return false;
        if (t.value == v) return true;
        return contains(v < t.value ? t.left : t.right, v);
        //<<
    }

    static int height(Tree t) {
        //>> return 0; // TODO
        if (t == null) return 0;
        return 1 + Math.max(height(t.left), height(t.right));
        //<<
    }

    static List<Integer> inOrder(Tree t) {
        //>> return new ArrayList<>(); // TODO
        List<Integer> out = new ArrayList<>();
        if (t != null) {
            out.addAll(inOrder(t.left));
            out.add(t.value);
            out.addAll(inOrder(t.right));
        }
        return out;
        //<<
    }

    static boolean isValid(Tree t) {
        //>> return true; // TODO
        return valid(t, Long.MIN_VALUE, Long.MAX_VALUE);
        //<<
    }
    //>>

    static boolean valid(Tree t, long min, long max) {
        if (t == null) return true;
        if (t.value <= min || t.value >= max) return false;
        return valid(t.left, min, t.value) && valid(t.right, t.value, max);
    }
    //<<

    // ---------------- checks (no need to change) ----------------
    static Tree of(int... values) {
        Tree t = null;
        for (int v : values) t = insert(t, v);
        return t;
    }

    public static void main(String[] args) {
        Tree t = of(50, 30, 70, 20, 40, 60);
        Check.equal("contains 40", true, () -> contains(t, 40));
        Check.equal("contains 45", false, () -> contains(t, 45));
        Check.equal("height", 3, () -> height(t));
        Check.equal("height when inserted in order", 5, () -> height(of(1, 2, 3, 4, 5)));
        Check.equal("in order", List.of(20, 30, 40, 50, 60, 70), () -> inOrder(t));
        Check.equal("a valid tree", true, () -> isValid(t));
        Check.equal("a sneaky broken tree", false, () -> {
            Tree bad = of(50, 30, 70);
            bad.left.right = new Tree(55); // bigger than 30, but it is on the left of 50
            return isValid(bad);
        });
        Check.done();
    }
}

=== Ex3_Maze | Shortest way out | 3
`shortest(maze)` returns the fewest steps from `S` to `E`, moving up, down, left or right. `#` is a wall. Return `-1` when there is no way.
--- hint
Use BFS with an `ArrayDeque<int[]>` holding row and column, and an `int[][] distance` filled with -1. The distance array also tells you which squares you have visited.
--- code
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Queue;
public class Ex3_Maze {

    static int shortest(String[] maze) {
        //>> return 0; // TODO
        int rows = maze.length, cols = maze[0].length();
        int[][] distance = new int[rows][cols];
        for (int[] row : distance) Arrays.fill(row, -1);
        Queue<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < rows; r++) {
            int c = maze[r].indexOf('S');
            if (c >= 0) {
                queue.add(new int[] {r, c});
                distance[r][c] = 0;
            }
        }
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!queue.isEmpty()) {
            int[] at = queue.remove();
            if (maze[at[0]].charAt(at[1]) == 'E') return distance[at[0]][at[1]];
            for (int[] m : moves) {
                int r = at[0] + m[0], c = at[1] + m[1];
                if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
                if (maze[r].charAt(c) == '#' || distance[r][c] >= 0) continue;
                distance[r][c] = distance[at[0]][at[1]] + 1;
                queue.add(new int[] {r, c});
            }
        }
        return -1;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a straight line", 3, () -> shortest(new String[] {"S..E"}));
        Check.equal("around a wall", 6, () -> shortest(new String[] {
                "S#E",
                ".#.",
                "..."}));
        Check.equal("two ways, take the short one", 4, () -> shortest(new String[] {
                "S....",
                ".###.",
                "..E#.",
                "....."}));
        Check.equal("no way out", -1, () -> shortest(new String[] {"S#E"}));
        Check.done();
    }
}

@@@ m32_design | Clean code and design patterns | Write code that others, and you next year, can change safely.
## Names and small methods

```java x
// Hard to read
if (u.s == 2 && u.d > 30) x(u);

// Clear
if (user.isSuspended() && user.daysInactive() > 30) archive(user);
```

Good code reads like a description of the task. A comment should say **why**, because the code already says what. If you want to write a comment above a block of code, try turning the block into a method with that name.

## SOLID in plain words

| Letter | Rule | You notice the problem when |
|---|---|---|
| S | One class, one reason to change | A class is called `Manager` and does everything |
| O | Add behaviour with new code, not by editing old code | Every new type means another `else if` |
| L | A subclass must work wherever its parent does | A child throws "not supported" |
| I | Many small interfaces beat one big one | Classes have empty methods they were forced to write |
| D | Depend on interfaces, and receive them from outside | `new MySqlDatabase()` is deep inside your logic |

## Patterns worth knowing

A **design pattern** is a well-known solution with a name. Names help teams talk.

**Strategy**: put each way of doing something behind one interface, and choose at run time.

```java
Map<String, UnaryOperator<Integer>> shipping = Map.of(
        "standard", weight -> 50 + weight * 5,
        "express", weight -> 120 + weight * 10);
System.out.println(shipping.get("express").apply(3));
```
```out
150
```

**Builder**: create an object with many optional parts, readably.

```java x
Pizza p = Pizza.builder().size(12).cheese().topping("ham").build();
```

**Factory**: a method that decides which class to create. `List.of(...)` is one.

**Observer**: objects sign up to be told when something happens. Buttons and event systems use it.

**Decorator**: wrap an object to add behaviour and keep the same interface. `new BufferedReader(new FileReader(f))` is one.

**Singleton**: only one instance exists. Use it rarely, since it is a global variable in disguise. Creating one object in `main` and passing it around is usually better.

:::quiz
`Square extends Rectangle` seems natural, because a square is a rectangle. If Rectangle has `setWidth` and `setHeight`, which SOLID rule does this break?
:::answer
**L**. For a square, `setWidth(5)` must also change the height. Code that sets the width to 5 and the height to 4 and expects an area of 20 breaks when it is given a square. The problem disappears if the shapes cannot change after creation, or if both simply implement `Shape`.
:::

> Do not add patterns "just in case". Write the simple version first. When the same kind of change hurts for the second or third time, that is when a pattern pays off.

=== Ex1_Builder | A readable builder | 2
Finish the builder for `Email`.

- `to` may be called several times and collects the addresses
- `subject` and `body` are optional and default to empty text
- `build()` throws `IllegalStateException` when there is no recipient
- Changing the builder after `build()` must not change an Email that already exists
--- hint
Every method except `build` ends with `return this;`, and that is what makes the chain work. `List.copyOf(to)` protects the finished Email.
--- code
import java.util.ArrayList;
import java.util.List;
public class Ex1_Builder {

    record Email(List<String> to, String subject, String body) {
        static Builder builder() {
            return new Builder();
        }
    }

    static class Builder {
        private final List<String> to = new ArrayList<>();
        private String subject = "";
        private String body = "";

        Builder to(String address) {
            //>> return this; // TODO
            to.add(address);
            return this;
            //<<
        }

        Builder subject(String subject) {
            //>> return this; // TODO
            this.subject = subject;
            return this;
            //<<
        }

        Builder body(String body) {
            //>> return this; // TODO
            this.body = body;
            return this;
            //<<
        }

        Email build() {
            //>> return new Email(to, subject, body); // TODO: check and protect
            if (to.isEmpty()) throw new IllegalStateException("An email needs a recipient");
            return new Email(List.copyOf(to), subject, body);
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("full email", new Email(List.of("a@x.com", "b@x.com"), "Hi", "Text"), () ->
                Email.builder().to("a@x.com").to("b@x.com").subject("Hi").body("Text").build());
        Check.equal("optional parts are empty", "", () -> Email.builder().to("a@x.com").build().subject());
        Check.throwsA("no recipient", IllegalStateException.class, () -> Email.builder().subject("Hi").build());
        Check.equal("a finished email does not change", 1, () -> {
            Builder b = Email.builder().to("a@x.com");
            Email first = b.build();
            b.to("late@x.com");
            return first.to().size();
        });
        Check.done();
    }
}

=== Ex2_EventBus | Observer: an event bus | 3
Build a small event system where parts of a program talk without knowing each other.

- `subscribe(type, handler)` registers a handler for one event class, and returns a `Runnable` that unsubscribes it
- `publish(event)` calls the handlers of that event's class, in the order they were added
- If one handler throws, the others must still run
- A handler may unsubscribe **while** an event is being published
--- hint
Store `Map<Class<?>, List<Consumer<Object>>>`. Wrap each handler: `Consumer<Object> h = e -> handler.accept(type.cast(e));`. Loop over a **copy** of the list so that unsubscribing in the middle is safe.
--- code
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
public class Ex2_EventBus {

    static class EventBus {
        private final Map<Class<?>, List<Consumer<Object>>> handlers = new HashMap<>();

        <T> Runnable subscribe(Class<T> type, Consumer<T> handler) {
            //>> return () -> { }; // TODO
            Consumer<Object> h = event -> handler.accept(type.cast(event));
            handlers.computeIfAbsent(type, k -> new ArrayList<>()).add(h);
            return () -> handlers.get(type).remove(h);
            //<<
        }

        void publish(Object event) {
            //>> // TODO
            List<Consumer<Object>> list = handlers.getOrDefault(event.getClass(), List.of());
            for (Consumer<Object> h : new ArrayList<>(list)) {
                try {
                    h.accept(event);
                } catch (RuntimeException e) {
                    System.out.println("      (a handler failed: " + e.getMessage() + ")");
                }
            }
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    record OrderPlaced(String item) {}

    record UserJoined(String name) {}

    public static void main(String[] args) {
        Check.equal("handlers run in order, for their type only", List.of("mail pen", "stock pen"), () -> {
            EventBus bus = new EventBus();
            List<String> log = new ArrayList<>();
            bus.subscribe(OrderPlaced.class, e -> log.add("mail " + e.item()));
            bus.subscribe(OrderPlaced.class, e -> log.add("stock " + e.item()));
            bus.subscribe(UserJoined.class, e -> log.add("welcome " + e.name()));
            bus.publish(new OrderPlaced("pen"));
            return log;
        });
        Check.equal("one failure does not stop the rest", List.of("still here"), () -> {
            EventBus bus = new EventBus();
            List<String> log = new ArrayList<>();
            bus.subscribe(UserJoined.class, e -> { throw new IllegalStateException("oops"); });
            bus.subscribe(UserJoined.class, e -> log.add("still here"));
            bus.publish(new UserJoined("Ana"));
            return log;
        });
        Check.equal("unsubscribe while publishing", List.of("once", "always", "always"), () -> {
            EventBus bus = new EventBus();
            List<String> log = new ArrayList<>();
            Runnable[] stop = new Runnable[1];
            stop[0] = bus.subscribe(UserJoined.class, e -> { log.add("once"); stop[0].run(); });
            bus.subscribe(UserJoined.class, e -> log.add("always"));
            bus.publish(new UserJoined("Ana"));
            bus.publish(new UserJoined("Ben"));
            return log;
        });
        Check.done();
    }
}

@@@ m33_web | HTTP and web services | Write a small web server and call it from Java.
## HTTP in one minute

A **client** sends a request and a **server** sends back a response.

- A request has a **method**, a **path**, headers and sometimes a body. `GET` reads, `POST` creates, `PUT` replaces and `DELETE` removes
- A response has a **status code**, headers and a body. 200 is OK, 201 created, 400 bad request, 404 not found and 500 server error

A **REST API** uses these methods on paths such as `/books/7` and usually sends JSON.

## A server and a client in plain Java

```java
HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
server.createContext("/hello", exchange -> {
    byte[] body = "Hello from Java".getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(200, body.length);
    try (OutputStream out = exchange.getResponseBody()) {
        out.write(body);
    }
});
server.start();

HttpClient client = HttpClient.newHttpClient();
URI uri = URI.create("http://localhost:" + server.getAddress().getPort() + "/hello");
HttpResponse<String> r = client.send(HttpRequest.newBuilder(uri).build(),
        HttpResponse.BodyHandlers.ofString());
System.out.println(r.statusCode() + " " + r.body());
server.stop(0);
```
```out
200 Hello from Java
```

Port 0 means "any free port". The server classes come from `com.sun.net.httpserver` and the client from `java.net.http`. Both are part of the JDK.

To send data, use `HttpRequest.newBuilder(uri).POST(HttpRequest.BodyPublishers.ofString("text")).build()`.

`client.sendAsync(...)` returns a `CompletableFuture`, which you know from lesson 27.

:::quiz
A server answers with status 404. Does `client.send` throw an exception?
:::answer
No. A 404 is a normal response: the server was reached and gave an answer. `send` throws `IOException` only when there is no answer, for example when the connection fails. So always check `statusCode()` before using the body.
:::

## Staying safe on the web

- Check everything that comes in: missing values, wrong types and huge sizes
- Never put user text directly into SQL or HTML
- Never put passwords or keys in your code or in Git. Read them from the environment with `System.getenv("DB_PASSWORD")`
- Use HTTPS outside your own computer

> Real projects build servers with a framework, usually **Spring Boot**. It takes care of routing, JSON and errors, but underneath it is the same request and response you see here.

=== Ex1_NotesApi | A notes API | 3
Write the `handle` method of a small notes service.

- `GET /notes` returns 200 and all notes, one per line (an empty body when there are none)
- `POST /notes` with the note as the body adds it. Return 201 and the note's number, starting at 1. A blank body gives 400
- `GET /notes/2` returns 200 and that note, or 404 if it does not exist or the number is not a number
- Any other method gives 405

Use `reply(exchange, status, text)` to answer. The server and the client for the checks are ready.
--- hint
`exchange.getRequestMethod()` gives `"GET"`. `exchange.getRequestURI().getPath()` gives `"/notes/2"`. Read the body with `new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8)`. Remember to `return` after each reply.
--- code
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
public class Ex1_NotesApi {

    static final List<String> notes = new CopyOnWriteArrayList<>();

    static void handle(HttpExchange exchange) throws IOException {
        //>> reply(exchange, 500, "TODO");
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();
        if (path.equals("/notes") && method.equals("POST")) {
            String text = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            if (text.isBlank()) {
                reply(exchange, 400, "A note needs text");
                return;
            }
            notes.add(text);
            reply(exchange, 201, String.valueOf(notes.size()));
            return;
        }
        if (!method.equals("GET")) {
            reply(exchange, 405, "Method not allowed");
            return;
        }
        if (path.equals("/notes")) {
            reply(exchange, 200, String.join("\n", notes));
            return;
        }
        try {
            int number = Integer.parseInt(path.substring("/notes/".length()));
            reply(exchange, 200, notes.get(number - 1));
        } catch (NumberFormatException | IndexOutOfBoundsException e) {
            reply(exchange, 404, "No such note");
        }
        //<<
    }

    static void reply(HttpExchange exchange, int status, String text) throws IOException {
        byte[] body = text.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
        if (body.length > 0) exchange.getResponseBody().write(body);
        exchange.close();
    }

    // ---------------- checks (no need to change) ----------------
    static int port;
    static final HttpClient client = HttpClient.newHttpClient();

    static String call(String method, String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> r = client.send(request, HttpResponse.BodyHandlers.ofString());
        return r.statusCode() + " " + r.body();
    }

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        server.createContext("/notes", Ex1_NotesApi::handle);
        server.start();
        port = server.getAddress().getPort();
        Check.equal("no notes yet", "200 ", () -> call("GET", "/notes", null));
        Check.equal("add a note", "201 1", () -> call("POST", "/notes", "buy milk"));
        Check.equal("add another", "201 2", () -> call("POST", "/notes", "learn Java"));
        Check.equal("list them", "200 buy milk\nlearn Java", () -> call("GET", "/notes", null));
        Check.equal("get note 2", "200 learn Java", () -> call("GET", "/notes/2", null));
        Check.equal("note 9 does not exist", "404", () -> call("GET", "/notes/9", null).substring(0, 3));
        Check.equal("note abc", "404", () -> call("GET", "/notes/abc", null).substring(0, 3));
        Check.equal("a blank note", "400", () -> call("POST", "/notes", "  ").substring(0, 3));
        Check.equal("DELETE is not allowed", "405", () -> call("DELETE", "/notes", null).substring(0, 3));
        server.stop(0);
        Check.done();
    }
}
