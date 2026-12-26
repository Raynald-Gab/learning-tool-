PART Where to go next

@@@ m38_tools | Build tools, databases and Spring | A map of what professional Java projects use on top of the language.
## Maven and Gradle

Real projects use libraries, and libraries need other libraries. A **build tool** downloads them, compiles, runs the tests and packages the program. Maven describes the project in `pom.xml`:

```xml
<dependencies>
  <dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter</artifactId>
    <version>5.11.4</version>
    <scope>test</scope>
  </dependency>
</dependencies>
```

The folder layout is always the same: code in `src/main/java`, tests in `src/test/java`, and results in `target`.

| Command | Does |
|---|---|
| `mvn compile` | Compiles |
| `mvn test` | Compiles and runs the tests |
| `mvn package` | Also builds a `.jar` file |
| `mvn clean` | Deletes old results |

**Gradle** does the same job with a script in place of XML. Android apps use it. You already have the VS Code extensions for both. To make a project, press Ctrl+Shift+P and choose **Java: Create Java Project**, then Maven.

## Databases with JDBC

**JDBC** is Java's standard way to talk to SQL databases. You add the driver for your database as a dependency.

```java x
String sql = "SELECT id, title FROM books WHERE author = ? ORDER BY title";
try (Connection con = DriverManager.getConnection(url, user, password);
     PreparedStatement ps = con.prepareStatement(sql)) {
    ps.setString(1, author);                 // parameters count from 1
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {
            books.add(new Book(rs.getInt("id"), rs.getString("title")));
        }
    }
}
```

:::quiz
Why use the `?` when you could write `"... WHERE author = '" + author + "'"`?
:::answer
Security. If someone types `x' OR '1'='1` as the author, the joined text becomes a different query that returns every book. Worse input could delete data. This attack is called **SQL injection**. With `?`, the value is sent separately and is never read as SQL.
:::

When several changes must all happen or not at all, such as the two halves of a money transfer, use a **transaction**: `con.setAutoCommit(false)`, make the changes, then `con.commit()`. If anything fails, call `con.rollback()`.

Larger projects often use **JPA** with Hibernate, which maps classes to tables. Learn SQL first, because you will need it to understand what those tools do.

## Spring Boot

Most Java server jobs use **Spring Boot**. This is a complete web endpoint:

```java x
@RestController
class BookController {
    private final BookService service;

    BookController(BookService service) {   // Spring passes this in
        this.service = service;
    }

    @GetMapping("/books/{id}")
    Book one(@PathVariable int id) {
        return service.find(id);            // becomes JSON by itself
    }
}
```

You already know every idea in it: annotations (lesson 29), dependency injection through a constructor (lesson 13), records (lesson 14) and HTTP (lesson 33).

## Modules

Since Java 9, a `module-info.java` file can state which packages a program shares and which modules it needs. The JDK itself is divided this way. Libraries and very large programs use it. Most applications do not need it.

## What to learn next

1. **Git and GitHub**: save versions of your work, and put the projects from the next lesson online
2. **SQL**: install SQLite or PostgreSQL and practise joins
3. **JUnit** in a Maven project: move one of your exercises there and write real tests
4. **Spring Boot**: generate a project at [start.spring.io](https://start.spring.io) and build the notes API again
5. **Docker**: run your service and its database the same way on any computer

The official tutorials at [dev.java](https://dev.java/learn/) are free and up to date.

@@@ m39_projects | Four projects | Put it all together. This is where Java really becomes yours.
## How to work on a project

There are no automatic checks and no solutions here. You decide how to build it, and that is the point. Make a new folder such as `src/bank` and give each class its own file, with `package bank;` at the top.

- Write down the classes and what each one is responsible for **before** you code
- Get the smallest version working first, then add one feature at a time
- Keep reading input and printing separate from the logic, so the logic can be tested
- Write a few checks with `Check` or JUnit for the logic
- When it works, read your own code again and improve the names and structure

If you get stuck, make the problem smaller. Print what you have, use the debugger and test one method on its own.

## Project 1: Number guessing game

**After lesson 9.** The computer picks a number from 1 to 100 and the player guesses.

1. Say "higher" or "lower" after each guess, and count the guesses
2. Survive bad input such as `abc`, or numbers outside the range
3. Offer three difficulty levels with a limited number of guesses
4. Ask to play again, and remember the best score of the session
5. **Stretch:** switch roles. The player thinks of a number and the computer finds it with binary search. It should never need more than 7 guesses

## Project 2: Library manager

**After lesson 19.** A menu program to manage books and members.

1. Add, list and search for books by title, author or ISBN
2. Members can borrow and return books, with at most 3 at a time
3. Reject impossible actions, such as borrowing a book that is already out, with clear messages from your own exceptions
4. Show overdue books and the fine for each (lesson 23)
5. Save everything to a file when closing and load it at the start (lesson 24)
6. **Stretch:** undo the last action. Hint: keep the actions on a stack

## Project 3: Expense tracker

**After lesson 24.** Import, analyse and report spending.

1. Load expenses from a CSV file with date, category, description and amount. Report bad lines with their line number and continue
2. Show totals per month and per category, using streams
3. Find the five largest expenses and the average per day
4. Set a budget per category and warn at 80% and 100%
5. Print a bar chart made of text, scaled to fit the window
6. **Stretch:** detect payments that repeat every month, such as subscriptions

Keep the money in centavos as `long`, or use `BigDecimal` (lesson 37). Never use `double`.

## Project 4: Chat server

**After lesson 34.** Several people chat over the network.

1. The server accepts connections with `ServerSocket`. Give each client its own virtual thread
2. The client connects with `Socket`, sends lines and shows the incoming ones
3. Everybody sees every message, with the sender's name in front
4. Add commands: `/name Ana`, `/list`, `/msg Ben hello`, `/quit`
5. Handle people who disconnect without warning, without disturbing the others
6. **Stretch:** add rooms, and show the last 20 messages to anyone who joins

Think about which data is shared between threads. The list of clients is one example. Which class from lesson 26 fits? The `Room` you wrote in exercise 34.2 is a good start.

> When you finish a project, put it on GitHub with a short README: what it does, how to run it, and what you learned. Two or three finished projects tell an employer more than any certificate.
