PART The standard library

@@@ m17_generics | Generics | Write code once for any type, and keep the compiler's protection.
## The problem generics solve

```java
class Box<T> {
    private T value;
    void set(T value) { this.value = value; }
    T get() { return value; }
}
Box<String> b = new Box<>();
b.set("hello");
String s = b.get();      // no cast needed
System.out.println(s.length());
```
```out
5
```

`T` is a **type parameter**, a blank to be filled in later. `Box<String>` fills it with String, so `b.set(5)` is a compile error. Before generics, a box held `Object`, every `get` needed a cast, and mistakes appeared only when the program ran.

By custom the names are single letters: `T` type, `E` element, `K` key, `V` value, `R` result.

Generics work only with objects. For numbers, use the wrapper classes: `Box<Integer>`, not `Box<int>`. Java converts between `int` and `Integer` for you, which is called **autoboxing**.

## Generic methods

The `<T>` before the return type declares the parameter:

```java top
static <T> T last(List<T> list) {
    return list.get(list.size() - 1);
}

void main() {
    String s = last(List.of("a", "b"));
    int n = last(List.of(1, 2, 3));
    System.out.println(s + n);
}
```
```out
b3
```

## Bounds

Inside `<T>` you know nothing about T, so you can only call `Object` methods. A **bound** promises more:

```java top
static <T extends Comparable<T>> T max(List<T> list) {
    T best = list.get(0);
    for (T item : list) {
        if (item.compareTo(best) > 0) best = item;
    }
    return best;
}

void main() {
    System.out.println(max(List.of(3, 9, 4)) + " " + max(List.of("kiwi", "apple")));
}
```
```out
9 kiwi
```

## Wildcards

An `Integer` is a `Number`, but a `List<Integer>` is **not** a `List<Number>`. If it were, you could add a `Double` to a list of Integers through the other name.

When a method only needs to read, accept a wider range with a **wildcard**:

```java top
static double sum(List<? extends Number> nums) {   // reads Numbers
    double total = 0;
    for (Number n : nums) total += n.doubleValue();
    return total;
}
static void fill(List<? super Integer> target) {   // writes Integers
    for (int i = 1; i <= 3; i++) target.add(i);
}

void main() {
    List<Number> numbers = new ArrayList<>();
    fill(numbers);
    System.out.println(numbers + " " + sum(numbers) + " " + sum(List.of(1.5, 2.5)));
}
```
```out
[1, 2, 3] 6.0 4.0
```

Remember **PECS**: Producer Extends, Consumer Super. If the list gives you values, use `extends`. If it receives values, use `super`.

## Type erasure

:::quiz
What does this print?
```java
List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());
```
:::answer
```out
true
```
Generics exist only for the compiler. After checking, it **erases** the type, and at run time both are plain `ArrayList`. That is why you cannot write `new T()`, `new T[10]` or `x instanceof List<String>` on an `Object`.
:::

> Never use a raw type such as `List names`. It switches off the checks. If you see an "unchecked" warning, it means the compiler cannot protect you there.

=== Ex1_Pair | A generic Pair | 1
- Finish the generic class `Pair<A, B>` with `first()`, `second()` and `swap()`, which returns a new Pair with the sides exchanged
- Write the generic method `firstOr(list, fallback)`: the first item, or fallback when the list is empty
--- hint
The return type of `swap` is `Pair<B, A>`. The order of the letters is the whole point. The diamond `new Pair<>(second, first)` works out the types.
--- code
import java.util.List;
public class Ex1_Pair {

    static class Pair<A, B> {
        private final A first;
        private final B second;

        Pair(A first, B second) {
            this.first = first;
            this.second = second;
        }

        A first() {
            return first;
        }

        B second() {
            return second;
        }

        Pair<B, A> swap() {
            //>> return null; // TODO
            return new Pair<>(second, first);
            //<<
        }
    }

    static <T> T firstOr(List<T> list, T fallback) {
        //>> return null; // TODO
        return list.isEmpty() ? fallback : list.get(0);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("Ana", 19);
        Check.equal("swap, first", 19, () -> p.swap().first());
        Check.equal("swap, second", "Ana", () -> p.swap().second());
        Check.equal("firstOr with items", "x", () -> firstOr(List.of("x", "y"), "none"));
        Check.equal("firstOr when empty", 0, () -> firstOr(List.<Integer>of(), 0));
        Check.done();
    }
}

=== Ex2_Stack | Build your own stack | 3
Write a generic `Stack<E>` on top of an array. The last item in is the first one out.

- `push(item)` adds an item. When the array is full, move to one twice as big
- `pop()` removes and returns the newest item, or throws `NoSuchElementException` when empty
- `isEmpty()` and `size()`

`Object[]` is used because Java does not allow `new E[4]`.
--- hint
`items = Arrays.copyOf(items, size * 2);` grows the array. In `pop`, lower `size` first, read `items[size]`, then set that place to null so the object can be freed.
--- code
import java.util.Arrays;
import java.util.NoSuchElementException;
public class Ex2_Stack {

    static class Stack<E> {
        private Object[] items = new Object[4];
        private int size = 0;

        void push(E item) {
            //>> // TODO
            if (size == items.length) items = Arrays.copyOf(items, size * 2);
            items[size++] = item;
            //<<
        }

        @SuppressWarnings("unchecked")
        E pop() {
            //>> return null; // TODO: you will need the cast (E)
            if (size == 0) throw new NoSuchElementException("The stack is empty");
            size--;
            E item = (E) items[size];
            items[size] = null;
            return item;
            //<<
        }

        boolean isEmpty() {
            //>> return true; // TODO
            return size == 0;
            //<<
        }

        int size() {
            return size;
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Stack<String> s = new Stack<>();
        Check.equal("starts empty", true, () -> s.isEmpty());
        Check.equal("last in, first out", "cba", () -> {
            s.push("a");
            s.push("b");
            s.push("c");
            return s.pop() + s.pop() + s.pop();
        });
        Check.throwsA("pop when empty", NoSuchElementException.class, () -> s.pop());
        Stack<Integer> big = new Stack<>();
        Check.equal("it grows", 1000, () -> {
            for (int i = 0; i < 1000; i++) big.push(i);
            return big.size();
        });
        Check.equal("nothing was lost", 999, () -> big.pop());
        Check.done();
    }
}

@@@ m18_lists | Lists, queues and iterators | Collections that grow, and how to pick the right one.
## ArrayList, your default list

```java
List<String> names = new ArrayList<>();
names.add("Ana");
names.add("Ben");
names.add(1, "Zoe");               // insert at index 1
names.set(0, "Amy");               // replace
System.out.println(names + " " + names.size());
System.out.println(names.get(2) + " " + names.contains("Zoe") + " " + names.indexOf("Nobody"));
names.remove("Zoe");
System.out.println(names);
```
```out
[Amy, Zoe, Ben] 3
Ben true -1
[Amy, Ben]
```

These classes come from `java.util`. Most files start with `import java.util.*;` or one import per class.

`List.of(1, 2, 3)` makes a list that can **never** change. Adding to it throws `UnsupportedOperationException`. For a list you can change, wrap it: `new ArrayList<>(List.of(1, 2, 3))`.

## remove has two meanings

:::quiz
What does this print?
```java
List<Integer> n = new ArrayList<>(List.of(5, 6, 7, 1));
n.remove(1);
n.remove(Integer.valueOf(1));
System.out.println(n);
```
:::answer
```out
[5, 7]
```
`remove(int)` removes by **position**, so `remove(1)` took out the 6. `remove(Object)` removes by **value**, so the second call took out the 1.
:::

## Do not change a list while looping over it

```java
List<Integer> n = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
try {
    for (int x : n) {
        if (x % 2 == 0) n.remove(Integer.valueOf(x));
    }
} catch (ConcurrentModificationException e) {
    System.out.println("Broken in the middle");
}
n = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
n.removeIf(x -> x % 2 == 0);
System.out.println(n);
```
```out
Broken in the middle
[1, 3, 5]
```

Use `removeIf`, or an `Iterator` and its own `remove()` method.

## Inside ArrayList and LinkedList

An `ArrayList` is an array that is copied to a bigger one when it fills up. A `LinkedList` is a chain of nodes that point to each other.

| | ArrayList | LinkedList |
|---|---|---|
| Get by index | Instant | Walks the chain |
| Add at the end | Fast | Fast |
| Add at the front | Moves everything | Fast |
| Memory | Compact | One extra object per item |

In practice choose `ArrayList`. Even for work in the middle it often wins, because modern computers read neighbouring memory very quickly.

## Queues and stacks: ArrayDeque

```java
Deque<String> d = new ArrayDeque<>();
d.addLast("first");           // queue: add at the back...
d.addLast("second");
System.out.println(d.pollFirst());  // ...take from the front
d.push("urgent");             // stack: push and pop at the front
System.out.println(d.pop() + ", " + d.peekFirst());
System.out.println(new ArrayDeque<String>().pollFirst());
```
```out
first
urgent, second
null
```

Use it for both. The old `Stack` class is outdated. `poll` and `peek` return null when empty, while `pop` and `remove` throw an exception.

`PriorityQueue` always gives you the **smallest** item next, whatever the order you added them in.

## What for-each really does

`for (String s : names)` works on anything that implements `Iterable`. Behind the scenes it asks for an `Iterator` and calls `hasNext()` and `next()`. If you implement `Iterable` yourself, your class works in for-each too.

=== Ex1_ListOps | Everyday list work | 1
- `evens(nums)` returns a new list with only the even numbers, in order
- `withoutDuplicates(items)` keeps the first of each value, in order
- `merge(a, b)` takes two **sorted** lists and returns one sorted list. Do not call sort
--- hint
To merge, keep one index per list. Repeatedly take the smaller of the two front values. When one list runs out, add what is left of the other.
--- code
import java.util.ArrayList;
import java.util.List;
public class Ex1_ListOps {

    static List<Integer> evens(List<Integer> nums) {
        //>> return new ArrayList<>(); // TODO
        List<Integer> result = new ArrayList<>();
        for (int n : nums) {
            if (n % 2 == 0) result.add(n);
        }
        return result;
        //<<
    }

    static List<String> withoutDuplicates(List<String> items) {
        //>> return items; // TODO
        List<String> result = new ArrayList<>();
        for (String s : items) {
            if (!result.contains(s)) result.add(s);
        }
        return result;
        //<<
    }

    static List<Integer> merge(List<Integer> a, List<Integer> b) {
        //>> return new ArrayList<>(); // TODO
        List<Integer> result = new ArrayList<>();
        int i = 0, j = 0;
        while (i < a.size() && j < b.size()) {
            if (a.get(i) <= b.get(j)) result.add(a.get(i++));
            else result.add(b.get(j++));
        }
        while (i < a.size()) result.add(a.get(i++));
        while (j < b.size()) result.add(b.get(j++));
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("evens", List.of(2, 4), () -> evens(List.of(1, 2, 3, 4)));
        Check.equal("without duplicates", List.of("b", "a", "c"), () -> withoutDuplicates(List.of("b", "a", "b", "c", "a")));
        Check.equal("merge", List.of(1, 2, 3, 5, 8, 9), () -> merge(List.of(1, 5, 9), List.of(2, 3, 8)));
        Check.equal("merge with an empty list", List.of(1, 2), () -> merge(List.of(), List.of(1, 2)));
        Check.done();
    }
}

=== Ex2_Brackets | Balanced brackets | 2
`isBalanced(text)` checks that every `(`, `[` and `{` is closed by the right partner in the right order. `"([]{})"` is balanced, but `"([)]"` and `"(("` are not. Ignore all other characters.
--- hint
Use an `ArrayDeque<Character>` as a stack. Push each opening bracket. For a closing bracket, pop and compare. Two things to remember: the stack may be empty when you need to pop, and it must be empty at the end.
--- code
import java.util.ArrayDeque;
import java.util.Deque;
public class Ex2_Brackets {

    static boolean isBalanced(String text) {
        //>> return true; // TODO
        Deque<Character> open = new ArrayDeque<>();
        for (char c : text.toCharArray()) {
            switch (c) {
                case '(', '[', '{' -> open.push(c);
                case ')', ']', '}' -> {
                    if (open.isEmpty()) return false;
                    char o = open.pop();
                    char needed = c == ')' ? '(' : c == ']' ? '[' : '{';
                    if (o != needed) return false;
                }
                default -> { }
            }
        }
        return open.isEmpty();
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("([]{})", true, () -> isBalanced("([]{})"));
        Check.equal("if (a[0]) { b(); }", true, () -> isBalanced("if (a[0]) { b(); }"));
        Check.equal("([)]", false, () -> isBalanced("([)]"));
        Check.equal("((", false, () -> isBalanced("(("));
        Check.equal("))", false, () -> isBalanced("))"));
        Check.equal("empty text", true, () -> isBalanced(""));
        Check.done();
    }
}

=== Ex3_Range | Make for-each work on your class | 3
Finish `Range` so this loop visits 3, 4 and 5: `for (int n : new Range(3, 6))`. The end is not included.

You need to write an `Iterator<Integer>` with `hasNext()` and `next()`. When nothing is left, `next()` throws `NoSuchElementException`.
--- hint
The iterator needs its own `current` field that starts at `start`. Each call to `iterator()` must create a **new** iterator, so two loops over one Range do not disturb each other.
--- code
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
public class Ex3_Range {

    static class Range implements Iterable<Integer> {
        private final int start, end;

        Range(int start, int end) {
            this.start = start;
            this.end = end;
        }

        @Override
        public Iterator<Integer> iterator() {
            return new Iterator<>() {
                private int current = start;

                @Override
                public boolean hasNext() {
                    //>> return false; // TODO
                    return current < end;
                    //<<
                }

                @Override
                public Integer next() {
                    //>> return null; // TODO
                    if (!hasNext()) throw new NoSuchElementException();
                    return current++;
                    //<<
                }
            };
        }
    }

    // ---------------- checks (no need to change) ----------------
    static List<Integer> collect(Range r) {
        List<Integer> out = new ArrayList<>();
        for (int n : r) out.add(n);
        return out;
    }

    public static void main(String[] args) {
        Range r = new Range(3, 6);
        Check.equal("3 to 6", List.of(3, 4, 5), () -> collect(r));
        Check.equal("a second loop works too", List.of(3, 4, 5), () -> collect(r));
        Check.equal("an empty range", List.of(), () -> collect(new Range(5, 5)));
        Check.throwsA("next() at the end", NoSuchElementException.class, () -> new Range(1, 1).iterator().next());
        Check.done();
    }
}

@@@ m19_maps | Maps and sets | Find things instantly by key, count, group and remove duplicates.
## Map: from a key to a value

```java
Map<String, Integer> ages = new HashMap<>();
ages.put("Ana", 19);
ages.put("Ben", 22);
ages.put("Ana", 20);                         // replaces the old value
System.out.println(ages.get("Ana") + " " + ages.size());
System.out.println(ages.get("Zoe"));
System.out.println(ages.getOrDefault("Zoe", 0));
System.out.println(ages.containsKey("Ben"));
for (Map.Entry<String, Integer> e : new TreeMap<>(ages).entrySet()) {
    System.out.println(e.getKey() + " -> " + e.getValue());
}
```
```out
20 2
null
0
true
Ana -> 20
Ben -> 22
```

Each key appears once. Looking up a key takes about the same time in a map of ten entries and in a map of ten million.

:::quiz
What happens here?
```java x
Map<String, Integer> stock = new HashMap<>();
int apples = stock.get("apple");
```
:::answer
It throws `NullPointerException`. `get` returns `null` for a missing key, and Java then tries to turn null into an `int`. Use `getOrDefault("apple", 0)`.
:::

## Two patterns worth memorising

**Counting:** `merge` stores 1 the first time and adds to it after that.

**Grouping:** `computeIfAbsent` creates the list the first time a key is seen.

```java
Map<Character, Integer> counts = new TreeMap<>();
for (char c : "banana".toCharArray()) counts.merge(c, 1, Integer::sum);
System.out.println(counts);

Map<Integer, List<String>> byLength = new TreeMap<>();
for (String w : List.of("to", "be", "or", "not", "maybe")) {
    byLength.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w);
}
System.out.println(byLength);
```
```out
{a=3, b=1, n=2}
{2=[to, be, or], 3=[not], 5=[maybe]}
```

## How a HashMap works

1. It calls `key.hashCode()` and turns the number into a bucket index
2. It looks inside that bucket and compares keys with `equals`
3. When the map gets about 75% full, it doubles the buckets and spreads the entries again

This is why keys need correct `equals` and `hashCode` (lesson 14), and why keys should not change. `String`, `Integer`, enums and records are good keys.

## Choosing one

| Class | Order | Speed |
|---|---|---|
| `HashMap`, `HashSet` | None. Never rely on it | Fastest |
| `LinkedHashMap`, `LinkedHashSet` | The order you added them | Nearly as fast |
| `TreeMap`, `TreeSet` | Sorted by key | Slower, but still quick |

## Set: no duplicates

`add` returns `false` when the value is already there, which is a neat way to spot duplicates.

```java
Set<Integer> a = new TreeSet<>(List.of(1, 2, 3, 4));
Set<Integer> b = new TreeSet<>(List.of(3, 4, 5));
System.out.println(a.add(3));
Set<Integer> both = new TreeSet<>(a);
both.retainAll(b);                 // in both
Set<Integer> onlyA = new TreeSet<>(a);
onlyA.removeAll(b);                // in a, not in b
System.out.println(both + " " + onlyA);
```
```out
false
[3, 4] [1, 2]
```

> `list.contains(x)` looks at every item. If you call it inside a loop over a big list, put the items in a `HashSet` first. That one change can turn minutes into milliseconds.

=== Ex1_WordCount | Count words | 1
- `wordCount(text)` returns how often each word appears. Ignore letter case. Words are separated by one or more spaces
- `mostCommon(text)` returns the most frequent word. If there is a tie, return the one that comes first alphabetically
--- hint
`text.toLowerCase().strip().split("\\s+")` splits on any amount of space. With a `TreeMap` the keys come in alphabetical order, so a strict `>` when looking for the best handles ties for you.
--- code
import java.util.Map;
import java.util.TreeMap;
public class Ex1_WordCount {

    static Map<String, Integer> wordCount(String text) {
        //>> return new TreeMap<>(); // TODO
        Map<String, Integer> counts = new TreeMap<>();
        for (String word : text.toLowerCase().strip().split("\\s+")) {
            counts.merge(word, 1, Integer::sum);
        }
        return counts;
        //<<
    }

    static String mostCommon(String text) {
        //>> return ""; // TODO
        String best = null;
        int bestCount = 0;
        for (Map.Entry<String, Integer> e : wordCount(text).entrySet()) {
            if (e.getValue() > bestCount) {
                best = e.getKey();
                bestCount = e.getValue();
            }
        }
        return best;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("count", Map.of("the", 2, "cat", 1, "dog", 1), () -> wordCount("The cat the  dog"));
        Check.equal("most common", "the", () -> mostCommon("The cat the dog"));
        Check.equal("a tie", "a", () -> mostCommon("b a b a c"));
        Check.done();
    }
}

=== Ex2_TwoSum | Two Sum | 2
A famous interview question. Return the indexes of the two numbers that add up to target, smaller index first. Return an empty array if there is no such pair.

The last check uses 200,000 numbers, so testing every pair is too slow. Go through the list once.
--- hint
For each number x you need `target - x`. Keep a `Map` from each number you have seen to its index. Look for the partner **before** you add the current number.
--- code
import java.util.HashMap;
import java.util.Map;
public class Ex2_TwoSum {

    static int[] twoSum(int[] nums, int target) {
        //>> return new int[0]; // TODO
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[] {j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("2 + 7 = 9", new int[] {0, 1}, () -> twoSum(new int[] {2, 7, 11, 15}, 9));
        Check.equal("3 + 3 = 6", new int[] {0, 1}, () -> twoSum(new int[] {3, 3}, 6));
        Check.equal("do not use the same number twice", new int[] {1, 2}, () -> twoSum(new int[] {3, 2, 4}, 6));
        Check.equal("no pair", new int[0], () -> twoSum(new int[] {1, 2}, 50));
        int[] big = new int[200_000];
        for (int i = 0; i < big.length; i++) big[i] = i * 2;
        Check.equal("200,000 numbers", new int[] {199_998, 199_999}, () -> twoSum(big, 799_994));
        Check.done();
    }
}

=== Ex3_Anagrams | Group anagrams | 3
Anagrams use the same letters: `eat`, `tea` and `ate`. `group(words)` returns a list of groups. Groups appear in the order their first word appears, and words keep their order.

`["eat", "tan", "ate", "nat", "bat"]` gives `[[eat, ate], [tan, nat], [bat]]`.
--- hint
You need a key that is the same for all anagrams. Sorting the letters works: `eat` and `tea` both become `aet`. A `LinkedHashMap` keeps the groups in order.
--- code
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
public class Ex3_Anagrams {

    static List<List<String>> group(List<String> words) {
        //>> return new ArrayList<>(); // TODO
        Map<String, List<String>> groups = new LinkedHashMap<>();
        for (String word : words) {
            char[] letters = word.toCharArray();
            Arrays.sort(letters);
            groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("three groups", List.of(List.of("eat", "ate"), List.of("tan", "nat"), List.of("bat")),
                () -> group(List.of("eat", "tan", "ate", "nat", "bat")));
        Check.equal("one word", List.of(List.of("a")), () -> group(List.of("a")));
        Check.done();
    }
}

@@@ m20_sorting | Sorting and Big O | Order objects any way you like, and predict how code behaves with more data.
## Comparable: the natural order

A class that implements `Comparable` knows how to order itself. `compareTo` returns a negative number, zero or a positive number for "before", "same" and "after".

```java
record Version(int major, int minor) implements Comparable<Version> {
    public int compareTo(Version o) {
        int c = Integer.compare(major, o.major);
        return c != 0 ? c : Integer.compare(minor, o.minor);
    }
}
List<Version> v = new ArrayList<>(List.of(new Version(2, 1), new Version(1, 9), new Version(2, 0)));
Collections.sort(v);
System.out.println(v.get(0) + " " + v.get(2));
```
```out
Version[major=1, minor=9] Version[major=2, minor=1]
```

## Comparator: any other order

```java
record Student(String name, int grade) {}
List<Student> s = new ArrayList<>(List.of(
        new Student("Zoe", 90), new Student("Ben", 85), new Student("Ana", 90)));

s.sort(Comparator.comparing(Student::name));
System.out.println(s.stream().map(Student::name).toList());

s.sort(Comparator.comparingInt(Student::grade).reversed()
        .thenComparing(Student::name));
System.out.println(s.stream().map(Student::name).toList());
```
```out
[Ana, Ben, Zoe]
[Ana, Zoe, Ben]
```

Read the second one aloud: by grade, highest first, then by name. `Student::name` is a method reference, short for `x -> x.name()`.

:::quiz
You will see comparators written as `(a, b) -> a - b`. It looks fine. When does it break?
```java
Comparator<Integer> bad = (a, b) -> a - b;
System.out.println(bad.compare(2_000_000_000, -2_000_000_000) > 0);
System.out.println(Integer.compare(2_000_000_000, -2_000_000_000) > 0);
```
:::answer
```out
false
true
```
The subtraction overflows, so the bigger number looks smaller. Always use `Integer.compare` or `Comparator.comparingInt`.
:::

Java's sort for objects is **stable**: equal items keep their earlier order.

## Big O: how work grows

Big O describes how the work grows as the data (n) grows. It ignores small details.

| Big O | Name | Steps for n = 1,000,000 | Example |
|---|---|---|---|
| O(1) | Constant | 1 | `map.get(key)`, `array[i]` |
| O(log n) | Logarithmic | about 20 | Binary search |
| O(n) | Linear | 1,000,000 | One loop, `list.contains` |
| O(n log n) | | about 20,000,000 | Good sorting |
| O(n²) | Quadratic | 1,000,000,000,000 | A loop inside a loop |

A simple way to find it: a loop over the data counts as n, and loops inside each other multiply. Cutting the data in half each time gives log n. Keep only the biggest part, so n² + n is just O(n²).

## Binary search

In **sorted** data, look at the middle and throw away the half that cannot contain the answer. A million items need at most 20 looks.

```java
int[] a = {3, 8, 12, 20, 31, 45, 60};
int target = 31, low = 0, high = a.length - 1, looks = 0, found = -1;
while (low <= high) {
    looks++;
    int mid = low + (high - low) / 2;   // cannot overflow
    if (a[mid] == target) { found = mid; break; }
    if (a[mid] < target) low = mid + 1;
    else high = mid - 1;
}
System.out.println("index " + found + " after " + looks + " looks");
```
```out
index 4 after 3 looks
```

> Binary search on unsorted data gives wrong answers without any error. Sort first, with the same order you search by.

=== Ex1_Leaderboard | Leaderboard | 2
Return a **new** sorted list and leave the original alone.

- `ranked(players)`: highest score first. For equal scores, the lower time comes first. If that is equal too, order by name
- `topNames(players, n)`: the names of the best n, or fewer when there are not enough players
--- hint
`Comparator.comparingInt(Player::score).reversed().thenComparingInt(Player::seconds).thenComparing(Player::name)`. Note that `reversed()` flips everything before it, so it has to come right after the score.
--- code
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
public class Ex1_Leaderboard {

    record Player(String name, int score, int seconds) {}

    static List<Player> ranked(List<Player> players) {
        //>> return players; // TODO
        List<Player> copy = new ArrayList<>(players);
        copy.sort(Comparator.comparingInt(Player::score).reversed()
                .thenComparingInt(Player::seconds)
                .thenComparing(Player::name));
        return copy;
        //<<
    }

    static List<String> topNames(List<Player> players, int n) {
        //>> return new ArrayList<>(); // TODO
        List<Player> sorted = ranked(players);
        List<String> names = new ArrayList<>();
        for (int i = 0; i < Math.min(n, sorted.size()); i++) {
            names.add(sorted.get(i).name());
        }
        return names;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Player> all = List.of(new Player("Zed", 50, 30), new Player("Amy", 70, 99),
                new Player("Bob", 50, 20), new Player("Cat", 50, 30));
        Check.equal("best 4", List.of("Amy", "Bob", "Cat", "Zed"), () -> topNames(all, 4));
        Check.equal("best 2", List.of("Amy", "Bob"), () -> topNames(all, 2));
        Check.equal("asking for too many", 4, () -> topNames(all, 100).size());
        Check.equal("the original keeps its order", "Zed", () -> { ranked(new ArrayList<>(all)); return all.get(0).name(); });
        Check.done();
    }
}

=== Ex2_Search | Write the algorithms | 3
Write these yourself, without `Arrays.sort` or `Arrays.binarySearch`.

- `search(sorted, target)`: binary search. Return the index, or -1
- `bubbleSort(a)`: sort in place by swapping neighbours that are in the wrong order, until nothing needs swapping
- `mergeSort(a)`: return a sorted copy. Split in half, sort each half with recursion, then merge. This must handle 200,000 numbers quickly
--- hint
Merge sort's base case is an array of length 0 or 1. Use `Arrays.copyOfRange(a, 0, mid)` and `Arrays.copyOfRange(a, mid, a.length)` for the halves. You already wrote a merge in exercise 18.1.
--- code
import java.util.Arrays;
import java.util.Random;
public class Ex2_Search {

    static int search(int[] sorted, int target) {
        //>> return -1; // TODO
        int low = 0, high = sorted.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
        //<<
    }

    static void bubbleSort(int[] a) {
        //>> // TODO
        boolean swapped = true;
        for (int end = a.length - 1; swapped; end--) {
            swapped = false;
            for (int i = 0; i < end; i++) {
                if (a[i] > a[i + 1]) {
                    int t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                    swapped = true;
                }
            }
        }
        //<<
    }

    static int[] mergeSort(int[] a) {
        //>> return a; // TODO
        if (a.length < 2) return a.clone();
        int mid = a.length / 2;
        int[] left = mergeSort(Arrays.copyOfRange(a, 0, mid));
        int[] right = mergeSort(Arrays.copyOfRange(a, mid, a.length));
        int[] out = new int[a.length];
        int i = 0, j = 0;
        for (int k = 0; k < out.length; k++) {
            if (j == right.length || (i < left.length && left[i] <= right[j])) out[k] = left[i++];
            else out[k] = right[j++];
        }
        return out;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] s = {3, 8, 12, 20, 31, 45, 60};
        Check.equal("find 45", 5, () -> search(s, 45));
        Check.equal("find the first", 0, () -> search(s, 3));
        Check.equal("13 is missing", -1, () -> search(s, 13));
        Check.equal("empty array", -1, () -> search(new int[0], 1));
        Check.equal("bubble sort", new int[] {1, 2, 4, 5, 8}, () -> { int[] a = {5, 1, 4, 2, 8}; bubbleSort(a); return a; });
        Check.equal("merge sort", new int[] {-3, 0, 2, 2, 9}, () -> mergeSort(new int[] {2, 9, -3, 2, 0}));
        int[] big = new Random(1).ints(200_000).toArray();
        int[] expected = big.clone();
        Arrays.sort(expected);
        Check.isTrue("merge sort with 200,000 numbers", () -> Arrays.equals(expected, mergeSort(big)));
        Check.done();
    }
}

@@@ m21_lambdas | Lambdas and functional interfaces | Pass behaviour around like any other value.
## A function as a value

```java
Comparator<String> old = new Comparator<>() {     // the long way
    @Override public int compare(String a, String b) {
        return a.length() - b.length();
    }
};
Comparator<String> shorter = (a, b) -> a.length() - b.length();  // the same
List<String> w = new ArrayList<>(List.of("ccc", "a", "bb"));
w.sort(shorter);
System.out.println(w + " " + (old.compare("a", "bb") == shorter.compare("a", "bb")));
```
```out
[a, bb, ccc] true
```

A **lambda** is `(parameters) -> result`. It can stand in for any interface that has exactly one abstract method, called a **functional interface**. The compiler works out the types from the place where you use it.

- One parameter needs no brackets: `x -> x * 2`
- No parameters: `() -> 42`
- Several statements need braces and `return`: `x -> { log(x); return x * 2; }`

## The ones Java gives you

| Interface | Shape | Method | Example |
|---|---|---|---|
| `Predicate<T>` | T to boolean | `test` | `s -> s.isBlank()` |
| `Function<T, R>` | T to R | `apply` | `s -> s.length()` |
| `Consumer<T>` | T to nothing | `accept` | `s -> System.out.println(s)` |
| `Supplier<T>` | nothing to T | `get` | `() -> new Random()` |
| `UnaryOperator<T>` | T to T | `apply` | `s -> s.toUpperCase()` |
| `BinaryOperator<T>` | two T to T | `apply` | `(a, b) -> a + b` |
| `Runnable` | nothing to nothing | `run` | `() -> save()` |

They live in `java.util.function`, except `Runnable`.

```java
Predicate<String> isShort = s -> s.length() < 4;
Predicate<String> startsA = s -> s.startsWith("a");
System.out.println(isShort.and(startsA).test("apple") + " " + isShort.negate().test("apple"));

Function<Integer, Integer> addOne = x -> x + 1;
Function<Integer, Integer> times10 = x -> x * 10;
System.out.println(addOne.andThen(times10).apply(5));
System.out.println(addOne.compose(times10).apply(5));
```
```out
false true
60
51
```

`f.andThen(g)` runs f first. `f.compose(g)` runs g first.

## Method references

When a lambda only calls one method, name that method:

| Reference | Same as |
|---|---|
| `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| `System.out::println` | `x -> System.out.println(x)` |
| `String::length` | `s -> s.length()` |
| `ArrayList::new` | `() -> new ArrayList<>()` |

## Capturing variables

A lambda can use local variables from around it, but only if they never change after being set. This is called **effectively final**.

:::quiz
Why does Java refuse the first loop but accept the second?
```java x
for (int i = 0; i < 3; i++) tasks.add(() -> System.out.println(i));
for (int n : List.of(0, 1, 2)) tasks.add(() -> System.out.println(n));
```
:::answer
In the first loop there is one variable `i`, and `i++` changes it, so it is not effectively final. In the second loop every round gets a **new** variable `n` that never changes. The usual fix for the first is `int copy = i;` inside the loop.

The reason for the rule: the lambda may run much later, when the method has already ended, so Java gives it a copy of the value. A copy of something that keeps changing would be confusing.
:::

> Keep lambdas short. If one grows past three lines, make it a named method and pass a method reference.

=== Ex1_HigherOrder | Methods that take functions | 2
Build your own small toolkit.

- `filter(list, test)` keeps the items that pass
- `map(list, f)` returns the results of applying f to each item
- `reduce(list, start, op)` combines all items into one value, starting with start
--- hint
Each one is a plain loop. The interesting part is calling the function: `test.test(item)`, `f.apply(item)` and `op.apply(result, item)`.
--- code
import java.util.ArrayList;
import java.util.List;
import java.util.function.BinaryOperator;
import java.util.function.Function;
import java.util.function.Predicate;
public class Ex1_HigherOrder {

    static <T> List<T> filter(List<T> list, Predicate<T> test) {
        //>> return new ArrayList<>(); // TODO
        List<T> out = new ArrayList<>();
        for (T item : list) {
            if (test.test(item)) out.add(item);
        }
        return out;
        //<<
    }

    static <T, R> List<R> map(List<T> list, Function<T, R> f) {
        //>> return new ArrayList<>(); // TODO
        List<R> out = new ArrayList<>();
        for (T item : list) out.add(f.apply(item));
        return out;
        //<<
    }

    static <T> T reduce(List<T> list, T start, BinaryOperator<T> op) {
        //>> return start; // TODO
        T result = start;
        for (T item : list) result = op.apply(result, item);
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Integer> n = List.of(1, 2, 3, 4);
        Check.equal("filter", List.of(3, 4), () -> filter(n, x -> x > 2));
        Check.equal("map", List.of("#1", "#2", "#3", "#4"), () -> map(n, x -> "#" + x));
        Check.equal("reduce to a sum", 10, () -> reduce(n, 0, Integer::sum));
        Check.equal("reduce to a product", 24, () -> reduce(n, 1, (a, b) -> a * b));
        Check.equal("all together", 25, () -> reduce(map(filter(n, x -> x > 2), x -> x * x), 0, Integer::sum));
        Check.done();
    }
}

=== Ex2_Memoize | Return a function | 3
- `twice(f)` returns a function that applies f two times
- `memoize(f)` returns a function that remembers results. The first time it sees an input it calls f. After that, it returns the saved answer without calling f again

Remembering results like this is called **memoization**, and it is a common way to speed up slow code.
--- hint
Create a `HashMap` in `memoize` and return a lambda that uses it. The map lives as long as the lambda does. `cache.computeIfAbsent(x, f)` does all the work.
--- code
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;
import java.util.function.UnaryOperator;
public class Ex2_Memoize {

    static <T> UnaryOperator<T> twice(UnaryOperator<T> f) {
        //>> return f; // TODO
        return x -> f.apply(f.apply(x));
        //<<
    }

    static <T, R> Function<T, R> memoize(Function<T, R> f) {
        //>> return f; // TODO
        Map<T, R> cache = new HashMap<>();
        return x -> cache.computeIfAbsent(x, f);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static int calls = 0;

    static int slowSquare(int x) {
        calls++;
        return x * x;
    }

    public static void main(String[] args) {
        Check.equal("add 3 twice", 16, () -> twice((Integer x) -> x + 3).apply(10));
        Check.equal("shout twice", "hi!!", () -> twice((String s) -> s + "!").apply("hi"));
        Function<Integer, Integer> fast = memoize(Ex2_Memoize::slowSquare);
        Check.equal("the result is right", 81, () -> fast.apply(9));
        Check.equal("and again", 81, () -> fast.apply(9));
        Check.equal("slowSquare ran only once", 1, () -> calls);
        Check.equal("a new input runs it again", 2, () -> { fast.apply(5); return calls; });
        Check.done();
    }
}

@@@ m22_streams | Streams | Describe what you want from a collection, step by step.
## From loop to pipeline

```java
record Sale(String city, String item, int amount) {}
List<Sale> sales = List.of(
        new Sale("Manila", "pen", 30), new Sale("Cebu", "book", 200),
        new Sale("Manila", "book", 250), new Sale("Davao", "pen", 20));

List<String> bigCities = sales.stream()
        .filter(s -> s.amount() >= 100)   // keep some
        .map(Sale::city)                  // change each
        .sorted()                         // order them
        .toList();                        // collect the result
System.out.println(bigCities);
```
```out
[Cebu, Manila]
```

A stream has three parts: a **source**, any number of **intermediate** steps that return another stream, and one **terminal** step that produces the result.

## Common steps

| Intermediate | Does |
|---|---|
| `filter(test)` | Keeps what passes |
| `map(f)` | Changes each item |
| `flatMap(f)` | Each item becomes several, all in one stream |
| `distinct()`, `sorted(cmp)` | Removes duplicates, orders |
| `limit(n)`, `skip(n)` | Takes or skips the first n |

| Terminal | Gives |
|---|---|
| `toList()` | An unmodifiable list |
| `count()` | How many |
| `anyMatch`, `allMatch`, `noneMatch` | A boolean |
| `findFirst()`, `min(cmp)`, `max(cmp)` | An `Optional` (lesson 23) |
| `reduce(start, op)` | One combined value |
| `collect(...)` | Almost anything |

For numbers, use `mapToInt` to get an `IntStream` with `sum()`, `average()` and `max()`:

```java
System.out.println(IntStream.rangeClosed(1, 5).map(n -> n * n).sum());
System.out.println(Stream.of("a b", "c d").flatMap(s -> Stream.of(s.split(" "))).toList());
System.out.println(Stream.of("x", "y").collect(Collectors.joining("-", "[", "]")));
```
```out
55
[a, b, c, d]
[x-y]
```

## Grouping

`groupingBy` replaces the map-of-lists loop from lesson 19. A second collector says what to do with each group.

```java
List<String> words = List.of("kiwi", "fig", "plum", "pear", "date", "nut");
Map<Integer, List<String>> byLength = words.stream()
        .collect(Collectors.groupingBy(String::length));
Map<Integer, Long> howMany = words.stream()
        .collect(Collectors.groupingBy(String::length, Collectors.counting()));
Map<Boolean, List<String>> hasI = words.stream()
        .collect(Collectors.partitioningBy(w -> w.contains("i")));
System.out.println(byLength);
System.out.println(howMany);
System.out.println(hasI);
```
```out
{3=[fig, nut], 4=[kiwi, plum, pear, date]}
{3=2, 4=4}
{false=[plum, pear, date, nut], true=[kiwi, fig]}
```

## Streams are lazy

:::quiz
What does this print?
```java
List<Integer> r = Stream.of(1, 2, 3, 4, 5)
        .filter(n -> { System.out.print("f" + n + " "); return n % 2 == 0; })
        .map(n -> { System.out.print("m" + n + " "); return n * 10; })
        .limit(1)
        .toList();
System.out.println(r);
```
:::answer
```out
f1 f2 m2 [20]
```
Items travel through the pipeline **one at a time**, not step by step. As soon as `limit(1)` has its item, everything stops, so 3, 4 and 5 are never looked at. And if you leave out the terminal step, nothing runs at all.
:::

## Good manners

- A stream can be used **once**. Using it again throws `IllegalStateException`
- Do not change outside variables from inside `map` or `filter`. Return a result instead
- `parallelStream()` is rarely faster for small jobs. Measure before using it
- A plain loop is fine. Use a stream when it reads more clearly

> `Collectors.toMap` throws an exception on duplicate keys. Give it a third argument that says how to combine them: `toMap(Sale::city, Sale::amount, Integer::sum)`.

=== Ex1_Pipelines | First pipelines | 1
Use a stream for each. No loops.

- `shout(names)`: upper case, sorted, without duplicates
- `sumOfSquaresOfOdds(nums)`: `1, 2, 3` gives `1 + 9 = 10`
- `initials(names)`: `["ana", "ben"]` gives `"A.B."`
--- hint
`mapToInt(n -> n * n).sum()` gives an int. For the initials, map each name to its first letter plus a dot, then use `Collectors.joining()`.
--- code
import java.util.List;
import java.util.stream.Collectors;
public class Ex1_Pipelines {

    static List<String> shout(List<String> names) {
        //>> return names; // TODO
        return names.stream().map(String::toUpperCase).distinct().sorted().toList();
        //<<
    }

    static int sumOfSquaresOfOdds(List<Integer> nums) {
        //>> return 0; // TODO
        return nums.stream().filter(n -> n % 2 != 0).mapToInt(n -> n * n).sum();
        //<<
    }

    static String initials(List<String> names) {
        //>> return ""; // TODO
        return names.stream()
                .map(n -> n.substring(0, 1).toUpperCase() + ".")
                .collect(Collectors.joining());
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("shout", List.of("ANA", "BEN"), () -> shout(List.of("ben", "Ana", "ana")));
        Check.equal("squares of odds", 10, () -> sumOfSquaresOfOdds(List.of(1, 2, 3)));
        Check.equal("negative odds count too", 9, () -> sumOfSquaresOfOdds(List.of(-3, 2)));
        Check.equal("initials", "A.B.", () -> initials(List.of("ana", "ben")));
        Check.done();
    }
}

=== Ex2_Orders | Sales report | 2
Each `Order` has a customer, a category and a total.

- `totalByCustomer(orders)`: a map from customer to the sum of their totals
- `biggest(orders)`: the customer of the order with the highest total, or `"nobody"` when there are no orders
- `categories(orders, customer)`: the different categories this customer bought, sorted
--- hint
`Collectors.groupingBy(Order::customer, Collectors.summingInt(Order::total))` builds the first map. `max(...)` returns an Optional, so finish with `.map(Order::customer).orElse("nobody")`.
--- code
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
public class Ex2_Orders {

    record Order(String customer, String category, int total) {}

    static Map<String, Integer> totalByCustomer(List<Order> orders) {
        //>> return Map.of(); // TODO
        return orders.stream()
                .collect(Collectors.groupingBy(Order::customer, Collectors.summingInt(Order::total)));
        //<<
    }

    static String biggest(List<Order> orders) {
        //>> return ""; // TODO
        return orders.stream()
                .max(Comparator.comparingInt(Order::total))
                .map(Order::customer)
                .orElse("nobody");
        //<<
    }

    static List<String> categories(List<Order> orders, String customer) {
        //>> return List.of(); // TODO
        return orders.stream()
                .filter(o -> o.customer().equals(customer))
                .map(Order::category)
                .distinct()
                .sorted()
                .toList();
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Order> o = List.of(new Order("ana", "toys", 100), new Order("ben", "food", 300),
                new Order("ana", "food", 250), new Order("ana", "toys", 10));
        Check.equal("totals", Map.of("ana", 360, "ben", 300), () -> totalByCustomer(o));
        Check.equal("biggest order", "ben", () -> biggest(o));
        Check.equal("no orders", "nobody", () -> biggest(List.of()));
        Check.equal("Ana's categories", List.of("food", "toys"), () -> categories(o, "ana"));
        Check.done();
    }
}

=== Ex3_TopWords | The top words | 3
`topWords(text, n)` returns the n most common words as `"word=count"`, most frequent first, with ties in alphabetical order. Ignore case and everything that is not a letter a to z.

`topWords("It is what it is, it is!", 2)` gives `[is=3, it=3]`.
--- hint
Split with `text.toLowerCase().split("[^a-z]+")` and filter out blanks. Group with `counting()`. Then stream over `entrySet()` and sort by value reversed, then by key. If the types get confusing, write the comparator with `Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey())`.
--- code
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
public class Ex3_TopWords {

    static List<String> topWords(String text, int n) {
        //>> return List.of(); // TODO
        Map<String, Long> counts = Arrays.stream(text.toLowerCase().split("[^a-z]+"))
                .filter(w -> !w.isBlank())
                .collect(Collectors.groupingBy(w -> w, Collectors.counting()));
        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(n)
                .map(e -> e.getKey() + "=" + e.getValue())
                .toList();
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("top 2", List.of("is=3", "it=3"), () -> topWords("It is what it is, it is!", 2));
        Check.equal("more than there are", List.of("b=2", "a=1"), () -> topWords("...b, a; B?", 10));
        Check.equal("no words", List.of(), () -> topWords("123 !!", 3));
        Check.done();
    }
}

@@@ m23_optional | Optional, dates and time | Make "nothing found" visible, and handle dates without pain.
## Optional

A method that returns null hides the fact that there may be no answer. `Optional<T>` puts it in the return type.

```java
List<String> names = List.of("Ana", "Ben");
Optional<String> hit = names.stream().filter(n -> n.startsWith("B")).findFirst();
Optional<String> miss = names.stream().filter(n -> n.startsWith("Z")).findFirst();

System.out.println(hit.map(String::toUpperCase).orElse("nobody"));
System.out.println(miss.map(String::toUpperCase).orElse("nobody"));
hit.ifPresent(n -> System.out.println("Found " + n));
System.out.println(miss.isPresent());
```
```out
BEN
nobody
Found Ben
false
```

`map` runs only when there is a value, so you can chain steps without a single null check. Use `flatMap` when the step itself returns an Optional.

:::quiz
Both lines give a user. What is the difference?
```java x
User a = find(id).orElse(createGuest());
User b = find(id).orElseGet(() -> createGuest());
```
:::answer
In the first line `createGuest()` **always** runs, even when a user was found, because Java works out arguments before the call. In the second line it runs only when needed. Use `orElseGet` when creating the fallback is slow or has side effects.
:::

Use Optional for **return types**. Do not use it for fields or parameters, and do not call `get()` without checking. `orElseThrow()` says more clearly what you mean.

## Dates and times

The `java.time` package has one class for each idea:

| Class | Holds | Example |
|---|---|---|
| `LocalDate` | A date | A birthday |
| `LocalTime` | A time of day | Opening hours |
| `LocalDateTime` | Both, no time zone | A local event |
| `ZonedDateTime` | Both, with a time zone | An international meeting |
| `Instant` | An exact moment | A log entry |
| `Duration` | An amount in seconds | How long something took |
| `Period` | Years, months, days | An age |

```java
LocalDate d = LocalDate.of(2024, 1, 31);
System.out.println(d.plusMonths(1));
System.out.println(d.getDayOfWeek() + " " + d.isLeapYear());
System.out.println(ChronoUnit.DAYS.between(d, LocalDate.of(2024, 12, 25)));
System.out.println(Period.between(LocalDate.of(2005, 6, 15), LocalDate.of(2024, 6, 14)).getYears());
System.out.println(Duration.ofMinutes(135).toHours() + "h " + Duration.ofMinutes(135).toMinutesPart() + "m");
```
```out
2024-02-29
WEDNESDAY true
329
18
2h 15m
```

`plusMonths` handles month ends for you. These objects never change, so `d.plusDays(1)` alone does nothing. Keep the result. Compare with `isBefore`, `isAfter` and `equals`.

## Reading and writing dates

```java
DateTimeFormatter f = DateTimeFormatter.ofPattern("dd/MM/yyyy");
LocalDate d = LocalDate.parse("25/12/2024", f);
System.out.println(d);
System.out.println(d.format(DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US)));
ZonedDateTime manila = ZonedDateTime.of(2024, 12, 25, 9, 0, 0, 0, ZoneId.of("Asia/Manila"));
System.out.println(manila.withZoneSameInstant(ZoneId.of("Europe/London")).toLocalTime());
```
```out
2024-12-25
Dec 25, 2024
01:00
```

In patterns, `MM` is the month and `mm` is the minutes. Mixing them up is a very common bug.

> Avoid the old `Date` and `Calendar` classes. Store exact moments as `Instant`, and turn them into local time only when you show them.

=== Ex1_Lookup | Chain without null checks | 2
`Repo` finds a user by id, and a user may or may not have an email.

- `emailDomain(repo, id)` returns the part after `@` in lower case, or `"unknown"` when the user or the email is missing
- `require(repo, id)` returns the user's name or throws `NoSuchElementException` with the message `"No user 9"`

Write each as one chain: no `if`, no `isPresent()`, no `get()`.
--- hint
`User::email` returns an Optional, so use `flatMap` for that step and `map` for the text steps. `orElseThrow(() -> new NoSuchElementException("No user " + id))` covers the second one.
--- code
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;
public class Ex1_Lookup {

    record User(String name, Optional<String> email) {}

    static class Repo {
        private final Map<Integer, User> users = Map.of(
                1, new User("Ana", Optional.of("ana@Mail.com")),
                2, new User("Ben", Optional.empty()));

        Optional<User> find(int id) {
            return Optional.ofNullable(users.get(id));
        }
    }

    static String emailDomain(Repo repo, int id) {
        //>> return ""; // TODO
        return repo.find(id)
                .flatMap(User::email)
                .map(e -> e.substring(e.indexOf('@') + 1).toLowerCase())
                .orElse("unknown");
        //<<
    }

    static String require(Repo repo, int id) {
        //>> return ""; // TODO
        return repo.find(id)
                .map(User::name)
                .orElseThrow(() -> new NoSuchElementException("No user " + id));
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Repo repo = new Repo();
        Check.equal("Ana's domain", "mail.com", () -> emailDomain(repo, 1));
        Check.equal("Ben has no email", "unknown", () -> emailDomain(repo, 2));
        Check.equal("nobody has id 9", "unknown", () -> emailDomain(repo, 9));
        Check.equal("require finds Ben", "Ben", () -> require(repo, 2));
        Check.throwsA("require id 9", NoSuchElementException.class, () -> require(repo, 9));
        Check.done();
    }
}

=== Ex2_Dates | Library due dates | 2
- `ageOn(birthday, day)` returns the age in full years
- `dueDate(borrowed)` is 14 days later. If that is a Saturday or Sunday, move it to the next Monday
- `fine(due, returned)` is 5 per day late, and 0 when it is not late
- `pretty(date)` gives text like `"Mar 5, 2025"`
--- hint
`Period.between(a, b).getYears()` handles birthdays that have not happened yet. For the weekend, `getDayOfWeek()` works with `switch`: `case SATURDAY -> due.plusDays(2);`.
--- code
import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
public class Ex2_Dates {

    static int ageOn(LocalDate birthday, LocalDate day) {
        //>> return 0; // TODO
        return Period.between(birthday, day).getYears();
        //<<
    }

    static LocalDate dueDate(LocalDate borrowed) {
        //>> return borrowed; // TODO
        LocalDate due = borrowed.plusDays(14);
        return switch (due.getDayOfWeek()) {
            case SATURDAY -> due.plusDays(2);
            case SUNDAY -> due.plusDays(1);
            default -> due;
        };
        //<<
    }

    static long fine(LocalDate due, LocalDate returned) {
        //>> return 0; // TODO
        return Math.max(0, ChronoUnit.DAYS.between(due, returned)) * 5;
        //<<
    }

    static String pretty(LocalDate date) {
        //>> return date.toString(); // TODO
        return date.format(DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US));
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        LocalDate born = LocalDate.of(2005, 6, 15);
        Check.equal("the day before the birthday", 18, () -> ageOn(born, LocalDate.of(2024, 6, 14)));
        Check.equal("on the birthday", 19, () -> ageOn(born, LocalDate.of(2024, 6, 15)));
        Check.equal("due on a weekday", LocalDate.of(2025, 3, 19), () -> dueDate(LocalDate.of(2025, 3, 5)));
        Check.equal("Saturday moves to Monday", LocalDate.of(2025, 3, 17), () -> dueDate(LocalDate.of(2025, 3, 1)));
        Check.equal("3 days late", 15L, () -> fine(LocalDate.of(2025, 2, 27), LocalDate.of(2025, 3, 2)));
        Check.equal("early", 0L, () -> fine(LocalDate.of(2025, 3, 2), LocalDate.of(2025, 3, 1)));
        Check.equal("pretty", "Mar 5, 2025", () -> pretty(LocalDate.of(2025, 3, 5)));
        Check.done();
    }
}

@@@ m24_files | Files and data | Save and load data so your program remembers things.
## Small files in one line

```java
Path file = Files.createTempFile("notes", ".txt");
Files.writeString(file, "first\nsecond\n");
Files.writeString(file, "third\n", StandardOpenOption.APPEND);
System.out.println(Files.readAllLines(file));
System.out.println(Files.exists(file) + " " + Files.size(file) + " bytes");
Files.delete(file);
```
```out
[first, second, third]
true 19 bytes
```

`Path` is a location. `Files` does the work. They live in `java.nio.file`. Most of these methods throw `IOException`, a checked exception, because disks fill up and files disappear.

`Path.of("data", "scores.csv")` puts in the right separator for the computer. A **relative** path starts from the folder where the program was started, not from the folder of your `.java` file. In VS Code that is the folder you opened. When a file is "not found", print `Path.of("").toAbsolutePath()` to see where you are.

## Big files, line by line

`readAllLines` loads everything into memory. For big files, read one line at a time. Close the reader with try-with-resources:

```java
Path file = Files.createTempFile("log", ".txt");
Files.write(file, List.of("INFO start", "ERROR disk", "INFO ok", "ERROR net"));

try (BufferedReader in = Files.newBufferedReader(file)) {
    String line;
    int n = 0;
    while ((line = in.readLine()) != null) {   // null means the end
        n++;
        if (line.startsWith("ERROR")) System.out.println(n + ": " + line);
    }
}
try (Stream<String> lines = Files.lines(file)) {
    System.out.println(lines.filter(l -> l.startsWith("ERROR")).count());
}
Files.delete(file);
```
```out
2: ERROR disk
4: ERROR net
2
```

## Text and bytes

Files hold only bytes. A **charset** says how bytes become characters.

:::quiz
How many characters, and how many bytes?
```java
String s = "Niño";
System.out.println(s.length() + " " + s.getBytes(StandardCharsets.UTF_8).length);
```
:::answer
```out
4 5
```
In UTF-8, plain English letters take 1 byte and `ñ` takes 2. If one program writes UTF-8 and another reads it with a different charset, you see text like `NiÃ±o`. Use UTF-8 everywhere. `Files` uses it by default.
:::

For images and other non-text data, use `Files.readAllBytes`, or `InputStream` and `OutputStream` for large files. Readers and Writers handle characters, and Streams here handle bytes. (These I/O streams have nothing to do with the streams in lesson 22.)

## Simple formats

- **CSV**: one record per line, values split by commas. Fine for simple data, but values that contain commas need quotes
- **JSON**: the standard for web services. Java has no JSON parser built in, so projects use a library such as Jackson or Gson
- **Properties**: `key=value` lines for settings, read with `java.util.Properties`

> Treat file contents as untrusted. People edit files by hand, so expect missing values, blank lines and letters where numbers should be, and decide what to do about each.

=== Ex1_Csv | Read and write CSV | 2
Products are stored one per line as `name,price,quantity`.

- `save(file, products)` writes one line per product
- `load(file)` reads them back. Skip blank lines, and skip broken lines (not 3 parts, or a number that is not a number)
--- hint
`line.split(",", -1)` keeps empty parts at the end, so `"pen,5,"` has 3 parts. Put the try-catch around one line at a time so that one bad line does not lose the rest.
--- code
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
public class Ex1_Csv {

    record Product(String name, double price, int quantity) {}

    static void save(Path file, List<Product> products) throws IOException {
        //>> // TODO
        List<String> lines = new ArrayList<>();
        for (Product p : products) lines.add(p.name() + "," + p.price() + "," + p.quantity());
        Files.write(file, lines);
        //<<
    }

    static List<Product> load(Path file) throws IOException {
        //>> return new ArrayList<>(); // TODO
        List<Product> result = new ArrayList<>();
        for (String line : Files.readAllLines(file)) {
            String[] parts = line.split(",", -1);
            if (parts.length != 3) continue;
            try {
                result.add(new Product(parts[0], Double.parseDouble(parts[1]), Integer.parseInt(parts[2])));
            } catch (NumberFormatException e) {
                System.out.println("Skipped: " + line);
            }
        }
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("products", ".csv");
        List<Product> items = List.of(new Product("pen", 12.5, 100), new Product("book", 250, 7));
        Check.equal("saved lines", List.of("pen,12.5,100", "book,250.0,7"), () -> {
            save(file, items);
            return Files.readAllLines(file);
        });
        Check.equal("save, then load", items, () -> { save(file, items); return load(file); });
        Check.equal("bad lines are skipped", List.of(new Product("cup", 80, 3)), () -> {
            Files.writeString(file, "\ncup,80,3\nbroken line\nmug,cheap,1\nbag,5,\n");
            return load(file);
        });
        Files.deleteIfExists(file);
        Check.done();
    }
}

=== Ex2_Tree | Explore folders | 3
- `countByExtension(dir)` counts files in dir and all its subfolders by extension: `{java=2, txt=1}`. Files without a dot count as `"none"`
- `find(dir, text)` returns the names of all files containing the text, sorted by name

`Files.walk(dir)` returns a stream of everything inside. Folders are included, so filter them out, and close the stream.
--- hint
`try (Stream<Path> paths = Files.walk(dir)) { ... }` closes it. Inside a lambda you cannot let `IOException` escape, so a plain loop over `paths.filter(Files::isRegularFile).toList()` is simpler for `find`.
--- code
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Stream;
public class Ex2_Tree {

    static Map<String, Integer> countByExtension(Path dir) throws IOException {
        //>> return new TreeMap<>(); // TODO
        Map<String, Integer> counts = new TreeMap<>();
        for (Path p : filesIn(dir)) {
            String name = p.getFileName().toString();
            int dot = name.lastIndexOf('.');
            counts.merge(dot < 0 ? "none" : name.substring(dot + 1), 1, Integer::sum);
        }
        return counts;
        //<<
    }

    static List<String> find(Path dir, String text) throws IOException {
        //>> return new ArrayList<>(); // TODO
        List<String> names = new ArrayList<>();
        for (Path p : filesIn(dir)) {
            if (Files.readString(p).contains(text)) names.add(p.getFileName().toString());
        }
        names.sort(null);
        return names;
        //<<
    }
    //>>

    static List<Path> filesIn(Path dir) throws IOException {
        try (Stream<Path> paths = Files.walk(dir)) {
            return paths.filter(Files::isRegularFile).toList();
        }
    }
    //<<

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("tree");
        Path sub = Files.createDirectories(dir.resolve("a").resolve("b"));
        Files.writeString(dir.resolve("Main.java"), "class Main {}");
        Files.writeString(sub.resolve("App.java"), "class App { TODO }");
        Files.writeString(sub.resolve("notes.txt"), "TODO: sleep");
        Files.writeString(dir.resolve("README"), "hello");
        Check.equal("count by extension", Map.of("java", 2, "txt", 1, "none", 1), () -> countByExtension(dir));
        Check.equal("files with TODO", List.of("App.java", "notes.txt"), () -> find(dir, "TODO"));
        Check.equal("no match", List.of(), () -> find(dir, "banana"));
        Check.done();
    }
}
