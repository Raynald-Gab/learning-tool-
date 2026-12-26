package m22_streams;

import check.Check;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class Ex2_Orders {

    record Order(String customer, String category, int total) {}

    static Map<String, Integer> totalByCustomer(List<Order> orders) {
        return orders.stream()
                .collect(Collectors.groupingBy(Order::customer, Collectors.summingInt(Order::total)));
    }

    static String biggest(List<Order> orders) {
        return orders.stream()
                .max(Comparator.comparingInt(Order::total))
                .map(Order::customer)
                .orElse("nobody");
    }

    static List<String> categories(List<Order> orders, String customer) {
        return orders.stream()
                .filter(o -> o.customer().equals(customer))
                .map(Order::category)
                .distinct()
                .sorted()
                .toList();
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
