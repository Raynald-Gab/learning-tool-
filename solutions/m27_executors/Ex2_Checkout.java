package m27_executors;

import check.Check;
import java.util.concurrent.CompletableFuture;

public class Ex2_Checkout {

    interface Service {
        int price();

        int discount();
    }

    static String quote(Service service) {
        CompletableFuture<Integer> price = CompletableFuture.supplyAsync(service::price);
        CompletableFuture<Integer> discount = CompletableFuture.supplyAsync(service::discount)
                .exceptionally(e -> 0);
        return price.thenCombine(discount, (p, d) -> "Pay " + (p - d))
                .exceptionally(e -> "Try again later")
                .join();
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
