PART Building real software

@@@ m34_sockets | Sockets | Connect two programs directly and design how they talk.
## What sits under HTTP

In lesson 33 the library handled the connection for you. Underneath is a **socket**: a two-way pipe between two programs. What one side writes, the other side reads. Chat apps, games and databases use sockets with their own rules.

- An **address** finds the computer. `localhost` means this one
- A **port**, 0 to 65535, finds the program on that computer. Only one program can listen on a port at a time
- A `ServerSocket` waits for callers. Each call to `accept()` gives a new `Socket` for one client

## A server and a client

```java
try (ServerSocket server = new ServerSocket(0)) {        // 0 = any free port
    Thread.startVirtualThread(() -> {
        try (Socket client = server.accept();            // waits for a caller
             var in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8)) {
            String line;
            while ((line = in.readLine()) != null) {     // null = the client left
                out.println("You said: " + line);
            }
        } catch (IOException e) {
            System.out.println("Connection lost");
        }
    });

    try (Socket s = new Socket("localhost", server.getLocalPort());
         var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
         var out = new PrintWriter(s.getOutputStream(), true, StandardCharsets.UTF_8)) {
        out.println("hello");
        System.out.println(in.readLine());
        out.println("bye");
        System.out.println(in.readLine());
    }
}
```
```out
You said: hello
You said: bye
```

`Socket` and `ServerSocket` come from `java.net`. The rest you know already: readers and writers (lesson 24), try-with-resources (lesson 16) and virtual threads (lesson 27).

The `true` in `PrintWriter` turns on **auto-flush**: each `println` is sent right away. Without it, text can sit in memory while the other side waits forever.

## A protocol is an agreement

A socket carries only bytes. It does not know where one message ends and the next begins. Both sides need a **protocol**. The simplest is one message per line, which is why `readLine` and `println` fit so well.

## Many clients at once

`accept()` and `readLine()` both **block**, which means they wait. If one thread did everything, a silent client would freeze the server for everyone. The answer is one thread per client:

```java x
while (true) {
    Socket client = server.accept();
    Thread.startVirtualThread(() -> handle(client));   // go straight back to accept
}
```

:::quiz
Both programs start with these two lines, and both freeze. Why?
```java x
String line = in.readLine();
out.println("hello");
```
:::answer
Each one waits for the other to speak first, so nobody ever does. It is a deadlock across the network. The protocol must say who talks first.
:::

## When things go wrong

- `ConnectException: Connection refused`: nothing is listening on that port. Is the server running?
- `BindException: Address already in use`: another program has the port. Often it is your own server from the last run
- The other side can vanish at any moment. Expect `null` from `readLine` or an `IOException`, and clean up after that client
- `socket.setSoTimeout(5000)` makes a read give up after 5 seconds with `SocketTimeoutException`

> A socket sends plain text that others on the network may be able to read. For anything private, use HTTPS or an `SSLSocket`. While you learn, stay on `localhost`.

=== Ex1_CommandServer | A command server | 2
Write a server where each line from the client is a command:

- `UPPER some text` answers `SOME TEXT`
- `ADD 2 3` answers `5`
- `QUIT` answers `bye` and closes the connection
- Anything else, including `ADD 2 x`, answers a line that starts with `ERROR`

`serve(server)` accepts clients until the server socket is closed. A silent client must not block the others.
--- hint
Keep the text part separate: `answer(line)` takes a command and returns the reply, so you can think about it without any network. In `serve`, `accept()` throws an `IOException` when the server is closed, and that is your signal to return.
--- code
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
public class Ex1_CommandServer {

    static String answer(String line) {
        //>> return "ERROR not written yet"; // TODO
        if (line.startsWith("UPPER ")) return line.substring(6).toUpperCase();
        if (line.equals("QUIT")) return "bye";
        String[] parts = line.split(" ");
        if (parts.length == 3 && parts[0].equals("ADD")) {
            try {
                return String.valueOf(Integer.parseInt(parts[1]) + Integer.parseInt(parts[2]));
            } catch (NumberFormatException e) {
                return "ERROR ADD needs two whole numbers";
            }
        }
        return "ERROR unknown command";
        //<<
    }

    static void handle(Socket client) {
        //>> // TODO: read lines, send answers, stop after QUIT, always close the socket
        try (client;
             var in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8)) {
            String line;
            while ((line = in.readLine()) != null) {
                out.println(answer(line));
                if (line.equals("QUIT")) return;
            }
        } catch (IOException e) {
            System.out.println("      (a client disconnected: " + e.getMessage() + ")");
        }
        //<<
    }

    static void serve(ServerSocket server) {
        //>> // TODO: accept clients in a loop, one virtual thread for each
        while (true) {
            try {
                Socket client = server.accept();
                Thread.startVirtualThread(() -> handle(client));
            } catch (IOException e) {
                return; // the server was closed
            }
        }
        //<<
    }

    // ---------------- checks (no need to change) ----------------
    static class Client implements AutoCloseable {
        final Socket socket;
        final BufferedReader in;
        final PrintWriter out;

        Client(int port) throws IOException {
            socket = new Socket("localhost", port);
            socket.setSoTimeout(1000);
            in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            out = new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8);
        }

        String ask(String line) throws IOException {
            out.println(line);
            return in.readLine();
        }

        public void close() throws IOException {
            socket.close();
        }
    }

    public static void main(String[] args) throws IOException {
        Check.equal("answer(UPPER)", "HI THERE", () -> answer("UPPER hi there"));
        Check.equal("answer(ADD)", "5", () -> answer("ADD 2 3"));
        Check.isTrue("answer(ADD 2 x) is an error", () -> answer("ADD 2 x").startsWith("ERROR"));

        ServerSocket server = new ServerSocket(0);
        Thread.ofPlatform().daemon().start(() -> serve(server));
        int port = server.getLocalPort();
        Check.equal("two commands on one connection", "ABC 42", () -> {
            try (Client c = new Client(port)) {
                return c.ask("UPPER abc") + " " + c.ask("ADD 40 2");
            }
        });
        Check.equal("a silent client does not block others", "7", () -> {
            try (Client silent = new Client(port); Client c = new Client(port)) {
                return c.ask("ADD 3 4");
            }
        });
        Check.equal("QUIT says bye, then the line is closed", "bye null", () -> {
            try (Client c = new Client(port)) {
                return c.ask("QUIT") + " " + c.in.readLine();
            }
        });
        server.close();
        Check.done();
    }
}

=== Ex2_ChatRoom | The heart of a chat server | 3
This is the part of Project 4 where threads meet. Each client has its own thread, and all of them share one `Room`.

- `join(name, out)` adds a person and returns `true`. If the name is taken, it changes nothing and returns `false`. If two people try the same name at the same moment, exactly one must succeed
- `say(from, text)` sends `from: text` to everybody, including the sender
- `whisper(from, to, text)` sends `from (private): text` to one person. It returns `false` if that person is not there
- `leave(name)` removes the person. Leaving twice is harmless
--- hint
Use a `ConcurrentHashMap<String, PrintWriter>`. `containsKey` followed by `put` is the check-then-act mistake from lesson 26. `putIfAbsent` does both in one step and returns null when the name was free.
--- code
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;
public class Ex2_ChatRoom {

    static class Room {
        private final Map<String, PrintWriter> people = new ConcurrentHashMap<>();

        boolean join(String name, PrintWriter out) {
            //>> return false; // TODO
            return people.putIfAbsent(name, out) == null;
            //<<
        }

        void say(String from, String text) {
            //>> // TODO
            for (PrintWriter out : people.values()) out.println(from + ": " + text);
            //<<
        }

        boolean whisper(String from, String to, String text) {
            //>> return false; // TODO
            PrintWriter out = people.get(to);
            if (out == null) return false;
            out.println(from + " (private): " + text);
            return true;
            //<<
        }

        void leave(String name) {
            //>> // TODO
            people.remove(name);
            //<<
        }
    }

    // ---------------- checks (no need to change) ----------------
    static class Screen {
        private final StringWriter text = new StringWriter();
        final PrintWriter out = new PrintWriter(text, true);

        List<String> lines() {
            return text.toString().lines().toList();
        }
    }

    public static void main(String[] args) {
        Room room = new Room();
        Screen ana = new Screen(), ben = new Screen(), fake = new Screen();
        Check.equal("Ana and Ben join", true, () -> room.join("Ana", ana.out) & room.join("Ben", ben.out));
        Check.equal("the name Ana is taken", false, () -> room.join("Ana", fake.out));
        Check.equal("everybody sees a message", "[Ana: hi] [Ana: hi] []", () -> {
            room.say("Ana", "hi");
            return ana.lines() + " " + ben.lines() + " " + fake.lines();
        });
        Check.equal("a whisper reaches one person", "[Ana: hi] [Ana: hi, Ana (private): psst]", () -> {
            room.whisper("Ana", "Ben", "psst");
            return ana.lines() + " " + ben.lines();
        });
        Check.equal("whisper to nobody", false, () -> room.whisper("Ana", "Zoe", "hello?"));
        Check.equal("after leaving, no more messages", 2, () -> {
            room.leave("Ben");
            room.leave("Ben");
            room.say("Ana", "bye");
            return ben.lines().size();
        });
        Check.equal("the same name at the same moment, 300 times", 300, () -> {
            AtomicInteger joined = new AtomicInteger();
            for (int round = 0; round < 300; round++) {
                Room r = new Room();
                CountDownLatch go = new CountDownLatch(1);
                List<Thread> all = new ArrayList<>();
                for (int i = 0; i < 8; i++) {
                    all.add(Thread.startVirtualThread(() -> {
                        try {
                            go.await();
                        } catch (InterruptedException e) {
                            return;
                        }
                        if (r.join("Sam", new Screen().out)) joined.incrementAndGet();
                    }));
                }
                go.countDown();
                for (Thread t : all) t.join();
            }
            return joined.get();
        });
        Check.done();
    }
}
