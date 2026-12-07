package app.gamenight;

import android.app.Activity;
import android.content.Context;
import android.net.wifi.WifiManager;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The whole app: a full-screen WebView showing the games, a local game server
 * so this phone can host, and room discovery so it can join. Everything lives
 * in app-private storage, so uninstalling removes it all.
 */
public class MainActivity extends Activity {
    static final int PORT = 47800;

    private WebView web;
    private Relay relay;
    private Beacons beacons;
    private TextToSpeech tts;
    private boolean ttsReady;
    private final List<String> ttsQueue = new ArrayList<>();
    private WifiManager.MulticastLock multicast;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        WifiManager wifi = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wifi != null) {
            multicast = wifi.createMulticastLock("gamenight");
            multicast.setReferenceCounted(false);
            multicast.acquire(); // some phones drop broadcast packets without this
        }

        tts = new TextToSpeech(this, status -> runOnUiThread(() -> {
            if (status != TextToSpeech.SUCCESS) return;
            tts.setLanguage(Locale.UK);
            tts.setPitch(0.85f);
            tts.setSpeechRate(0.92f);
            ttsReady = true;
            for (String t : ttsQueue) speakNow(t);
            ttsQueue.clear();
        }));

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Arcade");
        web.setBackgroundColor(0xFF0C0B0E);
        setContentView(web);

        beacons = new Beacons(PORT);
        beacons.start();
        relay = new Relay(PORT, this::readAsset, true);
        relay.setRoomListener(beacons::setRoom);
        new Thread(() -> {
            try { relay.start(); } catch (Exception e) { /* port busy: an earlier copy is still serving */ }
            runOnUiThread(() -> web.loadUrl("http://127.0.0.1:" + PORT + "/platform/web/"));
        }, "relay-start").start();
    }

    private byte[] readAsset(String path) {
        try (InputStream in = getAssets().open("www/" + path)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            return out.toByteArray();
        } catch (Exception e) {
            return null;
        }
    }

    private void speakNow(String text) {
        tts.speak(text, TextToSpeech.QUEUE_ADD, null, "gn" + System.nanoTime());
    }

    /** What the web pages can call as window.Arcade. */
    private final class Bridge {
        @JavascriptInterface
        public String rooms() { return beacons.roomsJson(); }

        @JavascriptInterface
        public void speak(String text) {
            runOnUiThread(() -> {
                if (ttsReady) speakNow(text);
                else ttsQueue.add(text);
            });
        }

        @JavascriptInterface
        public void stopSpeaking() { runOnUiThread(() -> { if (ttsReady) tts.stop(); }); }
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (relay != null) relay.stop();
        if (beacons != null) beacons.stop();
        if (tts != null) tts.shutdown();
        if (multicast != null && multicast.isHeld()) multicast.release();
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
