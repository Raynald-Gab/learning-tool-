package m34_sockets;

import check.Check;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

/*
 * 34.2  The heart of a chat server
 *
 * This is the part of Project 4 where threads meet. Each client has its own thread, and all
 * of them share one Room.
 *
 * - join(name, out) adds a person and returns true. If the name is taken, it changes
 *   nothing and returns false. If two people try the same name at the same moment, exactly
 *   one must succeed
 * - say(from, text) sends from: text to everybody, including the sender
 * - whisper(from, to, text) sends from (private): text to one person. It returns false if
 *   that person is not there
 * - leave(name) removes the person. Leaving twice is harmless
 */
public class Ex2_ChatRoom {

    static class Room {
        private final Map<String, PrintWriter> people = new ConcurrentHashMap<>();

        boolean join(String name, PrintWriter out) {
            return false; // TODO
        }

        void say(String from, String text) {
            // TODO
        }

        boolean whisper(String from, String to, String text) {
            return false; // TODO
        }

        void leave(String name) {
            // TODO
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
