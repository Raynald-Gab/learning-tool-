package m32_design;

import check.Check;
import java.util.ArrayList;
import java.util.List;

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
            to.add(address);
            return this;
        }

        Builder subject(String subject) {
            this.subject = subject;
            return this;
        }

        Builder body(String body) {
            this.body = body;
            return this;
        }

        Email build() {
            if (to.isEmpty()) throw new IllegalStateException("An email needs a recipient");
            return new Email(List.copyOf(to), subject, body);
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
