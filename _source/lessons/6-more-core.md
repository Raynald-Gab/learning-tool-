PART More core Java

@@@ m35_regex | Regular expressions | Describe a text pattern once, then check, find and replace with it.
## A pattern for text

A **regular expression**, or regex, describes what text looks like. `\d{4}` means "four digits".

```java
System.out.println("2025".matches("\\d{4}"));
System.out.println("year 2025".matches("\\d{4}"));
System.out.println("a1b22c333".replaceAll("\\d+", "#"));
System.out.println(Arrays.toString("red, green ;blue".split("\\s*[,;]\\s*")));
```
```out
true
false
a#b#c#
[red, green, blue]
```

Two things to notice. `matches` must fit the **whole** text. And in a Java string you write each backslash twice: the regex `\d` becomes `"\\d"`.

## The parts you need

| Write | Matches |
|---|---|
| `.` | Any one character |
| `\d` `\w` `\s` | A digit. A letter, digit or `_`. A space or tab |
| `\D` `\W` `\S` | The opposite of each |
| `[abc]` `[a-z]` `[^0-9]` | One of these. A range. Anything except these |
| `?` `*` `+` | 0 or 1 times. 0 or more. 1 or more |
| `{3}` `{2,5}` | Exactly 3 times. 2 to 5 times |
| `cat\|dog` | One or the other |
| `( )` | A group |
| `^` `$` `\b` | Start, end, edge of a word |
| `\.` | A real dot. The same goes for `\+`, `\(` and so on |

## Finding and taking apart

`Pattern` is a compiled regex and `Matcher` applies it to one text. Both live in `java.util.regex`. **Groups** pick out the pieces, and you can name them:

```java
Pattern p = Pattern.compile("(?<user>\\w+)@(?<site>\\w+)\\.com");
Matcher m = p.matcher("Write to ana@mail.com or ben@work.com");
while (m.find()) {
    System.out.println(m.group("user") + " at " + m.group("site") + ", all: " + m.group());
}
```
```out
ana at mail, all: ana@mail.com
ben at work, all: ben@work.com
```

`find()` looks for the next match anywhere. `matches()` needs the whole text to fit. Call one of them **before** `group()`, or you get `IllegalStateException`.

In a replacement, `$1` is the first group:

```java
System.out.println("2025-03-05".replaceAll("(\\d+)-(\\d+)-(\\d+)", "$3/$2/$1"));
```
```out
05/03/2025
```

## Greedy matching

:::quiz
What does this print?
```java
String html = "<b>one</b> and <b>two</b>";
System.out.println(html.replaceAll("<b>.*</b>", "X"));
System.out.println(html.replaceAll("<b>.*?</b>", "X"));
```
:::answer
```out
X
X and X
```
`*` and `+` are **greedy**: they take as much as they can. `.*` ran all the way to the last `</b>`. Adding `?` makes them **lazy**, so they stop at the first chance.
:::

## Good habits

- Used often? Keep it: `private static final Pattern DATE = Pattern.compile("...");`. `String.matches` compiles the pattern again on every call
- `Pattern.compile("java", Pattern.CASE_INSENSITIVE)` ignores upper and lower case
- `Pattern.quote(text)` makes text from a user safe to use inside a pattern
- `split(".")` splits on every character and gives an empty array. Write `split("\\.")`

> Do not read HTML or JSON with a regex. Those formats can be nested to any depth, and regex cannot count that. Use a parser. For simple things, `contains` and `startsWith` are clearer.

=== Ex1_Validate | Check the format | 1
Each method returns true only when the **whole** text fits.

- `isMobile`: a Philippine mobile number, either `09` plus 9 digits or `+639` plus 9 digits
- `isUsername`: 3 to 16 characters, only letters, digits and `_`, starting with a letter
- `isTime`: 24-hour time from `00:00` to `23:59`
--- hint
`+` has a special meaning, so a real plus is `\\+`. `(09|\\+639)` covers both starts. For the hours you need two cases: `[01]\\d` and `2[0-3]`.
--- code
public class Ex1_Validate {

    static boolean isMobile(String text) {
        //>> return false; // TODO
        return text.matches("(09|\\+639)\\d{9}");
        //<<
    }

    static boolean isUsername(String text) {
        //>> return false; // TODO
        return text.matches("[A-Za-z]\\w{2,15}");
        //<<
    }

    static boolean isTime(String text) {
        //>> return false; // TODO
        return text.matches("([01]\\d|2[0-3]):[0-5]\\d");
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("09171234567", true, () -> isMobile("09171234567"));
        Check.equal("+639171234567", true, () -> isMobile("+639171234567"));
        Check.equal("one digit short", false, () -> isMobile("0917123456"));
        Check.equal("639171234567 has no plus", false, () -> isMobile("639171234567"));
        Check.equal("ana_19", true, () -> isUsername("ana_19"));
        Check.equal("19ana starts with a digit", false, () -> isUsername("19ana"));
        Check.equal("ab is too short", false, () -> isUsername("ab"));
        Check.equal("17 characters is too long", false, () -> isUsername("a2345678901234567"));
        Check.equal("16 characters is fine", true, () -> isUsername("a234567890123456"));
        Check.equal("a space is not allowed", false, () -> isUsername("ana cruz"));
        Check.equal("23:59", true, () -> isTime("23:59"));
        Check.equal("24:00", false, () -> isTime("24:00"));
        Check.equal("9:30 needs two digits", false, () -> isTime("9:30"));
        Check.equal("12:60", false, () -> isTime("12:60"));
        Check.done();
    }
}

=== Ex2_LogReader | Read a log file | 2
- `parse(line)` turns `2025-03-05 14:02 [ERROR] disk: almost full` into an `Entry` with date, level, source and message. A line that does not fit gives an empty Optional
- `hashtags(text)` returns all tags without the `#`: `"I #love #java17!"` gives `[love, java17]`
- `hideEmails(text)` keeps only the first character of each name: `ana.cruz@mail.com` becomes `a***@mail.com`
--- hint
Build the log pattern piece by piece and test as you go: `(?<date>\\d{4}-\\d{2}-\\d{2}) \\d{2}:\\d{2} \\[(?<level>[A-Z]+)] ...`. For the emails, put the first character in a group and use `$1***@` as the replacement.
--- code
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
public class Ex2_LogReader {

    record Entry(String date, String level, String source, String message) {}

    //>> // TODO: a good place for a compiled Pattern
    private static final Pattern LINE = Pattern.compile(
            "(?<date>\\d{4}-\\d{2}-\\d{2}) \\d{2}:\\d{2} \\[(?<level>[A-Z]+)] (?<source>\\w+): (?<message>.*)");
    //<<

    static Optional<Entry> parse(String line) {
        //>> return Optional.empty(); // TODO
        Matcher m = LINE.matcher(line);
        if (!m.matches()) return Optional.empty();
        return Optional.of(new Entry(m.group("date"), m.group("level"), m.group("source"), m.group("message")));
        //<<
    }

    static List<String> hashtags(String text) {
        //>> return new ArrayList<>(); // TODO
        List<String> tags = new ArrayList<>();
        Matcher m = Pattern.compile("#(\\w+)").matcher(text);
        while (m.find()) tags.add(m.group(1));
        return tags;
        //<<
    }

    static String hideEmails(String text) {
        //>> return text; // TODO
        return text.replaceAll("(\\w)[\\w.-]*@", "$1***@");
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a good line", Optional.of(new Entry("2025-03-05", "ERROR", "disk", "almost full")),
                () -> parse("2025-03-05 14:02 [ERROR] disk: almost full"));
        Check.equal("a message with a colon in it", "code: 7",
                () -> parse("2025-03-05 14:02 [INFO] app: code: 7").map(Entry::message).orElse("nothing"));
        Check.equal("a broken line", Optional.empty(), () -> parse("something else"));
        Check.equal("hashtags", List.of("love", "java17"), () -> hashtags("I #love #java17!"));
        Check.equal("no hashtags", List.of(), () -> hashtags("just # text"));
        Check.equal("two emails", "a***@mail.com and b***@x.org", () -> hideEmails("ana.cruz@mail.com and b@x.org"));
        Check.done();
    }
}

@@@ m36_bits | Bits and bitwise operators | See numbers the way the computer does, and pack many facts into one int.
## Numbers in binary

An `int` is 32 **bits**, each 0 or 1. From the right, the places are worth 1, 2, 4, 8, 16 and so on. So `1101` is 8 + 4 + 1 = 13.

```java
int n = 0b1101;                       // a binary literal
System.out.println(n);
System.out.println(Integer.toBinaryString(10));
System.out.println(Integer.parseInt("1010", 2));
System.out.println(0xFF + " " + Integer.toHexString(255));
```
```out
13
1010
10
255 ff
```

**Hexadecimal** (`0x`) uses 0 to 9 and a to f. One hex digit stands for exactly four bits, which makes it a short way to write them.

## The operators

They work on each pair of bits separately.

| Operator | A result bit is 1 when | Use it to |
|---|---|---|
| `a & b` | Both are 1 | Test or clear bits |
| `a \| b` | At least one is 1 | Turn bits on |
| `a ^ b` | They differ | Flip bits |
| `~a` | The bit was 0 | Invert everything |

```java
int a = 0b1100, b = 0b1010;
System.out.println(Integer.toBinaryString(a & b));
System.out.println(Integer.toBinaryString(a | b));
System.out.println(Integer.toBinaryString(a ^ b));
System.out.println(~a);
```
```out
1000
1110
110
-13
```

Why -13? The leftmost bit marks negative numbers. This system is called **two's complement**, and in it `~x` always equals `-x - 1`.

## Shifting

`<<` moves the bits left, and each step doubles the number. `>>` moves them right, and each step halves it.

```java
System.out.println((5 << 1) + " " + (5 << 3) + " " + (40 >> 2));
```
```out
10 40 10
```

:::quiz
There are two right shifts. What is the difference?
```java
System.out.println(-8 >> 1);
System.out.println(-8 >>> 1);
byte b = (byte) 200;
System.out.println(b + " " + (b & 0xFF));
```
:::answer
```out
-4
2147483644
-56 200
```
`>>` copies the sign bit, so negative numbers stay negative. `>>>` fills with zeros, so the result becomes a huge positive number.

A `byte` goes only from -128 to 127, so 200 is stored as -56. `b & 0xFF` keeps just the 8 bits and gives the value from 0 to 255. You need this whenever you read bytes from files or the network.
:::

## Flags: many booleans in one int

Give each option its own bit:

```java
final int READ = 1, WRITE = 1 << 1, RUN = 1 << 2;

int p = READ | WRITE;                 // turn on two
System.out.println((p & WRITE) != 0); // is it on?
p &= ~WRITE;                          // turn off
p ^= RUN;                             // flip
System.out.println(p + " " + Integer.toBinaryString(p));
```
```out
true
5 101
```

You will meet this in file permissions, game engines and older libraries. In new Java code, `EnumSet` gives you the same speed with readable names.

> `if (n & 1 == 0)` does not compile, because `==` is done before `&`. Write `(n & 1) == 0`. Always put brackets around bitwise operations.

=== Ex1_BitBasics | Bit basics | 2
Do not use `Integer.toBinaryString`, `Integer.bitCount` or strings from the library that do the work for you.

- `toBinary(n)` for n of 0 or more: `10` gives `"1010"` and `0` gives `"0"`
- `countOnes(n)` counts the 1 bits. It must also work for negative numbers
- `isPowerOfTwo(n)`: true for 1, 2, 4, 8 and so on. Write it without a loop
--- hint
`n & 1` is the last bit and `n >>>= 1` removes it. For negative numbers `>>` would never reach 0, so use `>>>`. A power of two has a single 1 bit, and `n & (n - 1)` removes the lowest 1 bit.
--- code
public class Ex1_BitBasics {

    static String toBinary(int n) {
        //>> return ""; // TODO
        if (n == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (n > 0) {
            sb.append(n & 1);
            n >>= 1;
        }
        return sb.reverse().toString();
        //<<
    }

    static int countOnes(int n) {
        //>> return 0; // TODO
        int count = 0;
        while (n != 0) {
            count += n & 1;
            n >>>= 1;
        }
        return count;
        //<<
    }

    static boolean isPowerOfTwo(int n) {
        //>> return false; // TODO
        return n > 0 && (n & (n - 1)) == 0;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("toBinary(10)", "1010", () -> toBinary(10));
        Check.equal("toBinary(0)", "0", () -> toBinary(0));
        Check.equal("toBinary(255)", "11111111", () -> toBinary(255));
        Check.equal("countOnes(13)", 3, () -> countOnes(13));
        Check.equal("countOnes(-1)", 32, () -> countOnes(-1));
        Check.equal("64 is a power of two", true, () -> isPowerOfTwo(64));
        Check.equal("1 is a power of two", true, () -> isPowerOfTwo(1));
        Check.equal("12 is not", false, () -> isPowerOfTwo(12));
        Check.equal("0 is not", false, () -> isPowerOfTwo(0));
        Check.equal("the smallest int is not", false, () -> isPowerOfTwo(Integer.MIN_VALUE));
        Check.done();
    }
}

=== Ex2_Colors | Colors and the lonely number | 2
A color such as `0xFF8800` holds red, green and blue in one int, 8 bits each: `0xRRGGBB`.

- `pack(r, g, b)` builds the color from three values of 0 to 255
- `green(color)` takes out the green part
- `invert(color)` flips all 24 bits: white becomes black
- `lonely(nums)`: every number appears exactly twice except one. Return that one, using a single loop and no collection
--- hint
Red has to move 16 bits to the left and green 8. To read green, shift right by 8 and keep 8 bits with `& 0xFF`. For `lonely`, remember that `x ^ x` is 0 and `x ^ 0` is x, in any order.
--- code
public class Ex2_Colors {

    static int pack(int r, int g, int b) {
        //>> return 0; // TODO
        return r << 16 | g << 8 | b;
        //<<
    }

    static int green(int color) {
        //>> return 0; // TODO
        return color >> 8 & 0xFF;
        //<<
    }

    static int invert(int color) {
        //>> return color; // TODO
        return color ^ 0xFFFFFF;
        //<<
    }

    static int lonely(int[] nums) {
        //>> return 0; // TODO
        int result = 0;
        for (int n : nums) result ^= n;
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("pack(255, 136, 0) is ff8800", "ff8800", () -> Integer.toHexString(pack(255, 136, 0)));
        Check.equal("pack(0, 0, 7)", 7, () -> pack(0, 0, 7));
        Check.equal("green of ff8800", 136, () -> green(0xFF8800));
        Check.equal("white becomes black", 0, () -> invert(0xFFFFFF));
        Check.equal("ff8800 becomes 0077ff", 0x0077FF, () -> invert(0xFF8800));
        Check.equal("lonely", 9, () -> lonely(new int[] {4, 7, 9, 7, 4}));
        Check.equal("lonely, negative", -3, () -> lonely(new int[] {-3}));
        Check.done();
    }
}

@@@ m37_bigdecimal | Exact numbers | Use BigDecimal and BigInteger when almost right is not good enough.
## Why not double?

In lesson 3 you saw that `0.1 + 0.2` is not exactly 0.3. For a game that is fine. For a bank, small errors add up across millions of payments. `BigDecimal` stores decimal numbers exactly.

```java
System.out.println(0.1 + 0.2);
System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));
```
```out
0.30000000000000004
0.3
```

It lives in `java.math`, as does `BigInteger`. They are objects, so you use methods in place of `+` and `*`: `add`, `subtract`, `multiply`, `divide`, `negate`.

:::quiz
Three ways to make 0.1. Which one is the trap?
```java
System.out.println(new BigDecimal("0.1"));
System.out.println(BigDecimal.valueOf(0.1));
System.out.println(new BigDecimal(0.1));
```
:::answer
```out
0.1
0.1
0.1000000000000000055511151231257827021181583404541015625
```
The last one. `0.1` is already a slightly wrong `double` before `BigDecimal` sees it, and you get that error in full detail. Create it from a **String**, or use `valueOf`.
:::

## They never change

Like Strings, each operation returns a **new** object. `total.add(price);` alone does nothing. Write `total = total.add(price);`.

## Scale and rounding

The **scale** is the number of digits after the point. Set it when you need a result with, say, two decimals:

```java
BigDecimal price = new BigDecimal("19.99");
BigDecimal tax = price.multiply(new BigDecimal("0.12"));
System.out.println(tax);
System.out.println(tax.setScale(2, RoundingMode.HALF_UP));
System.out.println(new BigDecimal("10").divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP));
```
```out
2.3988
2.40
3.33
```

`divide` without a scale throws `ArithmeticException` when the answer never ends, as in 10 / 3. Always give a scale and a rounding mode.

| Mode | 2.5 | 3.5 | -2.5 |
|---|---|---|---|
| `HALF_UP` | 3 | 4 | -3 |
| `HALF_EVEN` | 2 | 4 | -2 |
| `DOWN` | 2 | 3 | -2 |

`HALF_UP` is what you learned in school. `HALF_EVEN`, also called banker's rounding, goes to the even neighbour, so that rounding errors balance out over many numbers.

Round **once, at the end**. Rounding after every step adds a small error each time.

## Comparing

```java
BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
System.out.println(a.equals(b));
System.out.println(a.compareTo(b) == 0);
```
```out
false
true
```

`equals` also compares the scale. To ask "is it the same amount?" use `compareTo`.

## BigInteger: no upper limit

```java
System.out.println(BigInteger.TWO.pow(100));
System.out.println(new BigInteger("99999999999999999999").add(BigInteger.ONE));
```
```out
1267650600228229401496703205376
100000000000000000000
```

It never overflows and only gets slower as the numbers grow. Cryptography works with numbers like these, hundreds of digits long.

> Which one for money? `long` centavos are fast and simple when you mostly add and subtract. Choose `BigDecimal` when there are percentages, exchange rates or interest. Never use `double`.

=== Ex1_Invoice | An invoice with VAT | 2
- `subtotal(items)` adds up price × quantity, exactly
- `withVat(amount)` adds 12% and rounds to 2 decimals with `HALF_UP`
- `samePrice(a, b)` is true for `5.0` and `5.00`
--- hint
Start from `BigDecimal.ZERO` and remember to keep the result of `add`. `BigDecimal.valueOf(quantity)` turns an int into a BigDecimal. Adding 12% is multiplying by `new BigDecimal("1.12")`.
--- code
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
public class Ex1_Invoice {

    record Item(String name, BigDecimal price, int quantity) {}

    static BigDecimal subtotal(List<Item> items) {
        //>> return BigDecimal.ONE; // TODO
        BigDecimal total = BigDecimal.ZERO;
        for (Item i : items) {
            total = total.add(i.price().multiply(BigDecimal.valueOf(i.quantity())));
        }
        return total;
        //<<
    }

    static BigDecimal withVat(BigDecimal amount) {
        //>> return amount; // TODO
        return amount.multiply(new BigDecimal("1.12")).setScale(2, RoundingMode.HALF_UP);
        //<<
    }

    static boolean samePrice(BigDecimal a, BigDecimal b) {
        //>> return a.equals(b); // TODO: 5.0 and 5.00 should be the same
        return a.compareTo(b) == 0;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static BigDecimal d(String s) {
        return new BigDecimal(s);
    }

    public static void main(String[] args) {
        List<Item> cart = List.of(new Item("pen", d("12.75"), 3), new Item("gum", d("0.10"), 7));
        Check.equal("subtotal", d("38.95"), () -> subtotal(cart));
        Check.equal("an empty cart", 0, () -> subtotal(List.of()).signum());
        Check.equal("VAT on 100", d("112.00"), () -> withVat(d("100")));
        Check.equal("VAT on 38.95 is rounded", d("43.62"), () -> withVat(d("38.95")));
        Check.equal("exactly half a centavo goes up", d("0.11"), () -> withVat(d("0.09375")));
        Check.equal("5.0 and 5.00", true, () -> samePrice(d("5.0"), d("5.00")));
        Check.equal("5.0 and 5.01", false, () -> samePrice(d("5.0"), d("5.01")));
        Check.done();
    }
}

=== Ex2_SplitBill | Split the bill, lose nothing | 3
Three friends split 100.00. If everyone pays 33.33, one centavo is missing.

- `split(total, people)` returns one amount per person that add up to **exactly** the total. The first people pay one centavo more when it does not divide evenly: `33.34, 33.33, 33.33`. The total has 2 decimals, and each amount must have 2 decimals too
- `factorial(n)` returns the exact value, even for 50
--- hint
Divide with `RoundingMode.DOWN` to get the base amount. Then `total - base * people` tells you how much is left, and that divided by 0.01 is how many people pay an extra centavo. For the factorial, use `BigInteger`.
--- code
import java.math.BigDecimal;
import java.math.BigInteger;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
public class Ex2_SplitBill {

    static List<BigDecimal> split(BigDecimal total, int people) {
        //>> return new ArrayList<>(); // TODO
        BigDecimal cent = new BigDecimal("0.01");
        BigDecimal count = BigDecimal.valueOf(people);
        BigDecimal base = total.divide(count, 2, RoundingMode.DOWN);
        int extra = total.subtract(base.multiply(count)).divide(cent).intValueExact();
        List<BigDecimal> shares = new ArrayList<>();
        for (int i = 0; i < people; i++) {
            shares.add(i < extra ? base.add(cent) : base);
        }
        return shares;
        //<<
    }

    static BigInteger factorial(int n) {
        //>> return BigInteger.ZERO; // TODO
        BigInteger result = BigInteger.ONE;
        for (int i = 2; i <= n; i++) result = result.multiply(BigInteger.valueOf(i));
        return result;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("100.00 for 3", "[33.34, 33.33, 33.33]", () -> split(new BigDecimal("100.00"), 3).toString());
        Check.equal("10.00 for 4", "[2.50, 2.50, 2.50, 2.50]", () -> split(new BigDecimal("10.00"), 4).toString());
        Check.equal("0.05 for 3", "[0.02, 0.02, 0.01]", () -> split(new BigDecimal("0.05"), 3).toString());
        Check.equal("1234.56 for 7 adds up", new BigDecimal("1234.56"), () ->
                split(new BigDecimal("1234.56"), 7).stream().reduce(BigDecimal.ZERO, BigDecimal::add));
        Check.equal("factorial(0)", BigInteger.ONE, () -> factorial(0));
        Check.equal("factorial(20)", new BigInteger("2432902008176640000"), () -> factorial(20));
        Check.equal("factorial(50)", new BigInteger("30414093201713378043612608166064768844377641568960512000000000000"),
                () -> factorial(50));
        Check.done();
    }
}
