package m32_design;

import check.Check;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

public class Ex2_EventBus {

    static class EventBus {
        private final Map<Class<?>, List<Consumer<Object>>> handlers = new HashMap<>();

        <T> Runnable subscribe(Class<T> type, Consumer<T> handler) {
            Consumer<Object> h = event -> handler.accept(type.cast(event));
            handlers.computeIfAbsent(type, k -> new ArrayList<>()).add(h);
            return () -> handlers.get(type).remove(h);
        }

        void publish(Object event) {
            List<Consumer<Object>> list = handlers.getOrDefault(event.getClass(), List.of());
            for (Consumer<Object> h : new ArrayList<>(list)) {
                try {
                    h.accept(event);
                } catch (RuntimeException e) {
                    System.out.println("      (a handler failed: " + e.getMessage() + ")");
                }
            }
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
