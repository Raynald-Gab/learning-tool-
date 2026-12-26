package m23_optional;

import check.Check;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

/*
 * 23.1  Chain without null checks
 *
 * Repo finds a user by id, and a user may or may not have an email.
 *
 * - emailDomain(repo, id) returns the part after @ in lower case, or "unknown" when the
 *   user or the email is missing
 * - require(repo, id) returns the user's name or throws NoSuchElementException with the
 *   message "No user 9"
 *
 * Write each as one chain: no if, no isPresent(), no get().
 */
public class Ex1_Lookup {

    record User(String name, Optional<String> email) {}

    static class Repo {
        private final Map<Integer, User> users = Map.of(
                1, new User("Ana", Optional.of("ana@Mail.com")),
                2, new User("Ben", Optional.empty()));

        Optional<User> find(int id) {
            return Optional.ofNullable(users.get(id));
        }
    }

    static String emailDomain(Repo repo, int id) {
        return ""; // TODO
    }

    static String require(Repo repo, int id) {
        return ""; // TODO
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Repo repo = new Repo();
        Check.equal("Ana's domain", "mail.com", () -> emailDomain(repo, 1));
        Check.equal("Ben has no email", "unknown", () -> emailDomain(repo, 2));
        Check.equal("nobody has id 9", "unknown", () -> emailDomain(repo, 9));
        Check.equal("require finds Ben", "Ben", () -> require(repo, 2));
        Check.throwsA("require id 9", NoSuchElementException.class, () -> require(repo, 9));
        Check.done();
    }
}
