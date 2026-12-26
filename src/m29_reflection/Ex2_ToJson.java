package m29_reflection;

import check.Check;
import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.util.ArrayList;
import java.util.List;

/*
 * 29.2  Objects to JSON
 *
 * Write toJson(record) for any record, using reflection:
 *
 * - Strings get quotes, numbers and booleans do not, and null becomes null
 * - Records inside records work too
 *
 * new Person("Ana", 19, new City("Cebu")) gives
 * {"name":"Ana","age":19,"city":{"name":"Cebu"}}.
 */
public class Ex2_ToJson {

    static String toJson(Record r) throws ReflectiveOperationException {
        return "{}"; // TODO: loop over r.getClass().getRecordComponents()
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
