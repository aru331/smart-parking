// Smart-parking: ESP32 + HC-SR04 -> POST /api/sensor
// Wokwi-да да, нақты ESP32-де де жұмыс істейді.
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

// Wokwi-да Wi-Fi: "Wokwi-GUEST", құпиясөзсіз.
const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";

const char* API_URL = "https://smart-parking-nine-eta.vercel.app/api/sensor";
const char* API_KEY = "ОСЫНДА_SENSOR_API_KEY_ЖАЗЫҢЫЗ"; // GitHub-қа жүктемеңіз!

const char* LOT_ID = "station"; // station | embankment | airport
const char* SPOT_LABEL = "A2";  // A1..C8

const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const unsigned long SEND_INTERVAL_MS = 5000;

float readDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30 мс timeout
  if (duration == 0) return 400.0;                // эхо жоқ = бос
  return duration * 0.0343 / 2.0;
}

void connectWifi() {
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" OK");
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  connectWifi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWifi();

  float d = readDistanceCm();
  Serial.printf("distance: %.1f cm\n", d);

  WiFiClientSecure client;
  client.setInsecure(); // демо: сертификатты тексермейді (есепте шектеу ретінде жазыңыз)
  HTTPClient http;
  if (http.begin(client, API_URL)) {
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-api-key", API_KEY);
    String body = String("{\"lot_id\":\"") + LOT_ID + "\",\"label\":\"" + SPOT_LABEL +
                  "\",\"distance_cm\":" + String(d, 1) + "}";
    int code = http.POST(body);
    Serial.printf("HTTP %d\n", code);
    http.end();
  }
  delay(SEND_INTERVAL_MS);
}
