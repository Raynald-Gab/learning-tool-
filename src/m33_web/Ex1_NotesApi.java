package m33_web;

import check.Check;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/*
 * 33.1  A notes API
 *
 * Write the handle method of a small notes service.
 *
 * - GET /notes returns 200 and all notes, one per line (an empty body when there are none)
 * - POST /notes with the note as the body adds it. Return 201 and the note's number,
 *   starting at 1. A blank body gives 400
 * - GET /notes/2 returns 200 and that note, or 404 if it does not exist or the number is
 *   not a number
 * - Any other method gives 405
 *
 * Use reply(exchange, status, text) to answer. The server and the client for the checks are
 * ready.
 */
public class Ex1_NotesApi {

    static final List<String> notes = new CopyOnWriteArrayList<>();

    static void handle(HttpExchange exchange) throws IOException {
        reply(exchange, 500, "TODO");
    }

    static void reply(HttpExchange exchange, int status, String text) throws IOException {
        byte[] body = text.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
        if (body.length > 0) exchange.getResponseBody().write(body);
        exchange.close();
    }

    // ---------------- checks (no need to change) ----------------
    static int port;
    static final HttpClient client = HttpClient.newHttpClient();

    static String call(String method, String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> r = client.send(request, HttpResponse.BodyHandlers.ofString());
        return r.statusCode() + " " + r.body();
    }

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
        server.createContext("/notes", Ex1_NotesApi::handle);
        server.start();
        port = server.getAddress().getPort();
        Check.equal("no notes yet", "200 ", () -> call("GET", "/notes", null));
        Check.equal("add a note", "201 1", () -> call("POST", "/notes", "buy milk"));
        Check.equal("add another", "201 2", () -> call("POST", "/notes", "learn Java"));
        Check.equal("list them", "200 buy milk\nlearn Java", () -> call("GET", "/notes", null));
        Check.equal("get note 2", "200 learn Java", () -> call("GET", "/notes/2", null));
        Check.equal("note 9 does not exist", "404", () -> call("GET", "/notes/9", null).substring(0, 3));
        Check.equal("note abc", "404", () -> call("GET", "/notes/abc", null).substring(0, 3));
        Check.equal("a blank note", "400", () -> call("POST", "/notes", "  ").substring(0, 3));
        Check.equal("DELETE is not allowed", "405", () -> call("DELETE", "/notes", null).substring(0, 3));
        server.stop(0);
        Check.done();
    }
}
