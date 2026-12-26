package m32_design;

import check.Check;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/*
 * 32.2  Observer: an event bus
 *
 * Build a small event system where parts of a program talk without knowing each other.
 *
 * - subscribe(type, handler) registers a handler for one event class, and returns a
 *   Runnable that unsubscribes it
 * - publish(event) calls the handlers of that event's class, in the order they were added
 * - If one handler throws, the others must still run
 * - A handler may unsubscribe while an event is being published
 */
public class Ex2_EventBus {

    static class EventBus {
        private final Map<Class<?>, List<Consumer<Object>>> handlers = new HashMap<>();

        <T> Runnable subscribe(Class<T> type, Consumer<T> handler) {
            return () -> { }; // TODO
        }

        void publish(Object event) {
            // TODO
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
