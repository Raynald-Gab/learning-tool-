package m20_sorting;

import check.Check;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/*
 * 20.1  Leaderboard
 *
 * Return a new sorted list and leave the original alone.
 *
 * - ranked(players): highest score first. For equal scores, the lower time comes first. If
 *   that is equal too, order by name
 * - topNames(players, n): the names of the best n, or fewer when there are not enough
 *   players
 */
public class Ex1_Leaderboard {

    record Player(String name, int score, int seconds) {}

    static List<Player> ranked(List<Player> players) {
        return players; // TODO
    }

    static List<String> topNames(List<Player> players, int n) {
        return new ArrayList<>(); // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        List<Player> all = List.of(new Player("Zed", 50, 30), new Player("Amy", 70, 99),
                new Player("Bob", 50, 20), new Player("Cat", 50, 30));
        Check.equal("best 4", List.of("Amy", "Bob", "Cat", "Zed"), () -> topNames(all, 4));
        Check.equal("best 2", List.of("Amy", "Bob"), () -> topNames(all, 2));
        Check.equal("asking for too many", 4, () -> topNames(all, 100).size());
        Check.equal("the original keeps its order", "Zed", () -> { ranked(new ArrayList<>(all)); return all.get(0).name(); });
        Check.done();
    }
}
