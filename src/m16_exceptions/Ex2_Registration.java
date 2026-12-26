package m16_exceptions;

import check.Check;

/*
 * 16.2  Your own exception
 *
 * Finish register(username, age). It returns "Welcome, <username>", or throws
 * ValidationException with the right field and message:
 *
 * - username null or blank: field "username", message "username is required"
 * - age is not a number: field "age", message "age must be a number", and the
 *   NumberFormatException as the cause
 * - age below 13: field "age", message "age must be at least 13"
 */
public class Ex2_Registration {

    static class ValidationException extends RuntimeException {
        final String field;

        ValidationException(String field, String message, Throwable cause) {
            this.field = null; // TODO: also give message and cause to the parent class
        }
    }

    static String register(String username, String age) {
        return ""; // TODO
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
