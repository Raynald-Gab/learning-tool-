package m22_streams;

import check.Check;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/*
 * 22.2  Sales report
 *
 * Each Order has a customer, a category and a total.
 *
 * - totalByCustomer(orders): a map from customer to the sum of their totals
 * - biggest(orders): the customer of the order with the highest total, or "nobody" when
 *   there are no orders
 * - categories(orders, customer): the different categories this customer bought, sorted
 */
public class Ex2_Orders {

    record Order(String customer, String category, int total) {}

    static Map<String, Integer> totalByCustomer(List<Order> orders) {
        return Map.of(); // TODO
    }

    static String biggest(List<Order> orders) {
        return ""; // TODO
    }

    static List<String> categories(List<Order> orders, String customer) {
        return List.of(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Order> o = List.of(new Order("ana", "toys", 100), new Order("ben", "food", 300),
                new Order("ana", "food", 250), new Order("ana", "toys", 10));
        Check.equal("totals", Map.of("ana", 360, "ben", 300), () -> totalByCustomer(o));
        Check.equal("biggest order", "ben", () -> biggest(o));
        Check.equal("no orders", "nobody", () -> biggest(List.of()));
        Check.equal("Ana's categories", List.of("food", "toys"), () -> categories(o, "ana"));
        Check.done();
    }
}
