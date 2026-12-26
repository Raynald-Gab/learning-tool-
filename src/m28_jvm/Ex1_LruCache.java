package m28_jvm;

import check.Check;
import java.util.LinkedHashMap;
import java.util.Map;

/*
 * 28.1  A cache that does not leak
 *
 * Build LruCache<K, V> with a maximum size. When it is full and a new key arrives, it drops
 * the entry that was used least recently. Both get and put count as using.
 *
 * - get(key) returns the value or null
 * - put(key, value) adds or replaces
 * - size()
 */
public class Ex1_LruCache {

    static class LruCache<K, V> {
        private final int max;
        private final Map<K, V> map = new LinkedHashMap<>();

        LruCache(int max) {
            this.max = max;
        }

        V get(K key) {
            return map.get(key); // TODO: this does not count as "used"
        }

        void put(K key, V value) {
            map.put(key, value); // TODO: this grows forever
        }

        int size() {
            return map.size();
        }
    }

    // ---------------- checks (no need to change) ----------------
    public static void main(String[] args) {
        LruCache<String, Integer> c = new LruCache<>(2);
        Check.equal("two entries", 2, () -> { c.put("a", 1); c.put("b", 2); return c.size(); });
        Check.equal("a third pushes one out", 2, () -> { c.get("a"); c.put("c", 3); return c.size(); });
        Check.equal("b was used least recently", null, () -> c.get("b"));
        Check.equal("a survived because we read it", 1, () -> c.get("a"));
        Check.equal("replacing does not push anything out", 3, () -> { c.put("a", 10); return c.get("c"); });
        Check.equal("the new value is there", 10, () -> c.get("a"));
        Check.equal("a million puts, still 2", 2, () -> {
            for (int i = 0; i < 1_000_000; i++) c.put("k" + i, i);
            return c.size();
        });
        Check.done();
    }
}
