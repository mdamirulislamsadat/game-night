package app.gamenight;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * The phone's game server: the Java twin of platform/server/relay.js, speaking
 * the same protocol (see platform/README.md). It serves the bundled games and
 * passes messages between the host screen and the players' phones. Plain Java
 * with no Android imports, so it can also run on a desktop JVM for testing.
 */
public final class Relay {
    /** Reads a bundled file such as "platform/web/index.html"; null when missing. */
    public interface Assets { byte[] read(String path); }

    /** Told when a room opens (game, title) or closes (null, null). */
    public interface RoomListener { void onRoom(String game, String title); }

    private static final int MAX_PLAYERS = 16;
    private static final int MAX_BODY = 64 * 1024;
    private static final Map<String, String> TYPES = new HashMap<>();
    static {
        TYPES.put("html", "text/html; charset=utf-8");
        TYPES.put("js", "text/javascript; charset=utf-8");
        TYPES.put("css", "text/css; charset=utf-8");
        TYPES.put("json", "application/json; charset=utf-8");
        TYPES.put("svg", "image/svg+xml");
        TYPES.put("png", "image/png");
        TYPES.put("woff2", "font/woff2");
    }

    private final int port;
    private final Assets assets;
    private final boolean app;
    private final String hostKey = randomHex(12);
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private final ScheduledExecutorService pinger = Executors.newSingleThreadScheduledExecutor();
    private volatile ServerSocket server;
    private volatile RoomListener roomListener;

    // Guarded by `this`.
    private String roomGame;
    private String roomTitle;
    private final Map<String, String> roster = new LinkedHashMap<>();
    private final Map<String, List<Stream>> streams = new HashMap<>();
    private Stream hostStream;

    public Relay(int port, Assets assets, boolean app) {
        this.port = port;
        this.assets = assets;
        this.app = app;
    }

    public void setRoomListener(RoomListener listener) { this.roomListener = listener; }

    public void start() throws IOException {
        ServerSocket s = new ServerSocket();
        s.setReuseAddress(true);
        s.bind(new InetSocketAddress(port));
        server = s;
        pool.execute(() -> {
            while (!s.isClosed()) {
                try {
                    Socket socket = s.accept();
                    pool.execute(() -> handle(socket));
                } catch (IOException e) {
                    // closed by stop()
                }
            }
        });
        pinger.scheduleAtFixedRate(this::ping, 15, 15, TimeUnit.SECONDS);
    }

    public void stop() {
        try { if (server != null) server.close(); } catch (IOException ignored) { }
        pinger.shutdownNow();
        synchronized (this) {
            if (hostStream != null) hostStream.close();
            for (List<Stream> list : streams.values()) for (Stream st : list) st.close();
        }
        pool.shutdownNow();
    }

    // ------------------------------------------------------------------
    // Streams (Server-Sent Events)
    // ------------------------------------------------------------------
    private static final class Stream {
        final Socket socket;
        final OutputStream out;

        Stream(Socket socket) throws IOException {
            this.socket = socket;
            this.out = new BufferedOutputStream(socket.getOutputStream());
        }

        synchronized boolean write(String chunk) {
            try {
                out.write(chunk.getBytes(StandardCharsets.UTF_8));
                out.flush();
                return true;
            } catch (IOException e) {
                close();
                return false;
            }
        }

        void close() {
            try { socket.close(); } catch (IOException ignored) { }
        }
    }

    private static String frame(String event, String data) {
        return (event != null ? "event: " + event + "\n" : "") + "data: " + data + "\n\n";
    }

    private Stream openStream(Socket socket) throws IOException {
        socket.setSoTimeout(0);
        Stream s = new Stream(socket);
        s.write("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-cache\r\n"
                + "Connection: keep-alive\r\n\r\nretry: 2000\n\n");
        return s;
    }

    // Blocks until the browser closes the stream.
    private static void waitForClose(InputStream in) {
        try {
            while (in.read() != -1) { /* browsers never send more on a stream */ }
        } catch (IOException ignored) { }
    }

    private void toHost(String data) {
        if (hostStream != null && !hostStream.write(frame(null, data))) hostStream = null;
    }

    private void toPlayers(String to, String event, String data) {
        String chunk = frame(event, data);
        List<List<Stream>> targets = new ArrayList<>();
        if ("*".equals(to)) targets.addAll(streams.values());
        else if (streams.containsKey(to)) targets.add(streams.get(to));
        for (List<Stream> list : targets) {
            for (Iterator<Stream> it = list.iterator(); it.hasNext(); ) if (!it.next().write(chunk)) it.remove();
        }
    }

    private synchronized void ping() {
        for (List<Stream> list : streams.values()) {
            for (Iterator<Stream> it = list.iterator(); it.hasNext(); ) if (!it.next().write(": ping\n\n")) it.remove();
        }
        if (hostStream != null && !hostStream.write(": ping\n\n")) hostStream = null;
    }

    // ------------------------------------------------------------------
    // HTTP
    // ------------------------------------------------------------------
    private void handle(Socket socket) {
        try {
            socket.setSoTimeout(30000);
            InputStream in = new BufferedInputStream(socket.getInputStream());
            String requestLine = readLine(in);
            if (requestLine == null) return;
            String[] parts = requestLine.split(" ");
            if (parts.length < 2) return;
            int length = 0;
            for (String line = readLine(in); line != null && !line.isEmpty(); line = readLine(in)) {
                int c = line.indexOf(':');
                if (c > 0 && line.substring(0, c).trim().equalsIgnoreCase("Content-Length")) length = Integer.parseInt(line.substring(c + 1).trim());
            }
            if (length > MAX_BODY) {
                respondJson(socket, 413, "{\"error\":\"Too much data\"}");
                return;
            }
            String body = new String(readFully(in, length), StandardCharsets.UTF_8);
            String target = parts[1];
            int q = target.indexOf('?');
            String path = q >= 0 ? target.substring(0, q) : target;
            Map<String, String> params = parseQuery(q >= 0 ? target.substring(q + 1) : "");
            route(socket, in, parts[0], path, params, body);
        } catch (Exception e) {
            try { respondJson(socket, 400, "{\"error\":" + quote(String.valueOf(e.getMessage())) + "}"); } catch (Exception ignored) { }
        } finally {
            try { socket.close(); } catch (IOException ignored) { }
        }
    }

    private void route(Socket socket, InputStream in, String method, String path, Map<String, String> params, String body) throws IOException {
        boolean isHost = hostKey.equals(params.get("key"));
        boolean get = method.equals("GET");

        if (get && path.equals("/relay/info")) {
            respondJson(socket, 200, infoJson(isLocal(socket)));
            return;
        }
        if (get && path.equals("/relay/host-events")) {
            if (!isHost) { respondJson(socket, 403, "{\"error\":\"Only the host screen can do that\"}"); return; }
            Stream s = openStream(socket);
            synchronized (this) {
                if (hostStream != null) { hostStream.write(frame("gone", "{}")); hostStream.close(); }
                hostStream = s;
                s.write(frame(null, rosterJson()));
            }
            waitForClose(in);
            synchronized (this) { if (hostStream == s) hostStream = null; }
            return;
        }
        if (get && path.equals("/relay/events")) {
            String pid = params.get("pid");
            Stream s = openStream(socket);
            synchronized (this) {
                if (pid == null || !roster.containsKey(pid)) { s.write(frame("gone", "{}")); return; }
                List<Stream> list = streams.get(pid);
                if (list == null) streams.put(pid, list = new ArrayList<>());
                list.add(s);
                s.write(frame("room", roomJson()));
                toHost(rosterJson());
            }
            waitForClose(in);
            synchronized (this) {
                List<Stream> list = streams.get(pid);
                if (list != null) list.remove(s);
                toHost(rosterJson());
            }
            return;
        }

        if (method.equals("POST")) {
            switch (path) {
                case "/relay/join": respondJson(socket, 200, join(params.get("pid"), params.get("name"))); return;
                case "/relay/act": {
                    String pid = params.get("pid");
                    String data = oneLine(body);
                    synchronized (this) {
                        if (pid == null || !roster.containsKey(pid)) { respondJson(socket, 404, "{\"error\":\"Unknown player, join again\"}"); return; }
                        toHost("{\"type\":\"act\",\"pid\":" + quote(pid) + ",\"data\":" + data + "}");
                    }
                    respondJson(socket, 200, "{\"ok\":true}");
                    return;
                }
                case "/api/hw": {
                    String data = oneLine(body);
                    boolean forwarded;
                    synchronized (this) {
                        forwarded = hostStream != null;
                        toHost("{\"type\":\"hw\",\"data\":" + data + "}");
                    }
                    respondJson(socket, 200, "{\"ok\":true,\"forwarded\":" + forwarded + "}");
                    return;
                }
                default:
                    break;
            }
            if (!isHost) { respondJson(socket, 403, "{\"error\":\"Only the host screen can do that\"}"); return; }
            RoomListener listener = roomListener;
            switch (path) {
                case "/relay/host": {
                    String game = params.get("game") == null ? "" : params.get("game");
                    String title = params.get("title") == null ? game : params.get("title");
                    synchronized (this) {
                        roomGame = game;
                        roomTitle = title;
                        toPlayers("*", "room", roomJson());
                    }
                    if (listener != null) listener.onRoom(game, title);
                    respondJson(socket, 200, "{\"ok\":true}");
                    return;
                }
                case "/relay/close":
                case "/relay/shutdown": // the app keeps running; the room just closes
                    synchronized (this) {
                        roomGame = null;
                        roomTitle = null;
                        toPlayers("*", "room", "null");
                    }
                    if (listener != null) listener.onRoom(null, null);
                    respondJson(socket, 200, "{\"ok\":true}");
                    return;
                case "/relay/send":
                    synchronized (this) {
                        for (String line : body.split("\n")) {
                            int tab = line.indexOf('\t');
                            if (tab > 0) toPlayers(line.substring(0, tab), null, line.substring(tab + 1).replace('\r', ' '));
                        }
                    }
                    respondJson(socket, 200, "{\"ok\":true}");
                    return;
                case "/relay/kick": {
                    String pid = params.get("pid");
                    synchronized (this) {
                        roster.remove(pid);
                        List<Stream> list = streams.remove(pid);
                        if (list != null) for (Stream st : list) { st.write(frame("gone", "{}")); st.close(); }
                        toHost(rosterJson());
                    }
                    respondJson(socket, 200, "{\"ok\":true}");
                    return;
                }
                default:
                    break;
            }
        }
        if (get) { serveStatic(socket, path); return; }
        respondJson(socket, 404, "{\"error\":\"Not found\"}");
    }

    private synchronized String join(String pid, String rawName) {
        String want = rawName == null ? "" : rawName.replaceAll("\\s+", " ").trim();
        if (want.length() > 16) want = want.substring(0, 16).trim();
        if (want.isEmpty()) throw new IllegalArgumentException("Pick a name");
        if (pid == null || !roster.containsKey(pid)) {
            if (roster.size() >= MAX_PLAYERS) throw new IllegalArgumentException("The room is full (" + MAX_PLAYERS + " players)");
            pid = randomHex(6);
        }
        List<String> taken = new ArrayList<>();
        for (Map.Entry<String, String> e : roster.entrySet()) if (!e.getKey().equals(pid)) taken.add(e.getValue().toLowerCase(Locale.ROOT));
        String name = want;
        for (int i = 2; taken.contains(name.toLowerCase(Locale.ROOT)); i++) name = want + " " + i;
        roster.put(pid, name);
        toHost(rosterJson());
        return "{\"pid\":" + quote(pid) + ",\"name\":" + quote(name) + ",\"room\":" + roomJson() + "}";
    }

    private void serveStatic(Socket socket, String rawPath) throws IOException {
        String path = URLDecoder.decode(rawPath, "UTF-8");
        if (path.equals("/") || path.equals("/join")) {
            redirect(socket, path.equals("/join") ? "/platform/web/#join" : "/platform/web/");
            return;
        }
        boolean allowed = path.startsWith("/platform/web/") || path.startsWith("/games/") || path.equals("/platform/web");
        if (!allowed || path.contains("..") || path.contains("\\")) { respondJson(socket, 404, "{\"error\":\"Not found\"}"); return; }
        String rel = path.substring(1);
        if (rel.endsWith("/")) rel += "index.html";
        byte[] data = assets.read(rel);
        if (data == null && assets.read(rel + "/index.html") != null) { redirect(socket, path + "/"); return; }
        if (data == null) { respondJson(socket, 404, "{\"error\":\"Not found\"}"); return; }
        String ext = rel.substring(rel.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        String type = TYPES.containsKey(ext) ? TYPES.get(ext) : "application/octet-stream";
        respond(socket, 200, type, data, "Cache-Control: no-cache\r\n");
    }

    // ------------------------------------------------------------------
    // JSON and helpers
    // ------------------------------------------------------------------
    private synchronized String roomJson() {
        return roomGame == null ? "null" : "{\"game\":" + quote(roomGame) + ",\"title\":" + quote(roomTitle) + "}";
    }

    private String rosterJson() {
        StringBuilder sb = new StringBuilder("{\"type\":\"roster\",\"players\":[");
        boolean first = true;
        for (Map.Entry<String, String> e : roster.entrySet()) {
            List<Stream> list = streams.get(e.getKey());
            if (!first) sb.append(',');
            first = false;
            sb.append("{\"pid\":").append(quote(e.getKey())).append(",\"name\":").append(quote(e.getValue()))
                    .append(",\"online\":").append(list != null && !list.isEmpty()).append('}');
        }
        return sb.append("]}").toString();
    }

    private String infoJson(boolean local) {
        StringBuilder urls = new StringBuilder("[");
        List<String> ips = ownAddresses();
        for (int i = 0; i < ips.size(); i++) urls.append(i > 0 ? "," : "").append(quote("http://" + ips.get(i) + ":" + port));
        urls.append(']');
        return "{\"urls\":" + urls + ",\"hostKey\":" + (local ? quote(hostKey) : "null") + ",\"room\":" + roomJson() + ",\"app\":" + app + "}";
    }

    /** This device's IPv4 addresses, home WiFi ranges first. */
    public static List<String> ownAddresses() {
        List<String> out = new ArrayList<>();
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress a : Collections.list(ni.getInetAddresses())) if (a instanceof Inet4Address) out.add(a.getHostAddress());
            }
        } catch (Exception ignored) { }
        Collections.sort(out, (a, b) -> rank(a) - rank(b));
        return out;
    }

    private static int rank(String ip) {
        return ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : 2;
    }

    private static boolean isLocal(Socket socket) {
        InetAddress a = socket.getInetAddress();
        return a.isLoopbackAddress() || ownAddresses().contains(a.getHostAddress());
    }

    // A player's message must stay one line so it can't split the event stream.
    private static String oneLine(String body) {
        String data = body.replace('\r', ' ').replace('\n', ' ').trim();
        if (data.isEmpty()) return "{}";
        if (!data.startsWith("{") || !data.endsWith("}")) throw new IllegalArgumentException("Bad JSON");
        return data;
    }

    static String quote(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': sb.append("\\\""); break;
                case '\\': sb.append("\\\\"); break;
                case '\n': sb.append("\\n"); break;
                case '\r': sb.append("\\r"); break;
                case '\t': sb.append("\\t"); break;
                default:
                    if (c < 0x20) sb.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    else sb.append(c);
            }
        }
        return sb.append('"').toString();
    }

    private static String randomHex(int bytes) {
        byte[] b = new byte[bytes];
        new SecureRandom().nextBytes(b);
        StringBuilder sb = new StringBuilder();
        for (byte x : b) sb.append(String.format(Locale.ROOT, "%02x", x & 0xff));
        return sb.toString();
    }

    private static Map<String, String> parseQuery(String query) throws IOException {
        Map<String, String> out = new HashMap<>();
        for (String pair : query.split("&")) {
            if (pair.isEmpty()) continue;
            int eq = pair.indexOf('=');
            String k = URLDecoder.decode(eq >= 0 ? pair.substring(0, eq) : pair, "UTF-8");
            String v = eq >= 0 ? URLDecoder.decode(pair.substring(eq + 1), "UTF-8") : "";
            out.put(k, v);
        }
        return out;
    }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        int c;
        boolean any = false;
        while ((c = in.read()) != -1) {
            any = true;
            if (c == '\n') break;
            if (c != '\r') buf.write(c);
            if (buf.size() > 8192) throw new IOException("Header too long");
        }
        return any ? new String(buf.toByteArray(), StandardCharsets.ISO_8859_1) : null;
    }

    private static byte[] readFully(InputStream in, int length) throws IOException {
        byte[] out = new byte[length];
        int read = 0;
        while (read < length) {
            int n = in.read(out, read, length - read);
            if (n < 0) throw new IOException("Body cut short");
            read += n;
        }
        return out;
    }

    private static void respond(Socket socket, int code, String type, byte[] body, String extraHeaders) throws IOException {
        String status = code == 200 ? "OK" : code == 302 ? "Found" : code == 403 ? "Forbidden" : code == 404 ? "Not Found" : code == 413 ? "Payload Too Large" : "Bad Request";
        OutputStream out = socket.getOutputStream();
        out.write(("HTTP/1.1 " + code + " " + status + "\r\nContent-Type: " + type + "\r\nContent-Length: " + body.length
                + "\r\nConnection: close\r\n" + extraHeaders + "\r\n").getBytes(StandardCharsets.ISO_8859_1));
        out.write(body);
        out.flush();
    }

    private static void respondJson(Socket socket, int code, String json) throws IOException {
        respond(socket, code, "application/json; charset=utf-8", json.getBytes(StandardCharsets.UTF_8), "Cache-Control: no-store\r\n");
    }

    private static void redirect(Socket socket, String location) throws IOException {
        respond(socket, 302, "text/plain", new byte[0], "Location: " + location + "\r\n");
    }
}
