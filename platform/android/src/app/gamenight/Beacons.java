package app.gamenight;

import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * "A game is open here" announcements over WiFi broadcast, so phones find
 * rooms without typing addresses. The laptop server sends the same beacons.
 */
final class Beacons {
    static final int PORT = 47777;

    private final int httpPort;
    private final Map<String, JSONObject> seen = new ConcurrentHashMap<>();
    private volatile String payload; // null while this phone isn't hosting
    private volatile boolean running;
    private volatile DatagramSocket receiver;

    Beacons(int httpPort) { this.httpPort = httpPort; }

    void setRoom(String game, String title) {
        if (game == null) { payload = null; return; }
        try {
            payload = new JSONObject().put("t", "gamenight").put("v", 1).put("game", game).put("title", title).put("port", httpPort).toString();
        } catch (JSONException e) {
            payload = null;
        }
    }

    void start() {
        running = true;
        new Thread(this::sendLoop, "beacon-send").start();
        new Thread(this::receiveLoop, "beacon-receive").start();
    }

    void stop() {
        running = false;
        DatagramSocket r = receiver;
        if (r != null) r.close();
    }

    /** Rooms heard in the last few seconds, as JSON for the launcher page. */
    String roomsJson() {
        JSONArray out = new JSONArray();
        long now = System.currentTimeMillis();
        for (JSONObject room : seen.values()) {
            if (now - room.optLong("at") > 5000) continue;
            try {
                out.put(new JSONObject().put("ip", room.optString("ip")).put("port", room.optInt("port"))
                        .put("game", room.optString("game")).put("title", room.optString("title")));
            } catch (JSONException ignored) { }
        }
        return out.toString();
    }

    private void sendLoop() {
        try (DatagramSocket socket = new DatagramSocket()) {
            socket.setBroadcast(true);
            while (running) {
                String p = payload;
                if (p != null) {
                    byte[] bytes = p.getBytes(StandardCharsets.UTF_8);
                    for (InetAddress target : broadcastAddresses()) {
                        try { socket.send(new DatagramPacket(bytes, bytes.length, target, PORT)); } catch (Exception ignored) { }
                    }
                }
                Thread.sleep(1500);
            }
        } catch (Exception ignored) {
            // the app is closing
        }
    }

    private void receiveLoop() {
        try {
            DatagramSocket socket = new DatagramSocket(null);
            socket.setReuseAddress(true);
            socket.setBroadcast(true);
            socket.bind(new InetSocketAddress(PORT));
            receiver = socket;
            byte[] buf = new byte[2048];
            while (running) {
                DatagramPacket packet = new DatagramPacket(buf, buf.length);
                socket.receive(packet);
                String ip = packet.getAddress().getHostAddress();
                if (Relay.ownAddresses().contains(ip)) continue; // our own room
                try {
                    JSONObject o = new JSONObject(new String(packet.getData(), 0, packet.getLength(), StandardCharsets.UTF_8));
                    if (!"gamenight".equals(o.optString("t"))) continue;
                    seen.put(ip, new JSONObject().put("ip", ip).put("port", o.optInt("port"))
                            .put("game", o.optString("game")).put("title", o.optString("title")).put("at", System.currentTimeMillis()));
                } catch (JSONException ignored) { }
            }
        } catch (Exception ignored) {
            // closed by stop()
        }
    }

    private static List<InetAddress> broadcastAddresses() {
        List<InetAddress> out = new ArrayList<>();
        try {
            out.add(InetAddress.getByName("255.255.255.255"));
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InterfaceAddress a : ni.getInterfaceAddresses()) if (a.getBroadcast() != null) out.add(a.getBroadcast());
            }
        } catch (Exception ignored) { }
        return out;
    }
}
