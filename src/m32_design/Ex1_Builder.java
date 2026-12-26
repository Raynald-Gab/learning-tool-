package m32_design;

import check.Check;
import java.util.ArrayList;
import java.util.List;

/*
 * 32.1  A readable builder
 *
 * Finish the builder for Email.
 *
 * - to may be called several times and collects the addresses
 * - subject and body are optional and default to empty text
 * - build() throws IllegalStateException when there is no recipient
 * - Changing the builder after build() must not change an Email that already exists
 */
public class Ex1_Builder {

    record Email(List<String> to, String subject, String body) {
        static Builder builder() {
            return new Builder();
        }
    }

    static class Builder {
        private final List<String> to = new ArrayList<>();
        private String subject = "";
        private String body = "";

        Builder to(String address) {
            return this; // TODO
        }

        Builder subject(String subject) {
            return this; // TODO
        }

        Builder body(String body) {
            return this; // TODO
        }

        Email build() {
            return new Email(to, subject, body); // TODO: check and protect
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("full email", new Email(List.of("a@x.com", "b@x.com"), "Hi", "Text"), () ->
                Email.builder().to("a@x.com").to("b@x.com").subject("Hi").body("Text").build());
        Check.equal("optional parts are empty", "", () -> Email.builder().to("a@x.com").build().subject());
        Check.throwsA("no recipient", IllegalStateException.class, () -> Email.builder().subject("Hi").build());
        Check.equal("a finished email does not change", 1, () -> {
            Builder b = Email.builder().to("a@x.com");
            Email first = b.build();
            b.to("late@x.com");
            return first.to().size();
        });
        Check.done();
    }
}
