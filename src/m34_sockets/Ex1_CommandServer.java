package m34_sockets;

import check.Check;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/*
 * 34.1  A command server
 *
 * Write a server where each line from the client is a command:
 *
 * - UPPER some text answers SOME TEXT
 * - ADD 2 3 answers 5
 * - QUIT answers bye and closes the connection
 * - Anything else, including ADD 2 x, answers a line that starts with ERROR
 *
 * serve(server) accepts clients until the server socket is closed. A silent client must not
 * block the others.
 */
public class Ex1_CommandServer {

    static String answer(String line) {
        return "ERROR not written yet"; // TODO
    }

    static void handle(Socket client) {
        // TODO: read lines, send answers, stop after QUIT, always close the socket
    }

    static void serve(ServerSocket server) {
        // TODO: accept clients in a loop, one virtual thread for each
    }

    // ---------------- checks (no need to change) ----------------
    static class Client implements AutoCloseable {
        final Socket socket;
        final BufferedReader in;
        final PrintWriter out;

        Client(int port) throws IOException {
            socket = new Socket("localhost", port);
            socket.setSoTimeout(1000);
            in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            out = new PrintWriter(socket.getOutputStream(), true, StandardCharsets.UTF_8);
        }

        String ask(String line) throws IOException {
            out.println(line);
            return in.readLine();
        }

        public void close() throws IOException {
            socket.close();
        }
    }

    public static void main(String[] args) throws IOException {
        Check.equal("answer(UPPER)", "HI THERE", () -> answer("UPPER hi there"));
        Check.equal("answer(ADD)", "5", () -> answer("ADD 2 3"));
        Check.isTrue("answer(ADD 2 x) is an error", () -> answer("ADD 2 x").startsWith("ERROR"));

        ServerSocket server = new ServerSocket(0);
        Thread.ofPlatform().daemon().start(() -> serve(server));
        int port = server.getLocalPort();
        Check.equal("two commands on one connection", "ABC 42", () -> {
            try (Client c = new Client(port)) {
                return c.ask("UPPER abc") + " " + c.ask("ADD 40 2");
            }
        });
        Check.equal("a silent client does not block others", "7", () -> {
            try (Client silent = new Client(port); Client c = new Client(port)) {
                return c.ask("ADD 3 4");
            }
        });
        Check.equal("QUIT says bye, then the line is closed", "bye null", () -> {
            try (Client c = new Client(port)) {
                return c.ask("QUIT") + " " + c.in.readLine();
            }
        });
        server.close();
        Check.done();
    }
}
