package m28_jvm;

import check.Check;
import java.util.LinkedHashMap;
import java.util.Map;

public class Ex1_LruCache {

    static class LruCache<K, V> {
        private final int max;
        private final Map<K, V> map = new LinkedHashMap<>();

        LruCache(int max) {
            this.max = max;
        }

        V get(K key) {
            if (!map.containsKey(key)) return null;
            V value = map.remove(key);
            map.put(key, value);
            return value;
        }

        void put(K key, V value) {
            map.remove(key);
            if (map.size() == max) map.remove(map.keySet().iterator().next());
            map.put(key, value);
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
