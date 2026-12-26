package m34_sockets;

import check.Check;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

public class Ex1_CommandServer {

    static String answer(String line) {
        if (line.startsWith("UPPER ")) return line.substring(6).toUpperCase();
        if (line.equals("QUIT")) return "bye";
        String[] parts = line.split(" ");
        if (parts.length == 3 && parts[0].equals("ADD")) {
            try {
                return String.valueOf(Integer.parseInt(parts[1]) + Integer.parseInt(parts[2]));
            } catch (NumberFormatException e) {
                return "ERROR ADD needs two whole numbers";
            }
        }
        return "ERROR unknown command";
    }

    static void handle(Socket client) {
        try (client;
             var in = new BufferedReader(new InputStreamReader(client.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintWriter(client.getOutputStream(), true, StandardCharsets.UTF_8)) {
            String line;
            while ((line = in.readLine()) != null) {
                out.println(answer(line));
                if (line.equals("QUIT")) return;
            }
        } catch (IOException e) {
            System.out.println("      (a client disconnected: " + e.getMessage() + ")");
        }
    }

    static void serve(ServerSocket server) {
        while (true) {
            try {
                Socket client = server.accept();
                Thread.startVirtualThread(() -> handle(client));
            } catch (IOException e) {
                return; // the server was closed
            }
        }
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
