PART Object-oriented Java

@@@ m10_classes | Classes and objects | Design your own types, and understand references and null.
## A class is a plan, an object is the real thing

```java
class Dog {
    String name;   // fields: what each dog knows
    int age;

    Dog(String name, int age) {   // constructor: runs on "new"
        this.name = name;
        this.age = age;
    }

    void birthday() {             // method: what each dog can do
        age++;
    }
}

Dog a = new Dog("Rex", 3);
Dog b = new Dog("Bo", 5);
a.birthday();
System.out.println(a.name + " " + a.age);
System.out.println(b.name + " " + b.age);
```
```out
Rex 4
Bo 5
```

`new` does three things: it makes the object in memory, runs the **constructor**, and gives back a **reference** to the object. Each object has its own copy of the fields, so Rex's birthday does not change Bo.

`this` means "the object I am running on". In the constructor, `this.name` is the field and plain `name` is the parameter.

If you write no constructor, Java gives you an empty one with no parameters. Once you write any constructor, that free one is gone.

## Variables hold references

:::quiz
What does this print?
```java
class Counter { int value = 0; }

Counter first = new Counter();
Counter second = first;
second.value = 10;
System.out.println(first.value);
second = new Counter();
System.out.println(first.value + " " + second.value);
```
:::answer
```out
10
10 0
```
`second = first` makes both variables point to **one** object. Count the `new` keywords to count the objects: at that point there is only one. Later, `second = new Counter()` points `second` at a different object, and `first` still points to the old one.
:::

## null

`null` means "no object". Calling a method on it throws `NullPointerException`, the most famous error in Java. Fields that hold objects start as `null` until you set them. Java's message tells you exactly what was null:

`Cannot invoke "String.length()" because "<local1>" is null`

Good habits: give fields a value in the constructor, and avoid returning null when you can return an empty result.

## Constructors can call each other

```java
class Rect {
    final int w, h;
    Rect(int w, int h) { this.w = w; this.h = h; }
    Rect(int side) { this(side, side); }   // must come first
    int area() { return w * h; }
}
System.out.println(new Rect(3, 4).area() + " " + new Rect(5).area());
```
```out
12 25
```

`final` fields must be set in the constructor and can never change after that. Use `final` whenever a field does not need to change.

> In real projects, each class normally gets its own file. In these exercises small classes are written as `static class` inside the exercise so that everything stays in one place. They behave the same way.

=== Ex1_Account | Bank account | 1
Finish the `Account` class.

- The constructor saves the owner. A new account starts with a balance of 0
- `deposit(amount)` adds to the balance
- `withdraw(amount)` takes money out and returns `true`. If there is not enough, it changes nothing and returns `false`
--- hint
In the constructor use `this.owner = owner;`. Without `this`, the parameter is assigned to itself and the field stays null.
--- code
public class Ex1_Account {

    static class Account {
        String owner;
        double balance;

        Account(String owner) {
            //>> // TODO
            this.owner = owner;
            //<<
        }

        void deposit(double amount) {
            //>> // TODO
            balance += amount;
            //<<
        }

        boolean withdraw(double amount) {
            //>> return false; // TODO
            if (amount > balance) return false;
            balance -= amount;
            return true;
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account a = new Account("Ana");
        Account b = new Account("Ben");
        Check.equal("owner is saved", "Ana", () -> a.owner);
        Check.equal("deposit 100", 100.0, () -> { a.deposit(100); return a.balance; });
        Check.equal("withdraw 30 works", true, () -> a.withdraw(30));
        Check.equal("70 is left", 70.0, () -> a.balance);
        Check.equal("withdraw 500 is refused", false, () -> a.withdraw(500));
        Check.equal("still 70", 70.0, () -> a.balance);
        Check.equal("Ben is not affected", 0.0, () -> b.balance);
        Check.done();
    }
}

=== Ex2_Playlist | Objects that hold objects | 2
A `Song` has a title and a length in seconds. A `Playlist` holds up to 100 songs in an array.

- `add(song)` stores the song in the next free place
- `totalSeconds()` adds up the lengths
- `longest()` returns the longest Song, or `null` when the playlist is empty
--- hint
The `count` field tells you both how many songs there are and which place is free next. Loop up to `count`, not up to `songs.length`, because the rest of the array is null.
--- code
public class Ex2_Playlist {

    static class Song {
        final String title;
        final int seconds;

        Song(String title, int seconds) {
            this.title = title;
            this.seconds = seconds;
        }
    }

    static class Playlist {
        Song[] songs = new Song[100];
        int count = 0;

        void add(Song song) {
            //>> // TODO
            songs[count] = song;
            count++;
            //<<
        }

        int totalSeconds() {
            //>> return 0; // TODO
            int total = 0;
            for (int i = 0; i < count; i++) total += songs[i].seconds;
            return total;
            //<<
        }

        Song longest() {
            //>> return null; // TODO
            Song best = null;
            for (int i = 0; i < count; i++) {
                if (best == null || songs[i].seconds > best.seconds) best = songs[i];
            }
            return best;
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Playlist p = new Playlist();
        Check.equal("an empty playlist has no longest song", null, () -> p.longest());
        Check.equal("add three songs", 3, () -> {
            p.add(new Song("Intro", 60));
            p.add(new Song("Epic", 400));
            p.add(new Song("Pop", 180));
            return p.count;
        });
        Check.equal("total length", 640, () -> p.totalSeconds());
        Check.equal("longest title", "Epic", () -> p.longest().title);
        Check.done();
    }
}

@@@ m11_encapsulation | Encapsulation, static and packages | Protect an object's data so it can never be in a broken state.
## Hide the fields, offer methods

If anyone can write `account.balance = -500`, your class cannot promise anything. **Encapsulation** means keeping fields `private` and allowing changes only through methods that enforce the rules.

```java
class Thermostat {
    private int degrees = 20;

    int getDegrees() {
        return degrees;
    }

    void setDegrees(int value) {
        if (value < 5 || value > 35) {
            throw new IllegalArgumentException("Out of range: " + value);
        }
        degrees = value;
    }
}
Thermostat t = new Thermostat();
t.setDegrees(24);
System.out.println(t.getDegrees());
```
```out
24
```

The rule "always between 5 and 35" is called an **invariant**. Because only this class can touch the field, there is only one place to check when something goes wrong.

Do not add a setter for every field by habit. `deposit(50)` says what is happening, while `setBalance(getBalance() + 50)` does not, and it lets callers skip the rules.

| Modifier | Who can use it |
|---|---|
| `private` | Only this class |
| (nothing) | This package |
| `protected` | This package and subclasses |
| `public` | Everyone |

Start with `private` and open up only when needed.

## Leaking a private field

:::quiz
The field is private and final. Can outside code still change the scores?
```java
class Report {
    private final int[] scores = {90, 80};
    int[] getScores() { return scores; }
}
Report r = new Report();
r.getScores()[0] = 0;
System.out.println(r.getScores()[0]);
```
:::answer
```out
0
```
Yes. The getter gives away a reference to the real array. `final` only stops the field from pointing to a **different** array. The fix is to return a copy: `return scores.clone();`. The same care is needed when a constructor receives an array or a list.
:::

## static belongs to the class

A normal field exists once per object. A `static` field exists **once** in total, shared by all objects.

```java
class Ticket {
    private static int nextNumber = 1;  // one for the whole class
    final int number;                   // one per ticket

    Ticket() {
        number = nextNumber;
        nextNumber++;
    }
}
new Ticket();
new Ticket();
System.out.println(new Ticket().number);
```
```out
3
```

A static method has no `this`, so it cannot use normal fields. Use static for helpers that need only their parameters, such as `Math.max`, and for constants: `static final int MAX_SIZE = 100;`.

That is why `main` is static: Java calls it before any object exists.

## Packages

A **package** is a folder for classes and gives them a full name. `package com.shop.orders;` at the top means the file sits in `com/shop/orders/`. Other packages use `import com.shop.orders.Order;`. Look at the top of any exercise file here: `package m11_encapsulation;` matches its folder.

> Avoid static fields that change, except for rare cases like the counter above. They act like global variables: any code can depend on them, which makes programs hard to test.

=== Ex1_SafeAccount | An account that cannot break | 2
Make `Account` protect itself.

- The field `balance` must be `private`, with a `getBalance()` method
- `deposit` and `withdraw` throw `IllegalArgumentException` when the amount is zero or negative
- `withdraw` throws `IllegalStateException` when there is not enough money
- After an exception the balance must be unchanged
--- hint
Check first, change last. `throw new IllegalArgumentException("Amount must be positive");` stops the method immediately.
--- code
import java.lang.reflect.Modifier;
public class Ex1_SafeAccount {

    static class Account {
        //>> long balance; // TODO: make this private
        private long balance;
        //<<

        long getBalance() {
            //>> return 0; // TODO
            return balance;
            //<<
        }

        void deposit(long amount) {
            //>> balance += amount; // TODO: check first
            requirePositive(amount);
            balance += amount;
            //<<
        }

        void withdraw(long amount) {
            //>> balance -= amount; // TODO: check first
            requirePositive(amount);
            if (amount > balance) throw new IllegalStateException("Not enough money");
            balance -= amount;
            //<<
        }
        //>>

        private void requirePositive(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("Amount must be positive: " + amount);
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account a = new Account();
        Check.isTrue("balance is private", () ->
                Modifier.isPrivate(Account.class.getDeclaredField("balance").getModifiers()));
        Check.equal("deposit 100", 100L, () -> { a.deposit(100); return a.getBalance(); });
        Check.throwsA("deposit -5", IllegalArgumentException.class, () -> a.deposit(-5));
        Check.throwsA("withdraw 0", IllegalArgumentException.class, () -> a.withdraw(0));
        Check.throwsA("withdraw 101", IllegalStateException.class, () -> a.withdraw(101));
        Check.equal("balance is still 100", 100L, () -> a.getBalance());
        Check.equal("withdraw 40", 60L, () -> { a.withdraw(40); return a.getBalance(); });
        Check.done();
    }
}

=== Ex2_Student | IDs and safe copies | 2
Each new `Student` gets the next id: 1001, 1002, 1003 and so on. Use a static counter.

The class also has two leaks. Fix them so that outside code cannot change a student's grades, neither through the array given to the constructor nor through the array returned by `getGrades()`.
--- hint
Copy on the way in (`this.grades = grades.clone();`) and copy on the way out. For the ids, a `private static int nextId = 1001;` works well with `id = nextId++;`.
--- code
public class Ex2_Student {

    static class Student {
        //>> // TODO: add a static counter
        private static int nextId = 1001;
        //<<
        private final int id;
        private final int[] grades;

        Student(int[] grades) {
            //>> this.id = 0; // TODO: use the counter
            this.id = nextId++;
            //<<
            //>> this.grades = grades; // TODO: leak 1
            this.grades = grades.clone();
            //<<
        }

        int getId() {
            return id;
        }

        int[] getGrades() {
            //>> return grades; // TODO: leak 2
            return grades.clone();
            //<<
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

@@@ m12_inheritance | Inheritance and polymorphism | Build on an existing class, and let each object answer in its own way.
## extends

```java
class Employee {
    protected final String name;
    protected final double salary;

    Employee(String name, double salary) {
        this.name = name;
        this.salary = salary;
    }

    double yearlyPay() { return salary * 12; }
}

class Manager extends Employee {
    private final double bonus;

    Manager(String name, double salary, double bonus) {
        super(name, salary);          // run the parent constructor first
        this.bonus = bonus;
    }

    @Override
    double yearlyPay() {
        return super.yearlyPay() + bonus;  // reuse, then add
    }
}

Employee[] staff = {new Employee("Ana", 1000), new Manager("Ben", 1000, 500)};
for (Employee e : staff) {
    System.out.println(e.name + " " + e.yearlyPay());
}
```
```out
Ana 12000.0
Ben 12500.0
```

`Manager` **is an** `Employee` with something extra. It gets the parent's fields and methods and can **override** methods with its own version.

Always write `@Override`. If you misspell the name, the compiler tells you. Without it, you silently create a new, unused method.

## Polymorphism

Look at the loop again. It knows nothing about managers, yet Ben gets his bonus. The variable type (`Employee`) decides **what you may call**. The object's real type decides **which version runs**. This is called **dynamic dispatch**.

The benefit: when you add `class Intern extends Employee`, the loop needs no changes.

:::quiz
What does this print?
```java
class Animal {
    String name = "animal";
    String sound() { return "..."; }
    String speak() { return "I say " + sound(); }
}
class Cat extends Animal {
    String name = "cat";
    @Override String sound() { return "meow"; }
}
Animal a = new Cat();
System.out.println(a.speak());
System.out.println(a.name);
```
:::answer
```out
I say meow
animal
```
`speak()` is written in `Animal`, but the object is a `Cat`, so its call to `sound()` runs the cat version. **Fields** are different: they follow the variable type and are never overridden. So never declare a field with the same name as one in the parent.
:::

## Checking and casting

```java
Object o = "hello";
if (o instanceof String s) {      // test and convert in one step
    System.out.println(s.length());
}
```
```out
5
```

An unsafe cast such as `(Integer) o` compiles and then throws `ClassCastException`. If you find yourself writing long chains of `instanceof`, an overridden method is often cleaner.

## Object is everyone's parent

Every class without `extends` extends `Object`, which is where `toString`, `equals` and `hashCode` come from. A class can extend only **one** class. Mark a class or method `final` to forbid extending or overriding it.

## Prefer "has a" over "is a"

Inherit only when the child truly **is** the parent everywhere. A `Car` is not an `Engine`. It **has** one, so give it an `Engine` field. This is called **composition**, and it is usually the more flexible choice.

> The parent constructor always runs first. If the parent has no constructor without parameters, you must call `super(...)` yourself.

=== Ex1_Shapes | Shapes | 1
Finish `Circle` and `Rectangle` so each overrides `area()`. Then write `totalArea(shapes)`, which adds up any mix of shapes without checking their types.
--- hint
`Math.PI * r * r` is a circle's area. In `totalArea`, just call `s.area()`. Polymorphism picks the right version.
--- code
public class Ex1_Shapes {

    static class Shape {
        double area() {
            return 0;
        }
    }

    static class Circle extends Shape {
        private final double r;

        Circle(double r) {
            this.r = r;
        }
        //>> // TODO: override area()

        @Override
        double area() {
            return Math.PI * r * r;
        }
        //<<
    }

    static class Rectangle extends Shape {
        private final double w, h;

        Rectangle(double w, double h) {
            this.w = w;
            this.h = h;
        }
        //>> // TODO: override area()

        @Override
        double area() {
            return w * h;
        }
        //<<
    }

    static double totalArea(Shape[] shapes) {
        //>> return -1; // TODO
        double total = 0;
        for (Shape s : shapes) total += s.area();
        return total;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("circle with radius 2", Math.PI * 4, () -> new Circle(2).area());
        Check.equal("3 by 4 rectangle", 12.0, () -> new Rectangle(3, 4).area());
        Check.equal("total", Math.PI + 10, () -> totalArea(new Shape[] {new Circle(1), new Rectangle(2, 5)}));
        Check.equal("no shapes", 0.0, () -> totalArea(new Shape[0]));
        Check.done();
    }
}

=== Ex2_Accounts | Savings and checking accounts | 2
`Account` is finished. Write two subclasses:

- `Savings(balance, ratePercent)`: `monthEnd()` adds interest of balance × rate / 100
- `Checking(balance, overdraft)`: `withdraw` may go below zero, down to `-overdraft`. Its `monthEnd()` charges a fee of 10 if the balance is negative
--- hint
Call `super(balance);` first in each constructor. `Checking.withdraw` needs its own test: `if (balance - amount < -overdraft) return false;`.
--- code
public class Ex2_Accounts {

    static class Account {
        protected double balance;

        Account(double balance) {
            this.balance = balance;
        }

        boolean withdraw(double amount) {
            if (amount > balance) return false;
            balance -= amount;
            return true;
        }

        void monthEnd() {
            // a plain account does nothing at the end of the month
        }
    }

    static class Savings extends Account {
        //>> Savings(double balance, double ratePercent) {
        //>>     super(balance); // TODO: also remember the rate, and override monthEnd()
        //>> }
        private final double ratePercent;

        Savings(double balance, double ratePercent) {
            super(balance);
            this.ratePercent = ratePercent;
        }

        @Override
        void monthEnd() {
            balance += balance * ratePercent / 100;
        }
        //<<
    }

    static class Checking extends Account {
        //>> Checking(double balance, double overdraft) {
        //>>     super(balance); // TODO: also remember the overdraft, and override 2 methods
        //>> }
        private final double overdraft;

        Checking(double balance, double overdraft) {
            super(balance);
            this.overdraft = overdraft;
        }

        @Override
        boolean withdraw(double amount) {
            if (balance - amount < -overdraft) return false;
            balance -= amount;
            return true;
        }

        @Override
        void monthEnd() {
            if (balance < 0) balance -= 10;
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Account s = new Savings(1000, 2);
        Account c = new Checking(100, 50);
        Check.equal("savings earns 2 percent", 1020.0, () -> { s.monthEnd(); return s.balance; });
        Check.equal("savings cannot go below zero", false, () -> s.withdraw(5000));
        Check.equal("checking can go to -50", true, () -> c.withdraw(150));
        Check.equal("but not further", false, () -> c.withdraw(1));
        Check.equal("a negative balance costs 10", -60.0, () -> { c.monthEnd(); return c.balance; });
        Check.done();
    }
}

@@@ m13_interfaces | Interfaces and abstract classes | Program against what something can do, not what it is.
## An interface is a promise

```java
interface Notifier {
    String send(String message);          // no body: each class must write it

    default String sendTwice(String m) {  // has a body: classes get it for free
        return send(m) + send(m);
    }
}

class Sms implements Notifier {
    public String send(String m) { return "[sms " + m + "]"; }
}
class Email implements Notifier {
    public String send(String m) { return "[mail " + m + "]"; }
}

Notifier[] all = {new Sms(), new Email()};
for (Notifier n : all) System.out.println(n.sendTwice("hi"));
```
```out
[sms hi][sms hi]
[mail hi][mail hi]
```

An interface says **what** a class can do and leaves out **how**. Methods in an interface are `public` automatically, so the class must write `public` too.

A class can extend only one class, but it can implement **many** interfaces: `class Duck implements Flyer, Swimmer`.

## Why this matters

```java top
interface Clock { int hour(); }

static class Greeter {
    private final Clock clock;            // depends on the promise only
    Greeter(Clock clock) { this.clock = clock; }
    String greet() { return clock.hour() < 12 ? "Good morning" : "Good afternoon"; }
}

void main() {
    System.out.println(new Greeter(() -> 9).greet());
    System.out.println(new Greeter(() -> 15).greet());
}
```
```out
Good morning
Good afternoon
```

`Greeter` does not care where the hour comes from. A real program passes the system clock and a test passes a fixed hour. Handing an object what it needs, rather than letting it create it, is called **dependency injection**. Large frameworks such as Spring are built on this idea.

(`() -> 9` is a lambda, a short way to implement an interface with one method. See lesson 21.)

## Abstract classes

An `abstract` class sits between the two. It can have fields, constructors and finished methods, and also abstract methods that children must write. You cannot create one with `new`.

```java
abstract class Report {
    final String build() {            // the fixed recipe
        return "== " + title() + " ==\n" + body();
    }
    abstract String title();          // the steps that vary
    abstract String body();
}
class Sales extends Report {
    String title() { return "Sales"; }
    String body() { return "42 sold"; }
}
System.out.println(new Sales().build());
```
```out
== Sales ==
42 sold
```

This shape, a fixed recipe with steps for the children to fill in, is the **template method** pattern.

| | Interface | Abstract class |
|---|---|---|
| How many can a class use? | Many | One |
| Object fields | No, only constants | Yes |
| Constructor | No | Yes |
| Best for | An ability that unrelated classes share | Close relatives that share code and data |

When unsure, choose an interface.

:::quiz
`Printer` and `Scanner` below both have a `default` method `name()`. What happens with `class Combo implements Printer, Scanner {}`?
```java x
interface Printer { default String name() { return "printer"; } }
interface Scanner { default String name() { return "scanner"; } }
```
:::answer
It does not compile. Java will not guess which one you want. `Combo` has to override `name()`, and it can pick one with `return Printer.super.name();`.
:::

> Declare variables by the interface: `List<String> names = new ArrayList<>();`. You can then swap the implementation by changing one line.

=== Ex1_Payments | Pay with anything | 2
Two classes implement `PaymentMethod`:

- `Cash(amount)` pays when it holds enough, and then has less
- `Card(limit)` adds up what was spent and refuses to go over the limit

Then finish `checkout(methods, price)`. It tries each method in order and returns the `name()` of the first one that works, or `"declined"`.
--- hint
`pay` returns a boolean, so the loop in `checkout` is `if (m.pay(price)) return m.name();`.
--- code
public class Ex1_Payments {

    interface PaymentMethod {
        String name();

        /** Returns true and takes the money, or returns false and changes nothing. */
        boolean pay(int price);
    }

    static class Cash implements PaymentMethod {
        private int amount;

        Cash(int amount) {
            this.amount = amount;
        }

        public String name() {
            return "cash";
        }

        public boolean pay(int price) {
            //>> return false; // TODO
            if (price > amount) return false;
            amount -= price;
            return true;
            //<<
        }
    }

    static class Card implements PaymentMethod {
        private final int limit;
        private int spent = 0;

        Card(int limit) {
            this.limit = limit;
        }

        public String name() {
            return "card";
        }

        public boolean pay(int price) {
            //>> return false; // TODO
            if (spent + price > limit) return false;
            spent += price;
            return true;
            //<<
        }
    }

    static String checkout(PaymentMethod[] methods, int price) {
        //>> return ""; // TODO
        for (PaymentMethod m : methods) {
            if (m.pay(price)) return m.name();
        }
        return "declined";
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        PaymentMethod[] wallet = {new Cash(100), new Card(500)};
        Check.equal("80 is paid in cash", "cash", () -> checkout(wallet, 80));
        Check.equal("50 more needs the card", "card", () -> checkout(wallet, 50));
        Check.equal("450 fits the card exactly", "card", () -> checkout(wallet, 450));
        Check.equal("20 uses the last cash", "cash", () -> checkout(wallet, 20));
        Check.equal("now nothing works", "declined", () -> checkout(wallet, 1));
        Check.done();
    }
}

=== Ex2_Game | Abstract characters | 2
Every `Fighter` in a game attacks with the same recipe, but the damage differs.

- Finish `attack(target)` in the abstract class: the target loses `damage()` health, but health never goes below 0
- `Warrior` deals 10 damage, or 20 when its own health is below 30
- `Mage` deals 30 damage while it has mana. Each call uses 10 mana. With less than 10 mana it deals 2
--- hint
`attack` calls `damage()`, which the child classes provide. `Math.max(0, ...)` keeps health from going negative.
--- code
public class Ex2_Game {

    static abstract class Fighter {
        int health = 100;

        abstract int damage();

        final void attack(Fighter target) {
            //>> // TODO
            target.health = Math.max(0, target.health - damage());
            //<<
        }
    }

    static class Warrior extends Fighter {
        int damage() {
            //>> return 0; // TODO
            return health < 30 ? 20 : 10;
            //<<
        }
    }

    static class Mage extends Fighter {
        int mana = 20;

        int damage() {
            //>> return 0; // TODO
            if (mana < 10) return 2;
            mana -= 10;
            return 30;
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Warrior w = new Warrior();
        Mage m = new Mage();
        Check.equal("the warrior hits for 10", 90, () -> { w.attack(m); return m.health; });
        Check.equal("two spells hit for 60", 40, () -> { m.attack(w); m.attack(w); return w.health; });
        Check.equal("no mana left, so 2 damage", 38, () -> { m.attack(w); return w.health; });
        Check.equal("a hurt warrior hits for 20", 70, () -> { w.health = 29; w.attack(m); return m.health; });
        Check.equal("health stops at 0", 0, () -> { m.health = 5; w.attack(m); return m.health; });
        Check.done();
    }
}

@@@ m14_records | equals, hashCode and records | Decide when two objects count as the same, and let records do the work.
## What Object gives you is not enough

```java
class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}
System.out.println(new Point(1, 2).equals(new Point(1, 2)));
```
```out
false
```

The `equals` you inherit from `Object` is the same as `==`: it asks if this is the same object. If two points with the same numbers should count as equal, you have to say so.

## Writing equals and hashCode

```java
class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override public boolean equals(Object o) {
        return o instanceof Point p && x == p.x && y == p.y;
    }
    @Override public int hashCode() {
        return Objects.hash(x, y);
    }
    @Override public String toString() {
        return "(" + x + ", " + y + ")";
    }
}
Set<Point> seen = new HashSet<>();
seen.add(new Point(1, 2));
System.out.println(seen.contains(new Point(1, 2)));
System.out.println(new Point(3, 4));
```
```out
true
(3, 4)
```

`println` and `+` call `toString` for you.

## The contract

**If two objects are equal, they must have the same hashCode.** The other direction is not required: different objects may share a hash.

Here is why. A `HashSet` or `HashMap` keeps objects in numbered buckets. It uses `hashCode` to choose the bucket and `equals` to search inside it. If equal objects have different hashes, the search looks in the wrong bucket and never finds them.

:::quiz
This class has `equals` but no `hashCode`. What will usually be printed?
```java x
Set<Badge> set = new HashSet<>();
set.add(new Badge(7));
System.out.println(new Badge(7).equals(new Badge(7)));
System.out.println(set.contains(new Badge(7)));
```
:::answer
`true`, then almost always `false`. The badges are equal, but each object gets its own default hash, so the set looks in the wrong bucket. Always override **both** methods or neither.
:::

A related trap: do not change fields used in `hashCode` while the object is in a set or is a map key. It would be sitting in the wrong bucket.

## Records

For classes that just carry data, a **record** writes it all in one line:

```java
record Point(int x, int y) {
    Point {                              // compact constructor: check the values
        if (x < 0 || y < 0) throw new IllegalArgumentException("negative");
    }
    double distance() { return Math.sqrt(x * x + y * y); }
    static Point origin() { return new Point(0, 0); }
}
Point p = new Point(3, 4);
System.out.println(p);
System.out.println(p.x() + " " + p.distance());
System.out.println(p.equals(new Point(3, 4)));
System.out.println(Point.origin());
```
```out
Point[x=3, y=4]
3 5.0
true
Point[x=0, y=0]
```

You get private final fields, a constructor, accessors (`p.x()`, not `getX()`), `equals`, `hashCode` and `toString`. Records cannot change after creation and cannot extend a class, though they can implement interfaces. To "change" one, make a new one: `new Point(p.x() + 1, p.y())`.

Use a record for values such as coordinates, money or a search result. Use a class for things with an identity that changes over time, such as an account.

> A record is only shallowly fixed. If it holds a `List`, the list itself can still change. Copy it in the compact constructor: `items = List.copyOf(items);`.

=== Ex1_Book | Equal books | 2
Two books are the same book when their `isbn` matches, whatever the title. Write `equals`, `hashCode` and `toString` by hand. `toString` gives `Dune (111)`, with the title followed by the isbn in brackets.
--- hint
`hashCode` must use only what `equals` uses. Since equality depends on the isbn, `return isbn.hashCode();` is right. Including the title would break the contract.
--- code
import java.util.HashSet;
import java.util.Set;
public class Ex1_Book {

    static class Book {
        private final String isbn;
        private final String title;

        Book(String isbn, String title) {
            this.isbn = isbn;
            this.title = title;
        }
        //>> // TODO: override equals, hashCode and toString

        @Override
        public boolean equals(Object o) {
            return o instanceof Book b && isbn.equals(b.isbn);
        }

        @Override
        public int hashCode() {
            return isbn.hashCode();
        }

        @Override
        public String toString() {
            return title + " (" + isbn + ")";
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Book a = new Book("111", "Dune");
        Book b = new Book(new String("111"), "Dune, special edition");
        Book c = new Book("222", "Dune");
        Check.equal("same isbn", true, () -> a.equals(b));
        Check.equal("different isbn", false, () -> a.equals(c));
        Check.equal("not equal to null", false, () -> a.equals(null));
        Check.equal("not equal to a String", false, () -> a.equals((Object) "111"));
        Check.equal("equal books share a hash", true, () -> a.hashCode() == b.hashCode());
        Check.equal("a set keeps 2 of the 3", 2, () -> {
            Set<Book> set = new HashSet<>();
            set.add(a);
            set.add(b);
            set.add(c);
            return set.size();
        });
        Check.equal("toString", "Dune (111)", () -> a.toString());
        Check.done();
    }
}

=== Ex2_Money | A Money record | 2
Turn `Money` into a proper value. Amounts are in centavos, so there is no rounding trouble.

- The compact constructor rejects a null currency with `NullPointerException` and a negative amount with `IllegalArgumentException`
- `plus(other)` returns a **new** Money. If the currencies differ, throw `IllegalArgumentException`
- `format()` gives `"PHP 12.05"` for 1205 centavos
--- hint
`Objects.requireNonNull(currency);` throws the right exception for null. For the format, use `%s %d.%02d` with `cents / 100` and `cents % 100`.
--- code
import java.util.Objects;
public class Ex2_Money {

    record Money(String currency, long cents) {
        //>> // TODO: add a compact constructor that checks the values
        Money {
            Objects.requireNonNull(currency, "currency");
            if (cents < 0) throw new IllegalArgumentException("Negative amount: " + cents);
        }
        //<<

        Money plus(Money other) {
            //>> return this; // TODO
            if (!currency.equals(other.currency)) {
                throw new IllegalArgumentException(currency + " and " + other.currency);
            }
            return new Money(currency, cents + other.cents);
            //<<
        }

        String format() {
            //>> return ""; // TODO
            return String.format("%s %d.%02d", currency, cents / 100, cents % 100);
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Money a = new Money("PHP", 1000);
        Money b = new Money("PHP", 205);
        Check.equal("plus", new Money("PHP", 1205), () -> a.plus(b));
        Check.equal("a did not change", 1000L, () -> a.cents());
        Check.equal("format", "PHP 12.05", () -> new Money("PHP", 1205).format());
        Check.throwsA("different currencies", IllegalArgumentException.class, () -> a.plus(new Money("USD", 1)));
        Check.throwsA("negative amount", IllegalArgumentException.class, () -> new Money("PHP", -1));
        Check.throwsA("no currency", NullPointerException.class, () -> new Money(null, 1));
        Check.done();
    }
}

@@@ m15_enums | Enums and nested classes | Name a fixed set of choices, and give each choice its own data.
## Why not just use strings?

If an order's status is a String, then `"shiped"` compiles happily and becomes a bug. An **enum** is a type with a fixed list of values, so the compiler catches the typo.

```java
enum Status { PENDING, SHIPPED, DELIVERED }

Status s = Status.SHIPPED;
System.out.println(s);
System.out.println(s == Status.SHIPPED);
System.out.println(s.ordinal());
System.out.println(Status.valueOf("PENDING"));
System.out.println(Arrays.toString(Status.values()));
```
```out
SHIPPED
true
1
PENDING
[PENDING, SHIPPED, DELIVERED]
```

There is exactly one object per value, so `==` is safe here. `valueOf` throws `IllegalArgumentException` for an unknown name. Avoid saving `ordinal()` anywhere: adding a new value in the middle shifts the numbers.

## Enums can carry data and behaviour

```java
enum Size {
    SMALL("S", 1.0), LARGE("L", 1.5);

    private final String label;
    private final double factor;

    Size(String label, double factor) {
        this.label = label;
        this.factor = factor;
    }

    double price(double base) { return base * factor; }
    String label() { return label; }
}
for (Size s : Size.values()) {
    System.out.println(s.label() + " " + s.price(100));
}
```
```out
S 100.0
L 150.0
```

Everything about a size is in one place. Without this, the same `switch` would be repeated across the program.

## Enums and switch

```java
enum Light { RED, GREEN, YELLOW }

Light now = Light.GREEN;
Light next = switch (now) {
    case RED -> Light.GREEN;
    case GREEN -> Light.YELLOW;
    case YELLOW -> Light.RED;
};
System.out.println(next);
```
```out
YELLOW
```

There is no `default` here, on purpose. The compiler knows all three values are covered. If someone adds a fourth, this switch stops compiling and shows you what to update. With a `default`, that mistake would stay hidden.

`EnumMap` and `EnumSet` are fast, compact collections made for enum keys.

## Classes inside classes

| Kind | Written as | Use it for |
|---|---|---|
| Static nested | `static class Node` inside another class | A helper that belongs with its outer class |
| Inner | `class Item` with no `static` | Something that needs its outer object |
| Local | Inside a method | A helper for one method |
| Anonymous | `new Comparator<>() { ... }` | A one-time implementation. Lambdas often replace it |

An **inner** object secretly holds a reference to its outer object. That costs memory and surprises people, so write `static` unless you need the outer object's fields.

:::quiz
Why does this not compile when called from `static void main`?
```java x
public class App {
    class Item {}
    public static void main(String[] args) {
        Item i = new Item();
    }
}
```
:::answer
`Item` is an inner class, so every `Item` needs an `App` object. A static method has no `this`, so there is no App to attach it to. The fix is to write `static class Item {}`. That is why the classes inside these exercises are static.
:::

=== Ex1_Planet | Planet weights | 1
Give each planet a gravity (metres per second squared) and finish the method.

- `EARTH` 9.8, `MARS` 3.7, `JUPITER` 24.8
- `weight(earthWeight)` returns what something weighs there: `earthWeight * gravity / EARTH's gravity`
- `heaviest()` returns the planet with the highest gravity, by looping over `values()`
--- hint
The list becomes `EARTH(9.8), MARS(3.7), JUPITER(24.8);` with a private final field and a constructor. In the starter the constructor ignores its value.
--- code
public class Ex1_Planet {

    enum Planet {
        //>> EARTH(0), MARS(0), JUPITER(0); // TODO: the real numbers
        EARTH(9.8), MARS(3.7), JUPITER(24.8);
        //<<

        private final double gravity;

        Planet(double gravity) {
            //>> this.gravity = 1; // TODO
            this.gravity = gravity;
            //<<
        }

        double weight(double earthWeight) {
            //>> return 0; // TODO
            return earthWeight * gravity / EARTH.gravity;
            //<<
        }

        static Planet heaviest() {
            //>> return null; // TODO
            Planet best = EARTH;
            for (Planet p : values()) {
                if (p.gravity > best.gravity) best = p;
            }
            return best;
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("98 on Earth is 98", 98.0, () -> Planet.EARTH.weight(98));
        Check.equal("98 on Earth is 37 on Mars", 37.0, () -> Planet.MARS.weight(98));
        Check.equal("heaviest", Planet.JUPITER, () -> Planet.heaviest());
        Check.done();
    }
}

=== Ex2_Order | An order that follows the rules | 2
An order moves through these states:

- `NEW` can go to `PAID` or `CANCELLED`
- `PAID` can go to `SHIPPED` or `CANCELLED`
- `SHIPPED` can go to `DELIVERED`
- `DELIVERED` and `CANCELLED` are final

Write `canGoTo(next)` using a switch over `this` with no `default`. Then make `Order.moveTo` throw `IllegalStateException` for a move that is not allowed.
--- hint
Each case gives a boolean: `case NEW -> next == PAID || next == CANCELLED;`.
--- code
public class Ex2_Order {

    enum State {
        NEW, PAID, SHIPPED, DELIVERED, CANCELLED;

        boolean canGoTo(State next) {
            //>> return true; // TODO
            return switch (this) {
                case NEW -> next == PAID || next == CANCELLED;
                case PAID -> next == SHIPPED || next == CANCELLED;
                case SHIPPED -> next == DELIVERED;
                case DELIVERED, CANCELLED -> false;
            };
            //<<
        }
    }

    static class Order {
        private State state = State.NEW;

        State state() {
            return state;
        }

        void moveTo(State next) {
            //>> state = next; // TODO: check first
            if (!state.canGoTo(next)) {
                throw new IllegalStateException("Cannot go from " + state + " to " + next);
            }
            state = next;
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Order o = new Order();
        Check.throwsA("cannot ship before paying", IllegalStateException.class, () -> o.moveTo(State.SHIPPED));
        Check.equal("still NEW", State.NEW, () -> o.state());
        Check.equal("pay, ship, deliver", State.DELIVERED, () -> {
            o.moveTo(State.PAID);
            o.moveTo(State.SHIPPED);
            o.moveTo(State.DELIVERED);
            return o.state();
        });
        Check.throwsA("delivered is final", IllegalStateException.class, () -> o.moveTo(State.CANCELLED));
        Check.equal("a paid order can be cancelled", true, () -> State.PAID.canGoTo(State.CANCELLED));
        Check.equal("a shipped order cannot", false, () -> State.SHIPPED.canGoTo(State.CANCELLED));
        Check.done();
    }
}

@@@ m16_exceptions | Exceptions | Handle failure on purpose, and read a stack trace without fear.
## try, catch, finally

```java
try {
    int n = Integer.parseInt("12x");
    System.out.println("Never reached " + n);
} catch (NumberFormatException e) {
    System.out.println("Not a number: " + e.getMessage());
} finally {
    System.out.println("Always runs");
}
System.out.println("The program goes on");
```
```out
Not a number: For input string: "12x"
Always runs
The program goes on
```

When something throws, Java leaves the current code at once. It goes back through the calling methods until one has a matching `catch`. If none does, the program ends and prints a **stack trace**.

## Reading a stack trace

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because "name" is null
    at shop.Cart.label(Cart.java:42)
    at shop.Main.main(Main.java:10)
```

Read the first line for **what** happened. Then find the first line that is **your** code: `Cart.java`, line 42. The lines below show who called it. If you see `Caused by:`, the last one is usually the real reason.

## Checked and unchecked

| | Examples | Rule |
|---|---|---|
| Checked | `IOException`, `SQLException` | Things outside your control. You must catch it or declare `throws` |
| Unchecked (`RuntimeException`) | `NullPointerException`, `IllegalArgumentException` | Usually a bug in the code. No need to declare it |
| `Error` | `OutOfMemoryError`, `StackOverflowError` | The JVM is in trouble. Do not catch it |

## Throwing your own

```java top
static class InsufficientFundsException extends RuntimeException {
    final int missing;
    InsufficientFundsException(int missing) {
        super("Missing " + missing);
        this.missing = missing;
    }
}

static int pay(int balance, int price) {
    if (price > balance) throw new InsufficientFundsException(price - balance);
    return balance - price;
}

void main() {
    try {
        pay(50, 80);
    } catch (InsufficientFundsException e) {
        System.out.println(e.getMessage() + ", add " + e.missing);
    }
}
```
```out
Missing 30, add 30
```

When you catch one exception and throw another, pass the original as the **cause** so nobody loses the trail: `throw new ConfigException("Bad config", e);`.

## try-with-resources

Files, connections and scanners must be closed, even when something fails. Anything that is `AutoCloseable` can go in the brackets, and Java closes it for you.

```java
class Door implements AutoCloseable {
    final String name;
    Door(String name) { this.name = name; System.out.println("open " + name); }
    public void close() { System.out.println("close " + name); }
}
try (Door a = new Door("A"); Door b = new Door("B")) {
    System.out.println("inside");
    throw new RuntimeException("oops");
} catch (RuntimeException e) {
    System.out.println("caught " + e.getMessage());
}
```
```out
open A
open B
inside
close B
close A
caught oops
```

They close in reverse order, **before** the catch runs.

:::quiz
What does this print?
```java top
static int tricky() {
    try {
        return 1;
    } finally {
        System.out.println("finally");
    }
}
void main() {
    System.out.println(tricky());
}
```
:::answer
```out
finally
1
```
`finally` runs even when `try` returns. The return value is set aside, `finally` runs, and then the method returns. Never put `return` inside `finally`, because it would replace the result and silently swallow exceptions.
:::

> Never write an empty catch block. `catch (Exception e) {}` hides the error, and you will spend hours looking for it. Catch the most specific type, and only where you can do something useful.

=== Ex1_Parsing | Parse without crashing | 1
- `parseOr(text, fallback)` returns the number in text, or fallback if text is not a number or is null
- `sumValid(parts)` adds up all valid numbers and skips the rest: `{"1", "x", "3"}` gives `4`
--- hint
`Integer.parseInt(null)` also throws `NumberFormatException`, so one catch covers both. Put the try **inside** the loop, or use `parseOr` with a fallback of 0.
--- code
public class Ex1_Parsing {

    static int parseOr(String text, int fallback) {
        //>> return Integer.parseInt(text); // TODO: this can throw
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return fallback;
        }
        //<<
    }

    static int sumValid(String[] parts) {
        //>> return 0; // TODO
        int sum = 0;
        for (String p : parts) sum += parseOr(p, 0);
        return sum;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("a valid number", 42, () -> parseOr("42", -1));
        Check.equal("letters", -1, () -> parseOr("4x2", -1));
        Check.equal("null", 7, () -> parseOr(null, 7));
        Check.equal("sumValid", 4, () -> sumValid(new String[] {"1", "x", "3", "", null}));
        Check.done();
    }
}

=== Ex2_Registration | Your own exception | 2
Finish `register(username, age)`. It returns `"Welcome, <username>"`, or throws `ValidationException` with the right field and message:

- username null or blank: field `"username"`, message `"username is required"`
- age is not a number: field `"age"`, message `"age must be a number"`, and the `NumberFormatException` as the **cause**
- age below 13: field `"age"`, message `"age must be at least 13"`
--- hint
The exception needs `super(message, cause)`. Pass `null` as the cause when there is none. `username == null || username.isBlank()` is safe because `||` stops early.
--- code
public class Ex2_Registration {

    static class ValidationException extends RuntimeException {
        final String field;

        ValidationException(String field, String message, Throwable cause) {
            //>> this.field = null; // TODO: also give message and cause to the parent class
            super(message, cause);
            this.field = field;
            //<<
        }
    }

    static String register(String username, String age) {
        //>> return ""; // TODO
        if (username == null || username.isBlank()) {
            throw new ValidationException("username", "username is required", null);
        }
        int years;
        try {
            years = Integer.parseInt(age);
        } catch (NumberFormatException e) {
            throw new ValidationException("age", "age must be a number", e);
        }
        if (years < 13) throw new ValidationException("age", "age must be at least 13", null);
        return "Welcome, " + username;
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static ValidationException problem(String username, String age) {
        try {
            register(username, age);
        } catch (ValidationException e) {
            return e;
        }
        throw new IllegalStateException("nothing was thrown");
    }

    public static void main(String[] args) {
        Check.equal("valid", "Welcome, ana", () -> register("ana", "19"));
        Check.equal("blank username", "username is required", () -> problem("  ", "19").getMessage());
        Check.equal("null username, field", "username", () -> problem(null, "19").field);
        Check.equal("age is text", "age must be a number", () -> problem("ana", "ten").getMessage());
        Check.isTrue("the cause is kept", () -> problem("ana", "ten").getCause() instanceof NumberFormatException);
        Check.equal("too young", "age must be at least 13", () -> problem("ana", "12").getMessage());
        Check.done();
    }
}
