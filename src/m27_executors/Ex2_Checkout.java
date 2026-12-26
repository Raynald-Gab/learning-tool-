package m27_executors;

import check.Check;
import java.util.concurrent.CompletableFuture;

/*
 * 27.2  Combine async results
 *
 * quote(service) loads a price and a discount at the same time, then returns "Pay 90"
 * (price minus discount).
 *
 * - If the discount fails, use a discount of 0
 * - If the price fails, return "Try again later"
 *
 * Each call takes about 300 ms, so the whole thing must stay under 550 ms.
 */
public class Ex2_Checkout {

    interface Service {
        int price();

        int discount();
    }

    static String quote(Service service) {
        return "Pay " + (service.price() - service.discount()); // TODO: one after the other, and errors escape
    }

    // ---------------- checks (no need to change) ----------------
    static Service service(Integer price, Integer discount) {
        return new Service() {
            public int price() { return slow(price); }
            public int discount() { return slow(discount); }
        };
    }

    static int slow(Integer value) {
        try {
            Thread.sleep(300);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        if (value == null) throw new IllegalStateException("service is down");
        return value;
    }

    public static void main(String[] args) {
        Check.equal("both work", "Pay 90", () -> quote(service(100, 10)));
        Check.equal("no discount service", "Pay 100", () -> quote(service(100, null)));
        Check.equal("no price service", "Try again later", () -> quote(service(null, 10)));
        Check.isTrue("both load at the same time", () -> {
            long start = System.nanoTime();
            quote(service(100, 10));
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println("      took " + ms + " ms");
            return ms < 550;
        });
        Check.done();
    }
}
