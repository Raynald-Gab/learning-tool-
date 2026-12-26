package m16_exceptions;

import check.Check;

public class Ex2_Registration {

    static class ValidationException extends RuntimeException {
        final String field;

        ValidationException(String field, String message, Throwable cause) {
            super(message, cause);
            this.field = field;
        }
    }

    static String register(String username, String age) {
        if (username == null || username.isBlank()) {
            throw new ValidationException("username", "username is required", null);
        }
        int years;
        try {
            years = Integer.parseInt(age);
        } catch (NumberFormatException e) {
            throw new ValidationException("age", "age must be a number", e);
        }
        if (years < 13) throw new ValidationException("age", "age must be at least 13", null);
        return "Welcome, " + username;
    }

    // ---------------- checks (no need to change) ----------------
    static ValidationException problem(String username, String age) {
        try {
            register(username, age);
        } catch (ValidationException e) {
            return e;
        }
        throw new IllegalStateException("nothing was thrown");
    }

    public static void main(String[] args) {
        Check.equal("valid", "Welcome, ana", () -> register("ana", "19"));
        Check.equal("blank username", "username is required", () -> problem("  ", "19").getMessage());
        Check.equal("null username, field", "username", () -> problem(null, "19").field);
        Check.equal("age is text", "age must be a number", () -> problem("ana", "ten").getMessage());
        Check.isTrue("the cause is kept", () -> problem("ana", "ten").getCause() instanceof NumberFormatException);
        Check.equal("too young", "age must be at least 13", () -> problem("ana", "12").getMessage());
        Check.done();
    }
}
