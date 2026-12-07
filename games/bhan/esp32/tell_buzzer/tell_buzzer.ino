// Game Night buzzer: press the ESP32's BOOT button to call the vote
// (TELL's clue round, HAUNT's day).
// Needs no extra parts. Later, swap in a big arcade button on any free pin.
//
// Arduino IDE: install the "esp32" boards package by Espressif, pick your board,
// fill in the three settings below, upload, then open Serial Monitor at 115200.

#include <WiFi.h>
#include <HTTPClient.h>

// --- settings -----------------------------------------------------------
const char* WIFI_SSID = "YOUR_WIFI_NAME";     // must be a 2.4 GHz network
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
const char* GAME_URL  = "http://192.168.0.100:3000/api/hw"; // the start.bat window prints yours

const int BUTTON_PIN = 0;   // BOOT button is GPIO0 on classic ESP32 and ESP32-S3 dev boards
const int LED_PIN    = 2;   // onboard LED on most classic ESP32 boards; set -1 if yours has none
// ------------------------------------------------------------------------

void blink(int times) {
  if (LED_PIN < 0) return;
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, HIGH); delay(80);
    digitalWrite(LED_PIN, LOW);  delay(80);
  }
}

void sendBuzz() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Not on WiFi yet");
    blink(5);
    return;
  }
  HTTPClient http;
  http.begin(GAME_URL);
  http.addHeader("Content-Type", "application/json");
  int code = http.POST("{\"event\":\"buzzer\"}");
  String reply = code > 0 ? http.getString() : http.errorToString(code);
  http.end();
  Serial.printf("Buzz -> %d %s\n", code, reply.c_str());
  // Two blinks: the vote was called. One: the game wasn't in the clue round. Five: no answer.
  if (code != 200) blink(5);
  else blink(reply.indexOf("vote-called") >= 0 ? 2 : 1);
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  if (LED_PIN >= 0) pinMode(LED_PIN, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.printf("\nConnected. ESP32 address: %s\n", WiFi.localIP().toString().c_str());
  blink(3);
}

void loop() {
  static bool wasUp = true;
  bool up = digitalRead(BUTTON_PIN) == HIGH;
  if (wasUp && !up) {
    delay(25); // debounce
    if (digitalRead(BUTTON_PIN) == LOW) sendBuzz();
  }
  wasUp = up;
  delay(5);
}
