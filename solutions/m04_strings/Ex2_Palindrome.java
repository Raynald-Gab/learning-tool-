package m04_strings;

import check.Check;

public class Ex2_Palindrome {

    static boolean isPalindrome(String text) {
        String clean = text.replace(" ", "").toLowerCase();
        return new StringBuilder(clean).reverse().toString().equals(clean);
    }

    static int countVowels(String text) {
        int count = 0;
        for (int i = 0; i < text.length(); i++) {
            char c = Character.toLowerCase(text.charAt(i));
            if ("aeiou".indexOf(c) >= 0) count++;
        }
        return count;
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        Check.equal("level", true, () -> isPalindrome("level"));
        Check.equal("Never odd or even", true, () -> isPalindrome("Never odd or even"));
        Check.equal("java", false, () -> isPalindrome("java"));
        Check.equal("vowels in Education", 5, () -> countVowels("Education"));
        Check.equal("vowels in rhythm", 0, () -> countVowels("rhythm"));
        Check.done();
    }
}
