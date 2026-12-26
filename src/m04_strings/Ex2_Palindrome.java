package m04_strings;

import check.Check;

/*
 * 4.2  Palindromes
 *
 * A palindrome reads the same in both directions. Write isPalindrome so it ignores spaces
 * and letter case: "Never odd or even" is a palindrome.
 *
 * Then write countVowels, which counts a, e, i, o and u in either case.
 */
public class Ex2_Palindrome {

    static boolean isPalindrome(String text) {
        return false; // TODO
    }

    static int countVowels(String text) {
        return 0; // TODO: a for loop with charAt works well (see the StringBuilder example)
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
