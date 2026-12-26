PART Foundations

@@@ m01_start | Your first program | What happens between pressing Run and seeing text on the screen.
## A complete Java program

```java top
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```
```out
Hello, Java!
```

Read it from the outside in:

- `public class Hello` declares a **class**. All Java code lives inside a class. A public class must be in a file with the same name, so this one goes in `Hello.java`.
- `public static void main(String[] args)` is the **entry point**. Java looks for exactly this method and starts there.
- `System.out.println(...)` prints a line of text. The text in double quotes is a **String**.
- Every statement ends with `;`. Every `{` needs a matching `}`.

## What Run really does

1. **You write** `Hello.java`, which is plain text.
2. **The compiler** (`javac`) checks it for mistakes and turns it into `Hello.class`, which holds **bytecode**. Bytecode is a set of instructions for an imaginary computer.
3. **The JVM** (`java`), the Java Virtual Machine, reads the bytecode and runs it on your real computer.

This is why the same `.class` file runs on Windows, Mac and Linux: each has its own JVM, and the bytecode stays the same.

| Name | What it is |
|---|---|
| JVM | The program that runs bytecode |
| JRE | The JVM plus the standard library |
| JDK | The JRE plus the compiler and tools. Developers need this one |

It also explains the two kinds of errors you will meet. A **compile error** means the compiler refused your code, so nothing ran. A **runtime error** means the program started and then failed.

## Printing

`println` ends the line. `print` does not. Inside a string, `\n` is a new line, `\t` is a tab, `\"` is a quote and `\\` is one backslash.

```java
System.out.print("A");
System.out.print("B");
System.out.println("C");
System.out.println("1\n2");
System.out.println("She said \"hi\"");
```
```out
ABC
1
2
She said "hi"
```

## Comments

```java
// A comment for people. The compiler skips it.
/* This kind can
   cover several lines. */
System.out.println("Only this runs");
```
```out
Only this runs
```

:::quiz
Without running it, what does this print?
```java
System.out.println("2" + 3);
System.out.println(2 + 3);
System.out.println("Sum: " + 2 + 3);
```
:::answer
```out
23
5
Sum: 23
```
`+` adds numbers, but if either side is a String it joins text. Java works left to right, so `"Sum: " + 2` becomes text first, and then `3` is joined to it. Write `"Sum: " + (2 + 3)` to get 5.
:::

## Newer, shorter programs

From Java 25 you may leave out the class and write only `void main() { IO.println("Hi"); }`. It is handy for tiny experiments. This course uses the full form, because that is what you will see in jobs, school and existing code.

> Java is case sensitive. `system.out.println` and `string` do not work. It must be `System` and `String`.

=== Ex1_Hello | Say hello | 1
Make `greet` print exactly these two lines:

```out
Hello, Java!
I am learning.
```
--- hint
Use two `System.out.println` statements. Capital letters and punctuation have to match.
--- code
public class Ex1_Hello {

    static void greet() {
        //>> // TODO: print the two lines
        System.out.println("Hello, Java!");
        System.out.println("I am learning.");
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("greet() prints both lines", "Hello, Java!\nI am learning.", () -> greet());
        Check.done();
    }
}

=== Ex2_Box | Draw with text | 1
Make `drawBox` print this shape, and make `quote` print the line with its quotes and backslash.

```out
+---+
|   |
+---+
```

`quote` prints: `Path: "C:\java"`
--- hint
To print a `"` inside a string, write `\"`. To print one `\`, write `\\`.
--- code
public class Ex2_Box {

    static void drawBox() {
        //>> // TODO: three println statements
        System.out.println("+---+");
        System.out.println("|   |");
        System.out.println("+---+");
        //<<
    }

    static void quote() {
        //>> // TODO: print the path line
        System.out.println("Path: \"C:\\java\"");
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("drawBox() prints the box", "+---+\n|   |\n+---+", () -> drawBox());
        Check.prints("quote() prints quotes and a backslash", "Path: \"C:\\java\"", () -> quote());
        Check.done();
    }
}

@@@ m02_variables | Variables and types | Store values, pick the right type, and avoid losing data when converting.
## A variable is a named box with a type

```java
int age = 19;             // declare and give a value
age = age + 1;            // change it later
final double PI = 3.14159; // final: can never change
String name = "Ana";
System.out.println(name + " is " + age);
```
```out
Ana is 20
```

Java is **statically typed**: the type is fixed when you declare the variable, and the compiler rejects `age = "twenty"`. Mistakes show up before the program runs.

## The eight primitive types

| Type | Holds | Example |
|---|---|---|
| `int` | Whole numbers to about ±2.1 billion | `42` |
| `long` | Much larger whole numbers | `9_000_000_000L` |
| `double` | Decimals, about 15 digits | `3.75` |
| `boolean` | `true` or `false` | `true` |
| `char` | One character, in single quotes | `'A'` |
| `byte` | -128 to 127 | `(byte) 10` |
| `short` | -32,768 to 32,767 | `(short) 500` |
| `float` | Decimals, about 7 digits | `1.5f` |

Use `int`, `double`, `boolean` and `String` by default. Use `long` when numbers can pass 2 billion. `String` is not a primitive. It is an **object**, and lesson 10 shows why that matters.

## Converting between number types

Going to a bigger type is automatic. Going to a smaller one can lose data, so you must ask for it with a **cast**.

```java
int i = 7;
double d = i;          // automatic
int back = (int) 9.99; // cast: cuts off the decimals, does not round
long rounded = Math.round(9.99);
System.out.println(d + " " + back + " " + rounded);
```
```out
7.0 9 10
```

## Overflow

An `int` has 32 bits. Going past the maximum wraps around to the minimum, with **no error**.

```java
int max = Integer.MAX_VALUE;
System.out.println(max);
System.out.println(max + 1);
System.out.println(max + 1L);
```
```out
2147483647
-2147483648
2147483648
```

In the last line, `1L` is a `long`, so the addition is done as `long` and has room. When overflow would be a bug, use `Math.addExact(a, b)`, which throws an error instead.

:::quiz
What does this print?
```java
long a = 1_000_000 * 1_000_000;
long b = 1_000_000L * 1_000_000;
System.out.println(a == b);
```
:::answer
```out
false
```
In the first line both numbers are `int`, so the multiplication overflows **before** the result is stored in the `long`. The type on the left does not change how the right side is calculated.
:::

## char is a number

Each character has a number, called its Unicode value. `'A'` is 65 and `'a'` is 97.

```java
char c = 'A';
System.out.println(c + 1);
System.out.println((char) (c + 1));
System.out.println('7' - '0');
```
```out
66
B
7
```

`'7' - '0'` is the standard way to turn a digit character into its number.

## var

`var total = 10;` lets the compiler work out the type. The variable is still an `int` forever. Use it when the type is obvious from the right side.

> A local variable has no default value. Using one before you give it a value is a compile error.

=== Ex1_Convert | Convert and cut | 1
Finish the three methods.

- `toCelsius(f)` returns `(f - 32) * 5 / 9` as a double
- `wholePart(d)` returns the number without its decimals: `9.99` gives `9`
- `nextLetter(c)` returns the following letter: `'a'` gives `'b'`
--- hint
`c + 1` gives an `int`, so cast the result back with `(char)`.
--- code
public class Ex1_Convert {

    static double toCelsius(double f) {
        //>> return 0; // TODO
        return (f - 32) * 5 / 9;
        //<<
    }

    static int wholePart(double d) {
        //>> return 0; // TODO
        return (int) d;
        //<<
    }

    static char nextLetter(char c) {
        //>> return '?'; // TODO
        return (char) (c + 1);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("212 F is 100 C", 100.0, () -> toCelsius(212));
        Check.equal("98.6 F is 37 C", 37.0, () -> toCelsius(98.6));
        Check.equal("wholePart(9.99)", 9, () -> wholePart(9.99));
        Check.equal("nextLetter('a')", 'b', () -> nextLetter('a'));
        Check.done();
    }
}

=== Ex2_Overflow | Fix the overflow bug | 2
A video site counts total views as videos times views per video. The current code gives a wrong, even negative, answer for big numbers. Fix `totalViews` so it is correct.

Then finish `digitValue`: `'7'` gives the number `7`.
--- hint
Which type is `videos * viewsEach` calculated in? Make one side a `long` **before** multiplying.
--- code
public class Ex2_Overflow {

    static long totalViews(int videos, int viewsEach) {
        //>> return videos * viewsEach; // TODO: this overflows
        return (long) videos * viewsEach;
        //<<
    }

    static int digitValue(char digit) {
        //>> return digit; // TODO
        return digit - '0';
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("3 * 10", 30L, () -> totalViews(3, 10));
        Check.equal("50,000 * 100,000", 5_000_000_000L, () -> totalViews(50_000, 100_000));
        Check.equal("digitValue('7')", 7, () -> digitValue('7'));
        Check.equal("digitValue('0')", 0, () -> digitValue('0'));
        Check.done();
    }
}

@@@ m03_operators | Operators and math | Division, remainders and the traps that give almost-right answers.
## Integer division drops the remainder

```java
System.out.println(7 / 2);
System.out.println(7 % 2);
System.out.println(7 / 2.0);
System.out.println((double) 7 / 2);
System.out.println(-7 / 2 + " " + -7 % 2);
```
```out
3
1
3.5
3.5
-3 -1
```

If both sides are `int`, the result is an `int`. Make one side a `double` to keep the decimals. `%` gives the **remainder**, and it is more useful than it looks:

- `n % 2 == 0` is true when n is even
- `n % 10` is the last digit, and `n / 10` removes the last digit
- `seconds / 60` is whole minutes, and `seconds % 60` is what is left
- `(i + 1) % size` steps forward and wraps back to 0

## Shortcuts

`x += 5` means `x = x + 5`. The same works for `-=`, `*=`, `/=` and `%=`. `x++` adds one.

```java
int x = 5;
int a = x++;  // use x first, then add one
int b = ++x;  // add one first, then use x
System.out.println(a + " " + b + " " + x);
```
```out
5 7 7
```

Put `x++` on its own line and you never need to think about this difference.

## Comparing and combining

Comparisons (`==`, `!=`, `<`, `<=`, `>`, `>=`) give a `boolean`. Combine them with `&&` (and), `||` (or) and `!` (not).

`&&` and `||` **short-circuit**: if the left side already decides the answer, the right side never runs. That makes guards like this safe:

```java
int people = 0, cookies = 10;
boolean enough = people != 0 && cookies / people >= 2;
System.out.println(enough);
```
```out
false
```

Without the guard, `cookies / people` would throw `ArithmeticException: / by zero`.

## Order of operations

First `*` `/` `%`, then `+` `-`, then comparisons, then `&&`, then `||`, and assignment last. When in doubt, add parentheses for the reader.

## Decimals are not exact

:::quiz
True or false?
```java
System.out.println(0.1 + 0.2 == 0.3);
System.out.println(0.1 + 0.2);
```
:::answer
```out
false
0.30000000000000004
```
A `double` stores numbers in base 2, and 0.1 has no exact base-2 form, just as 1/3 has no exact decimal form. So compare doubles with a tolerance: `Math.abs(a - b) < 0.000001`. For money, count in centavos with `long`, or use `BigDecimal`.
:::

## The Math class

```java
System.out.println(Math.max(3, 9) + " " + Math.abs(-4));
System.out.println(Math.pow(2, 10) + " " + Math.sqrt(81));
System.out.println(Math.ceil(4.1) + " " + Math.floor(4.9) + " " + Math.round(4.5));
System.out.println(Math.floorMod(-1, 7));
```
```out
9 4
1024.0 9.0
5.0 4.0 5
6
```

`Math.random()` gives a double from 0.0 up to but not including 1.0, so `(int) (Math.random() * 6) + 1` rolls a die.

> `Math.ceil(7 / 2)` is 3.0, not 4.0. The integer division has already thrown away the half before `ceil` sees it.

=== Ex1_Time | Split the seconds | 1
`clock(totalSeconds)` turns seconds into `h:m:s`. For example, `3725` gives `"1:2:5"`.

`average(a, b, c)` returns the exact average of three ints, decimals included.
--- hint
Hours are `total / 3600`. What is left over is `total % 3600`. Do the same again for minutes.
--- code
public class Ex1_Time {

    static String clock(int totalSeconds) {
        //>> return ""; // TODO
        int h = totalSeconds / 3600;
        int m = totalSeconds % 3600 / 60;
        int s = totalSeconds % 60;
        return h + ":" + m + ":" + s;
        //<<
    }

    static double average(int a, int b, int c) {
        //>> return (a + b + c) / 3; // TODO: why does this lose the decimals?
        return (a + b + c) / 3.0;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("clock(3725)", "1:2:5", () -> clock(3725));
        Check.equal("clock(59)", "0:0:59", () -> clock(59));
        Check.equal("clock(7200)", "2:0:0", () -> clock(7200));
        Check.equal("average(1, 2, 2)", 5 / 3.0, () -> average(1, 2, 2));
        Check.done();
    }
}

=== Ex2_Digits | Take a number apart | 2
Use only `/`, `%` and arithmetic. No strings.

- `lastDigit(n)`: `472` gives `2`
- `reverse3(n)` reverses a three-digit number: `472` gives `274`
- `pages(items, perPage)` returns how many pages are needed: 21 items at 10 per page need `3`
--- hint
The digits of n are `n / 100`, `n / 10 % 10` and `n % 10`. For pages, `(items + perPage - 1) / perPage` rounds up with integers only.
--- code
public class Ex2_Digits {

    static int lastDigit(int n) {
        //>> return 0; // TODO
        return n % 10;
        //<<
    }

    static int reverse3(int n) {
        //>> return 0; // TODO
        return n % 10 * 100 + n / 10 % 10 * 10 + n / 100;
        //<<
    }

    static int pages(int items, int perPage) {
        //>> return items / perPage; // TODO: this rounds down
        return (items + perPage - 1) / perPage;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("lastDigit(472)", 2, () -> lastDigit(472));
        Check.equal("reverse3(472)", 274, () -> reverse3(472));
        Check.equal("reverse3(100)", 1, () -> reverse3(100));
        Check.equal("pages(21, 10)", 3, () -> pages(21, 10));
        Check.equal("pages(20, 10)", 2, () -> pages(20, 10));
        Check.equal("pages(0, 10)", 0, () -> pages(0, 10));
        Check.done();
    }
}

@@@ m04_strings | Strings | Work with text, and learn why == is the wrong way to compare it.
## Strings are objects with methods

```java
String s = "Hello, Java";
System.out.println(s.length());
System.out.println(s.charAt(0));
System.out.println(s.substring(7));
System.out.println(s.substring(0, 5));
System.out.println(s.indexOf("Java"));
System.out.println(s.toUpperCase().replace("L", "_"));
```
```out
11
H
Java
Hello
7
HE__O, JAVA
```

Positions start at **0**, so the last character is at `length() - 1`. In `substring(start, end)` the end is **not** included, which means the result has `end - start` characters.

More you will use often: `contains`, `startsWith`, `endsWith`, `strip` (removes spaces at both ends), `isBlank`, `split`, `repeat` and `equalsIgnoreCase`.

```java
String line = "red, green, blue";
String[] parts = line.split(", ");
System.out.println(parts.length + " " + parts[1]);
System.out.println(String.join("|", parts));
System.out.println("-".repeat(5));
```
```out
3 green
red|green|blue
-----
```

## Strings never change

No method changes a String. Each one returns a **new** String. This is called being **immutable**.

:::quiz
What does this print?
```java
String name = "ana";
name.toUpperCase();
System.out.println(name);
```
:::answer
```out
ana
```
`toUpperCase()` made a new String and we threw it away. To keep it, write `name = name.toUpperCase();`.
:::

## Compare with equals, not ==

```java
String a = "java";
String b = "ja";
b = b + "va";
System.out.println(a == b);
System.out.println(a.equals(b));
```
```out
false
true
```

`==` asks "are these the **same object** in memory?" `equals` asks "do they hold the **same text**?" You nearly always want `equals`. The confusing part is that `==` sometimes seems to work, because Java reuses identical string literals. Do not rely on it.

If a variable might be `null` (no object at all), put the known text first: `"yes".equals(answer)` is safe, while `answer.equals("yes")` crashes on null.

To order text, use `a.compareTo(b)`. It is negative when a comes first, zero when equal, and positive when a comes after.

## Building text in a loop

`text = text + x` copies the whole string each time. With thousands of pieces that gets very slow. `StringBuilder` is a string you can change:

```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
    sb.append(i).append(' ');
}
sb.insert(0, "Count: ");
System.out.println(sb.toString().strip());
System.out.println(new StringBuilder("stressed").reverse());
```
```out
Count: 1 2 3 4 5
desserts
```

## Text blocks and formatting

```java
String menu = """
        1. Play
        2. Quit""";
System.out.println(menu);
System.out.println("%s scored %d (%.1f%%)".formatted("Ben", 45, 90.0));
```
```out
1. Play
2. Quit
Ben scored 45 (90.0%)
```

> `charAt` returns a `char`, so compare it with single quotes and `==`: `s.charAt(0) == 'H'`. Primitives use `==`, objects use `equals`.

=== Ex1_Names | Clean up a name | 1
- `initials("Ana", "Cruz")` gives `"A.C."`
- `tidy("  aNA ")` gives `"Ana"`: no outer spaces, first letter capital, the rest small
- `sameWord(a, b)` is true when the words match, ignoring upper and lower case
--- hint
For `tidy`, call `strip()` first. Then join `substring(0, 1).toUpperCase()` and `substring(1).toLowerCase()`.
--- code
public class Ex1_Names {

    static String initials(String first, String last) {
        //>> return ""; // TODO
        return first.charAt(0) + "." + last.charAt(0) + ".";
        //<<
    }

    static String tidy(String name) {
        //>> return name; // TODO
        name = name.strip();
        return name.substring(0, 1).toUpperCase() + name.substring(1).toLowerCase();
        //<<
    }

    static boolean sameWord(String a, String b) {
        //>> return a == b; // TODO: this compares objects, not text
        return a.equalsIgnoreCase(b);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("initials(Ana, Cruz)", "A.C.", () -> initials("Ana", "Cruz"));
        Check.equal("tidy(\"  aNA \")", "Ana", () -> tidy("  aNA "));
        Check.equal("tidy(\"b\")", "B", () -> tidy("b"));
        Check.equal("Java and JAVA match", true, () -> sameWord("Java", "JAVA"));
        Check.equal("Java and Jaca differ", false, () -> sameWord("Java", "Jaca"));
        Check.done();
    }
}

=== Ex2_Palindrome | Palindromes | 2
A palindrome reads the same in both directions. Write `isPalindrome` so it ignores spaces and letter case: `"Never odd or even"` is a palindrome.

Then write `countVowels`, which counts a, e, i, o and u in either case.
--- hint
Clean the text with `replace(" ", "").toLowerCase()` and compare it with its reverse. For vowels, `"aeiou".indexOf(c) >= 0` tests one character.
--- code
public class Ex2_Palindrome {

    static boolean isPalindrome(String text) {
        //>> return false; // TODO
        String clean = text.replace(" ", "").toLowerCase();
        return new StringBuilder(clean).reverse().toString().equals(clean);
        //<<
    }

    static int countVowels(String text) {
        //>> return 0; // TODO: a for loop with charAt works well (see the StringBuilder example)
        int count = 0;
        for (int i = 0; i < text.length(); i++) {
            char c = Character.toLowerCase(text.charAt(i));
            if ("aeiou".indexOf(c) >= 0) count++;
        }
        return count;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("level", true, () -> isPalindrome("level"));
        Check.equal("Never odd or even", true, () -> isPalindrome("Never odd or even"));
        Check.equal("java", false, () -> isPalindrome("java"));
        Check.equal("vowels in Education", 5, () -> countVowels("Education"));
        Check.equal("vowels in rhythm", 0, () -> countVowels("rhythm"));
        Check.done();
    }
}

@@@ m05_input | Input and output | Read what a person types, convert it safely, and print neat columns.
## Reading from the keyboard

```java x
import java.util.Scanner;

public class Greeter {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.print("Your name: ");
        String name = in.nextLine();
        System.out.print("Your age: ");
        int age = Integer.parseInt(in.nextLine());
        System.out.println(name + ", next year you will be " + (age + 1));
    }
}
```

`import` lets you use a class from another package by its short name. `Scanner` lives in `java.util`. `String`, `Math` and `System` live in `java.lang`, which is always imported.

## The nextInt trap

`Scanner` can read numbers directly with `nextInt()`, but mixing it with `nextLine()` causes a famous bug:

:::quiz
A Scanner can read from a String too, which is great for testing. What is printed here?
```java
Scanner in = new Scanner("20\nAna\n");
int age = in.nextInt();
String name = in.nextLine();
System.out.println("[" + name + "]");
```
:::answer
```out
[]
```
`nextInt()` reads `20` but leaves the Enter behind it. `nextLine()` then reads up to that Enter and returns an empty string. The simple fix is to **always** read with `nextLine()` and convert with `Integer.parseInt`.
:::

## Turning text into numbers

```java
int n = Integer.parseInt("42");
double d = Double.parseDouble("3.5");
String back = String.valueOf(n) + d;
System.out.println(n + d);
System.out.println(back);
```
```out
45.5
423.5
```

`Integer.parseInt("abc")` throws `NumberFormatException`. So does `" 42"` with a space, so call `strip()` first. You will learn to catch errors like this in lesson 16.

## Formatted output

`System.out.printf` fills in placeholders:

| Placeholder | Means |
|---|---|
| `%d` | Whole number |
| `%s` | Text, or any object |
| `%.2f` | Decimal with 2 places, rounded |
| `%5d` | At least 5 wide, right-aligned |
| `%-10s` | At least 10 wide, left-aligned |
| `%05d` | 5 wide, filled with zeros |
| `%,d` | With thousands separators |
| `%n` | New line |

```java
System.out.printf("%-8s|%6.2f%n", "Coffee", 95.5);
System.out.printf("%-8s|%6.2f%n", "Tea", 40.0);
System.out.printf("%05d %,d%n", 42, 1234567);
```
```out
Coffee  | 95.50
Tea     | 40.00
00042 1,234,567
```

`String.format(...)` takes the same placeholders and **returns** the text instead of printing it.

> `printf("%d", 3.5)` compiles but throws an exception when it runs. The placeholder must match the type.

=== Ex1_Receipt | Print a receipt line | 1
`line(item, qty, price)` returns one receipt line:

- the item name, left-aligned, 10 wide
- the quantity, right-aligned, 3 wide
- the total (`qty * price`), right-aligned, 9 wide with 2 decimals

`line("Coffee", 2, 95.5)` gives `"Coffee      2   191.00"`.
--- hint
Put three placeholders side by side in one `String.format`: `%-10s`, `%3d` and `%9.2f`.
--- code
public class Ex1_Receipt {

    static String line(String item, int qty, double price) {
        //>> return ""; // TODO
        return String.format("%-10s%3d%9.2f", item, qty, qty * price);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("two coffees", "Coffee      2   191.00", () -> line("Coffee", 2, 95.5));
        Check.equal("ten teas", "Tea        10   400.00", () -> line("Tea", 10, 40));
        Check.done();
    }
}

=== Ex2_Calculator | A calculator that reads input | 2
`calculate(in)` reads three lines from the Scanner: a number, an operator (`+`, `-`, `*` or `/`), and another number. It returns the result as a double.

Read every line with `nextLine()`. The checks feed text into the Scanner in place of a keyboard. When they pass, uncomment the last lines in `main` and try it with your own typing.
--- hint
Read all three lines into variables first. Then use `if (op.equals("+")) return a + b;` and so on. Lesson 6 covers `if` in depth.
--- code
import java.util.Scanner;
public class Ex2_Calculator {

    static double calculate(Scanner in) {
        //>> return 0; // TODO
        double a = Double.parseDouble(in.nextLine().strip());
        String op = in.nextLine().strip();
        double b = Double.parseDouble(in.nextLine().strip());
        if (op.equals("+")) return a + b;
        if (op.equals("-")) return a - b;
        if (op.equals("*")) return a * b;
        return a / b;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("2 + 3", 5.0, () -> calculate(new Scanner("2\n+\n3\n")));
        Check.equal("10 - 4.5", 5.5, () -> calculate(new Scanner("10\n-\n4.5\n")));
        Check.equal("6 * 7", 42.0, () -> calculate(new Scanner("6\n*\n7\n")));
        Check.equal("1 / 4", 0.25, () -> calculate(new Scanner("1\n/\n4\n")));

        // Try it yourself: remove the // on the next two lines
        // System.out.println("Type a number, an operator and a number, with Enter after each:");
        // System.out.println(calculate(new Scanner(System.in)));
        Check.done();
    }
}

@@@ m06_decisions | Decisions | Choose what runs with if, else and the modern switch.
## if, else if, else

```java
int score = 82;
if (score >= 90) {
    System.out.println("A");
} else if (score >= 80) {
    System.out.println("B");
} else {
    System.out.println("C or lower");
}
```
```out
B
```

Java tests each condition from top to bottom and runs only the **first** match. That is why `score >= 80` does not need `&& score < 90`: we only get there when the first test failed. Order matters. If you tested `score >= 80` first, nobody would ever get an A.

Always write the braces. Without them, only the next single statement belongs to the `if`, no matter how you indent.

:::quiz
What does this print?
```java
int temperature = 10;
if (temperature > 30)
    System.out.println("Hot");
    System.out.println("Drink water");
```
:::answer
```out
Drink water
```
Only the first `println` belongs to the `if`. Indentation means nothing to Java. Braces would have prevented this.
:::

## Return early

Deep nesting is hard to read. Handle the special cases first and leave the method:

```java top
static String ticket(int age, boolean member) {
    if (age < 0) return "invalid";
    if (age < 7) return "free";
    if (member) return "discount";
    return "full price";
}

void main() {
    System.out.println(ticket(5, true) + ", " + ticket(30, true) + ", " + ticket(30, false));
}
```
```out
free, discount, full price
```

## The ternary operator

`condition ? a : b` is an if-else that **gives a value**. Use it for short choices.

```java
int n = 7;
String kind = n % 2 == 0 ? "even" : "odd";
System.out.println(kind);
```
```out
odd
```

## switch

When you compare one value against many constants, `switch` is clearer. The modern form uses arrows and gives a value:

```java
String day = "SAT";
int hours = switch (day) {
    case "SAT", "SUN" -> 0;
    case "FRI" -> 6;
    default -> {
        System.out.println("Regular day");
        yield 8;
    }
};
System.out.println(hours);
```
```out
0
```

A block uses `yield` to give its value. A switch that gives a value must cover every possibility, so you usually need `default`.

You will also see the old form with colons. There, each case needs `break`, or the code **falls through** into the next case:

```java
int level = 1;
switch (level) {
    case 1:
        System.out.println("one");
    case 2:
        System.out.println("two");
        break;
    default:
        System.out.println("other");
}
```
```out
one
two
```

That missing `break` is a classic bug. The arrow form cannot have it.

> `if (done = true)` assigns instead of comparing, and is always true. For booleans, write `if (done)` or `if (!done)`.

=== Ex1_Grades | Grades and leap years | 1
`grade(score)` returns `"A"` for 90 and up, `"B"` for 80 and up, `"C"` for 70 and up, and `"F"` below that. Scores under 0 or over 100 return `"invalid"`.

`isLeap(year)`: a year is a leap year if it divides by 4, except years that divide by 100, unless they also divide by 400.
--- hint
Check for invalid scores first. The leap year rule fits in one line: `year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)`.
--- code
public class Ex1_Grades {

    static String grade(int score) {
        //>> return ""; // TODO
        if (score < 0 || score > 100) return "invalid";
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        return "F";
        //<<
    }

    static boolean isLeap(int year) {
        //>> return year % 4 == 0; // TODO: 1900 was not a leap year
        return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("grade(90)", "A", () -> grade(90));
        Check.equal("grade(89)", "B", () -> grade(89));
        Check.equal("grade(70)", "C", () -> grade(70));
        Check.equal("grade(12)", "F", () -> grade(12));
        Check.equal("grade(101)", "invalid", () -> grade(101));
        Check.equal("2024 is leap", true, () -> isLeap(2024));
        Check.equal("1900 is not leap", false, () -> isLeap(1900));
        Check.equal("2000 is leap", true, () -> isLeap(2000));
        Check.done();
    }
}

=== Ex2_Switch | Rock, paper, scissors | 2
`daysIn(month, leap)` returns the number of days in month 1 to 12. Use a **switch expression** with several values per case. Return `0` for other numbers.

`winner(a, b)` takes `"rock"`, `"paper"` or `"scissors"` for each player and returns `"tie"`, `"first"` or `"second"`.
--- hint
For `winner`, handle the tie first. Then find what the first player's choice beats: `switch (a) { case "rock" -> "scissors"; ... }`. If b equals that, the first player wins.
--- code
public class Ex2_Switch {

    static int daysIn(int month, boolean leap) {
        //>> return 0; // TODO: use a switch expression
        return switch (month) {
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            case 4, 6, 9, 11 -> 30;
            case 2 -> leap ? 29 : 28;
            default -> 0;
        };
        //<<
    }

    static String winner(String a, String b) {
        //>> return ""; // TODO
        if (a.equals(b)) return "tie";
        String beatenByA = switch (a) {
            case "rock" -> "scissors";
            case "paper" -> "rock";
            default -> "paper";
        };
        return b.equals(beatenByA) ? "first" : "second";
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("January", 31, () -> daysIn(1, false));
        Check.equal("November", 30, () -> daysIn(11, false));
        Check.equal("February in a leap year", 29, () -> daysIn(2, true));
        Check.equal("February in a normal year", 28, () -> daysIn(2, false));
        Check.equal("month 13", 0, () -> daysIn(13, false));
        Check.equal("rock beats scissors", "first", () -> winner("rock", "scissors"));
        Check.equal("paper loses to scissors", "second", () -> winner("paper", "scissors"));
        Check.equal("scissors beats paper", "first", () -> winner("scissors", "paper"));
        Check.equal("same choice", "tie", () -> winner("rock", "rock"));
        Check.done();
    }
}

@@@ m07_loops | Loops | Repeat work with for and while, and build patterns with nested loops.
## for: when you can count

```java
for (int i = 0; i < 3; i++) {
    System.out.print(i + " ");
}
System.out.println("done");
```
```out
0 1 2 done
```

The three parts are **start**, **keep going while**, and **after each round**. The order is: start, test, body, step, test, body, step, and so on until the test is false. Counting from 0 with `<` runs exactly 3 times and matches how strings and arrays are numbered.

## while: when you cannot

```java
int n = 13, steps = 0;
while (n != 1) {
    n = n % 2 == 0 ? n / 2 : 3 * n + 1;
    steps++;
}
System.out.println(steps + " steps");
```
```out
9 steps
```

`while` tests before each round, so it may run zero times. `do { ... } while (test);` tests after, so it runs at least once. That suits menus and asking for input again.

## The accumulator pattern

Most loops you write follow one shape: set a result, loop and update it, then use it.

```java
int sum = 0;                       // sum starts at 0
long product = 1;                  // product starts at 1
int biggest = Integer.MIN_VALUE;   // max starts as low as possible
for (int x : new int[] {4, 9, 2}) {
    sum += x;
    product *= x;
    if (x > biggest) biggest = x;
}
System.out.println(sum + " " + product + " " + biggest);
```
```out
15 72 9
```

## break and continue

`break` leaves the loop. `continue` skips to the next round.

```java
for (int i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;
    if (i > 7) break;
    System.out.print(i + " ");
}
System.out.println();
```
```out
1 3 5 7
```

## Nested loops

The inner loop runs completely for **each** round of the outer loop. Think of the outer loop as rows and the inner loop as columns.

```java
for (int row = 1; row <= 3; row++) {
    for (int col = 1; col <= row; col++) {
        System.out.print("*");
    }
    System.out.println();
}
```
```out
*
**
***
```

:::quiz
How many times does the inner line run?
```java
int count = 0;
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++)
        count++;
System.out.println(count);
```
:::answer
```out
10
```
The inner loop starts at `i`, so it runs 4, then 3, then 2, then 1 times. 4 + 3 + 2 + 1 = 10. Tracing with a small table of i and j is the best way to understand a loop.
:::

> Two classic mistakes: `<=` where you need `<` (one round too many), and a `while` loop that never changes its condition (it never ends). Press Ctrl+C in the terminal to stop a stuck program.

=== Ex1_Counting | Sum, factorial, FizzBuzz | 1
- `sumTo(n)` returns 1 + 2 + ... + n
- `factorial(n)` returns 1 × 2 × ... × n, and `factorial(0)` is `1`
- `fizzBuzz(n)` prints 1 to n, one per line, but `Fizz` for multiples of 3, `Buzz` for multiples of 5, and `FizzBuzz` for both
--- hint
In FizzBuzz, test for both (`i % 15 == 0`) **first**. Otherwise 15 matches the `% 3` test and prints only Fizz.
--- code
public class Ex1_Counting {

    static int sumTo(int n) {
        //>> return 0; // TODO
        int sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        return sum;
        //<<
    }

    static long factorial(int n) {
        //>> return 0; // TODO
        long result = 1;
        for (int i = 2; i <= n; i++) result *= i;
        return result;
        //<<
    }

    static void fizzBuzz(int n) {
        //>> // TODO
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("sumTo(100)", 5050, () -> sumTo(100));
        Check.equal("factorial(5)", 120L, () -> factorial(5));
        Check.equal("factorial(0)", 1L, () -> factorial(0));
        Check.equal("factorial(20)", 2432902008176640000L, () -> factorial(20));
        Check.prints("fizzBuzz(15)", "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", () -> fizzBuzz(15));
        Check.done();
    }
}

=== Ex2_Pyramid | Text pyramid | 2
Print a centred pyramid. `pyramid(3)` prints:

```out
  *
 ***
*****
```

The checks ignore spaces at the end of a line, but the spaces at the start matter.
--- hint
For n = 3, row 1 has 2 spaces and 1 star, row 2 has 1 space and 3 stars, and row 3 has 0 spaces and 5 stars. In general, a row has `n - row` spaces and `2 * row - 1` stars.
--- code
public class Ex2_Pyramid {

    static void pyramid(int n) {
        //>> // TODO: use nested loops
        for (int row = 1; row <= n; row++) {
            for (int i = 0; i < n - row; i++) System.out.print(" ");
            for (int i = 0; i < 2 * row - 1; i++) System.out.print("*");
            System.out.println();
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("pyramid(1)", "*", () -> pyramid(1));
        Check.prints("pyramid(3)", "  *\n ***\n*****", () -> pyramid(3));
        Check.prints("pyramid(4)", "   *\n  ***\n *****\n*******", () -> pyramid(4));
        Check.done();
    }
}

=== Ex3_Primes | Primes | 3
A prime is a whole number above 1 that divides only by 1 and itself.

- `isPrime(n)` must be fast even for 2,147,483,647. Stop looking at the square root of n
- `countPrimes(limit)` counts the primes from 2 up to and including limit
--- hint
If n = a × b, one of the two is at most the square root of n. So loop `for (int d = 2; (long) d * d <= n; d++)`. Why the cast? Without it, `d * d` overflows near the end.
--- code
public class Ex3_Primes {

    static boolean isPrime(int n) {
        //>> return false; // TODO
        if (n < 2) return false;
        for (int d = 2; (long) d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
        //<<
    }

    static int countPrimes(int limit) {
        //>> return 0; // TODO: use isPrime
        int count = 0;
        for (int n = 2; n <= limit; n++) {
            if (isPrime(n)) count++;
        }
        return count;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("1 is not prime", false, () -> isPrime(1));
        Check.equal("2 is prime", true, () -> isPrime(2));
        Check.equal("49 is not prime", false, () -> isPrime(49));
        Check.equal("2147483647 is prime", true, () -> isPrime(2147483647));
        Check.equal("primes up to 10", 4, () -> countPrimes(10));
        Check.equal("primes up to 1000", 168, () -> countPrimes(1000));
        Check.done();
    }
}

@@@ m08_methods | Methods and recursion | Split a program into named pieces, and learn what really gets passed in.
## The parts of a method

```java top
static int area(int width, int height) {
    return width * height;
}

void main() {
    int a = area(3, 4);
    System.out.println(a);
}
```
```out
12
```

`int` is the **return type**, `area` is the name, and `width` and `height` are **parameters**. The values you pass in, 3 and 4, are the **arguments**. A `void` method returns nothing.

Every path through a non-void method must return a value, or it does not compile. `return` ends the method at once.

Methods matter for more than avoiding repetition. A good name lets you read *what* happens without reading *how*. Aim for methods that do one thing, and prefer returning a value over printing it, because a returned value can be reused and tested.

## Overloading

Methods may share a name if their parameter lists differ. The compiler picks one by the argument types.

```java top
static String describe(int n) { return "int " + n; }
static String describe(double n) { return "double " + n; }
static String describe(String s) { return "text " + s; }

void main() {
    System.out.println(describe(5) + ", " + describe(5.0) + ", " + describe("5"));
}
```
```out
int 5, double 5.0, text 5
```

The return type alone is not enough to overload.

## Java passes copies

The parameter gets a **copy** of the value. Changing the parameter does not touch the caller's variable.

:::quiz
What does this print?
```java top
static void addOne(int n) {
    n = n + 1;
}

static void addOne(int[] box) {
    box[0] = box[0] + 1;
}

void main() {
    int x = 5;
    addOne(x);
    int[] box = {5};
    addOne(box);
    System.out.println(x + " " + box[0]);
}
```
:::answer
```out
5 6
```
For `x`, the method changed its own copy of the number. For the array, what gets copied is the **reference**, which is like a copy of a house address. Both addresses lead to the same house, so a change inside the house is visible to everyone. But if the method did `box = new int[] {9}`, only its own copy of the address would change.
:::

## Varargs

`static int sum(int... nums)` accepts any number of arguments, and inside the method `nums` is an array. You call it as `sum(1, 2, 3)`.

## Recursion

A recursive method calls itself on a **smaller** problem. It needs two things: a **base case** that stops, and a step that moves toward it.

```java top
static int factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // smaller problem
}

void main() {
    System.out.println(factorial(5));
}
```
```out
120
```

Each call waits for the one it made:

1. `factorial(3)` needs `3 * factorial(2)`
2. `factorial(2)` needs `2 * factorial(1)`
3. `factorial(1)` returns 1, so `factorial(2)` returns 2, so `factorial(3)` returns 6

The waiting calls are kept on the **call stack**. Without a base case the stack fills up and you get `StackOverflowError`.

> To trust a recursive method, check three things: the base case is right, each call gets smaller, and the step is right **if** the smaller call works.

=== Ex1_Tools | Small useful methods | 1
- `clamp(value, min, max)` keeps a value inside a range: `clamp(15, 0, 10)` gives `10`
- `max(int... nums)` returns the biggest argument. At least one is always given
- `repeat(text, times)` joins copies of text. Write the loop yourself, without calling `String.repeat`
--- hint
In `max`, start with `int best = nums[0];`. Starting with 0 would be wrong when all the numbers are negative.
--- code
public class Ex1_Tools {

    static int clamp(int value, int min, int max) {
        //>> return value; // TODO
        if (value < min) return min;
        if (value > max) return max;
        return value;
        //<<
    }

    static int max(int... nums) {
        //>> return 0; // TODO
        int best = nums[0];
        for (int n : nums) {
            if (n > best) best = n;
        }
        return best;
        //<<
    }

    static String repeat(String text, int times) {
        //>> return text; // TODO
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < times; i++) sb.append(text);
        return sb.toString();
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("clamp above", 10, () -> clamp(15, 0, 10));
        Check.equal("clamp below", 0, () -> clamp(-3, 0, 10));
        Check.equal("clamp inside", 7, () -> clamp(7, 0, 10));
        Check.equal("max(3, 9, 4)", 9, () -> max(3, 9, 4));
        Check.equal("max of negatives", -2, () -> max(-8, -2, -5));
        Check.equal("repeat(ab, 3)", "ababab", () -> repeat("ab", 3));
        Check.equal("repeat zero times", "", () -> repeat("ab", 0));
        Check.done();
    }
}

=== Ex2_Recursion | Think recursively | 2
No loops in this one.

- `sumDigits(n)`: `1234` gives `10`
- `power(base, exp)`: `power(2, 10)` gives `1024`. The exponent is 0 or more
- `gcd(a, b)`, the greatest common divisor: it is `a` when `b` is 0, and otherwise it equals `gcd(b, a % b)`
--- hint
`sumDigits(1234)` is the last digit (4) plus `sumDigits(123)`. The base case is a number below 10.
--- code
public class Ex2_Recursion {

    static int sumDigits(int n) {
        //>> return 0; // TODO
        if (n < 10) return n;
        return n % 10 + sumDigits(n / 10);
        //<<
    }

    static long power(int base, int exp) {
        //>> return 0; // TODO
        if (exp == 0) return 1;
        return base * power(base, exp - 1);
        //<<
    }

    static int gcd(int a, int b) {
        //>> return 0; // TODO
        if (b == 0) return a;
        return gcd(b, a % b);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("sumDigits(1234)", 10, () -> sumDigits(1234));
        Check.equal("sumDigits(7)", 7, () -> sumDigits(7));
        Check.equal("power(2, 10)", 1024L, () -> power(2, 10));
        Check.equal("power(5, 0)", 1L, () -> power(5, 0));
        Check.equal("gcd(48, 18)", 6, () -> gcd(48, 18));
        Check.equal("gcd(17, 5)", 1, () -> gcd(17, 5));
        Check.done();
    }
}

=== Ex3_Hanoi | Tower of Hanoi | 3
Move a stack of n disks from peg `A` to peg `C`, using `B` as a spare. Move one disk at a time and never put a bigger disk on a smaller one. Print each move. For two disks:

```out
A -> B
A -> C
B -> C
```
--- hint
Assume `move` already works for n - 1 disks. Move n - 1 disks out of the way to the spare peg, move the big disk, then move the n - 1 disks on top of it.
--- code
public class Ex3_Hanoi {

    static void move(int n, String from, String to, String spare) {
        //>> // TODO: 2 recursive calls and 1 println
        if (n == 0) return;
        move(n - 1, from, spare, to);
        System.out.println(from + " -> " + to);
        move(n - 1, spare, to, from);
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.prints("1 disk", "A -> C", () -> move(1, "A", "C", "B"));
        Check.prints("2 disks", "A -> B\nA -> C\nB -> C", () -> move(2, "A", "C", "B"));
        Check.prints("3 disks", "A -> C\nA -> B\nC -> B\nA -> C\nB -> A\nB -> C\nA -> C", () -> move(3, "A", "C", "B"));
        Check.done();
    }
}

@@@ m09_arrays | Arrays | Hold many values in one variable, and see why two names can share one array.
## Making and using arrays

```java
int[] scores = {90, 75, 82};      // values known now
int[] empty = new int[3];         // filled with 0
scores[1] = 80;
System.out.println(scores[0] + " " + scores[1] + " " + scores.length);
System.out.println(Arrays.toString(empty));
```
```out
90 80 3
[0, 0, 0]
```

An array has a **fixed length** and one type. Indexes run from 0 to `length - 1`. Anything outside that throws `ArrayIndexOutOfBoundsException`. New arrays are filled with `0`, `false` or `null`.

`Arrays` needs `import java.util.Arrays;`. Printing an array directly gives something like `[I@1b6d3586`, so use `Arrays.toString`.

## Two ways to loop

```java
String[] names = {"Ana", "Ben", "Carl"};
for (String name : names) {                    // you only need the values
    System.out.print(name + " ");
}
System.out.println();
for (int i = names.length - 1; i >= 0; i--) {  // you need the index
    System.out.print(i + "=" + names[i] + " ");
}
System.out.println();
```
```out
Ana Ben Carl
2=Carl 1=Ben 0=Ana
```

You cannot change the array through the for-each variable. `for (int x : a) x = 0;` changes only a copy.

## Two names, one array

:::quiz
What does this print?
```java
int[] a = {1, 2, 3};
int[] b = a;
b[0] = 99;
int[] c = a.clone();
c[1] = 50;
System.out.println(Arrays.toString(a));
System.out.println(a == b);
System.out.println(Arrays.equals(a, new int[] {99, 2, 3}));
```
:::answer
```out
[99, 2, 3]
true
true
```
`b = a` copies the reference, not the array, so both names point to one array. `clone()` makes a real copy, so changing `c` leaves `a` alone. To compare contents, use `Arrays.equals`, because `==` only asks whether it is the same array.
:::

## Useful tools

```java
int[] n = {5, 2, 8, 1};
Arrays.sort(n);
System.out.println(Arrays.toString(n));
System.out.println(Arrays.binarySearch(n, 5));
System.out.println(Arrays.toString(Arrays.copyOf(n, 6)));
System.out.println(Arrays.toString(Arrays.copyOfRange(n, 1, 3)));
```
```out
[1, 2, 5, 8]
2
[1, 2, 5, 8, 0, 0]
[2, 5]
```

## Two dimensions

A 2D array is an array of arrays: `grid[row][col]`.

```java
int[][] grid = {
    {1, 2, 3},
    {4, 5, 6}
};
System.out.println(grid.length + " rows, " + grid[0].length + " columns");
System.out.println(grid[1][2]);
int total = 0;
for (int[] row : grid)
    for (int cell : row)
        total += cell;
System.out.println(total);
System.out.println(Arrays.deepToString(grid));
```
```out
2 rows, 3 columns
6
21
[[1, 2, 3], [4, 5, 6]]
```

> When you need a list that grows, use `ArrayList` from lesson 18. Arrays are best when the size is known, or when you need speed.

=== Ex1_Stats | Array statistics | 1
- `average(nums)` returns the average, or `0` for an empty array
- `indexOf(nums, target)` returns the first position of target, or `-1`
- `countAbove(nums, limit)` counts the values greater than limit
--- hint
Test `nums.length == 0` first, or you will divide by zero. In `indexOf`, return as soon as you find it, and return -1 after the loop.
--- code
public class Ex1_Stats {

    static double average(int[] nums) {
        //>> return 0; // TODO
        if (nums.length == 0) return 0;
        double sum = 0;
        for (int n : nums) sum += n;
        return sum / nums.length;
        //<<
    }

    static int indexOf(int[] nums, int target) {
        //>> return 0; // TODO
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) return i;
        }
        return -1;
        //<<
    }

    static int countAbove(int[] nums, int limit) {
        //>> return 0; // TODO
        int count = 0;
        for (int n : nums) {
            if (n > limit) count++;
        }
        return count;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        int[] data = {4, 8, 15, 16, 8};
        Check.equal("average", 10.2, () -> average(data));
        Check.equal("average of nothing", 0.0, () -> average(new int[0]));
        Check.equal("first 8", 1, () -> indexOf(data, 8));
        Check.equal("99 is missing", -1, () -> indexOf(data, 99));
        Check.equal("above 8", 2, () -> countAbove(data, 8));
        Check.done();
    }
}

=== Ex2_Reverse | Reverse and rotate | 2
- `reverse(nums)` reverses the array **in place**. It returns nothing and makes no second array
- `rotated(nums, k)` returns a **new** array where every value moved k places to the right, wrapping around. `{1,2,3,4,5}` moved by 2 gives `{4,5,1,2,3}`. k can be larger than the length
--- hint
Swap the ends and walk inward: i goes from 0 to `length / 2`, and its partner is `length - 1 - i`. A swap needs a temporary variable. To rotate, the value at `i` goes to `(i + k) % length`.
--- code
public class Ex2_Reverse {

    static void reverse(int[] nums) {
        //>> // TODO
        for (int i = 0; i < nums.length / 2; i++) {
            int j = nums.length - 1 - i;
            int temp = nums[i];
            nums[i] = nums[j];
            nums[j] = temp;
        }
        //<<
    }

    static int[] rotated(int[] nums, int k) {
        //>> return nums; // TODO
        int[] result = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            result[(i + k) % nums.length] = nums[i];
        }
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static int[] afterReverse(int... nums) {
        reverse(nums);
        return nums;
    }

    public static void main(String[] args) {
        Check.equal("reverse odd length", new int[] {3, 2, 1}, () -> afterReverse(1, 2, 3));
        Check.equal("reverse even length", new int[] {4, 3, 2, 1}, () -> afterReverse(1, 2, 3, 4));
        int[] original = {1, 2, 3, 4, 5};
        Check.equal("rotate by 2", new int[] {4, 5, 1, 2, 3}, () -> rotated(original, 2));
        Check.equal("rotate by 7", new int[] {4, 5, 1, 2, 3}, () -> rotated(original, 7));
        Check.equal("the original did not change", new int[] {1, 2, 3, 4, 5}, () -> original);
        Check.done();
    }
}

=== Ex3_TicTacToe | Tic-tac-toe winner | 3
`winner(board)` gets a 3 by 3 `char[][]` holding `'X'`, `'O'` or `' '`. Return the winner's letter, or `' '` when nobody has three in a row. Check rows, columns and both diagonals.
--- hint
A small helper keeps this readable: `line(a, b, c)` returns a when all three are equal and not a space. Call it for 3 rows, 3 columns and 2 diagonals.
--- code
public class Ex3_TicTacToe {

    static char winner(char[][] b) {
        //>> return '?'; // TODO
        for (int i = 0; i < 3; i++) {
            if (line(b[i][0], b[i][1], b[i][2])) return b[i][0];
            if (line(b[0][i], b[1][i], b[2][i])) return b[0][i];
        }
        if (line(b[0][0], b[1][1], b[2][2])) return b[1][1];
        if (line(b[0][2], b[1][1], b[2][0])) return b[1][1];
        return ' ';
        //<<
    }
    //>>

    static boolean line(char a, char b, char c) {
        return a != ' ' && a == b && b == c;
    }
    //<<

    // ---------------- checks (no need to change) ----------------
    static char[][] board(String a, String b, String c) {
        return new char[][] {a.toCharArray(), b.toCharArray(), c.toCharArray()};
    }

    public static void main(String[] args) {
        Check.equal("row", 'X', () -> winner(board("XXX", "OO ", "   ")));
        Check.equal("column", 'O', () -> winner(board("XO ", "XO ", " OX")));
        Check.equal("diagonal", 'X', () -> winner(board("XO ", "OX ", "  X")));
        Check.equal("other diagonal", 'O', () -> winner(board("XXO", "XO ", "O  ")));
        Check.equal("no winner", ' ', () -> winner(board("XOX", "XOO", "OXX")));
        Check.equal("empty board", ' ', () -> winner(board("   ", "   ", "   ")));
        Check.done();
    }
}
