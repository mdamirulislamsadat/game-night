package app.gamenight;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Runs the app's Java relay on a desktop JVM, serving files from the project
 * folder, so platform/test/relay.test.js can check it speaks the same protocol
 * as the Node relay. Not part of the APK.
 *
 *   java -cp <classes> app.gamenight.DesktopRelay <project-root> <port>
 */
public final class DesktopRelay {
    public static void main(String[] args) throws Exception {
        Path root = Paths.get(args[0]).toAbsolutePath().normalize();
        int port = Integer.parseInt(args[1]);
        Relay relay = new Relay(port, path -> {
            try {
                Path file = root.resolve(path).normalize();
                return file.startsWith(root) && Files.isRegularFile(file) ? Files.readAllBytes(file) : null;
            } catch (Exception e) {
                return null;
            }
        }, false);
        relay.start();
        System.out.println("Java relay listening on " + port);
        // The protocol test holds this process's input open; when the test ends or
        // is killed, the input closes and the relay stops with it.
        while (System.in.read() != -1) { }
        System.exit(0);
    }
}
