package m29_reflection;

import check.Check;
import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.util.ArrayList;
import java.util.List;

public class Ex2_ToJson {

    static String toJson(Record r) throws ReflectiveOperationException {
        List<String> parts = new ArrayList<>();
        for (RecordComponent c : r.getClass().getRecordComponents()) {
            Method accessor = c.getAccessor();
            accessor.setAccessible(true);
            parts.add("\"" + c.getName() + "\":" + value(accessor.invoke(r)));
        }
        return "{" + String.join(",", parts) + "}";
    }

    static String value(Object o) throws ReflectiveOperationException {
        if (o instanceof Record r) return toJson(r);
        if (o instanceof String s) return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
        return String.valueOf(o);
    }

    // ---------------- checks (no need to change) ----------------
    record City(String name) {}

    record Person(String name, int age, City city) {}

    record Flags(boolean on, String note) {}

    public static void main(String[] args) {
        Check.equal("simple", "{\"name\":\"Cebu\"}", () -> toJson(new City("Cebu")));
        Check.equal("nested", "{\"name\":\"Ana\",\"age\":19,\"city\":{\"name\":\"Cebu\"}}",
                () -> toJson(new Person("Ana", 19, new City("Cebu"))));
        Check.equal("boolean and null", "{\"on\":true,\"note\":null}", () -> toJson(new Flags(true, null)));
        Check.done();
    }
}
