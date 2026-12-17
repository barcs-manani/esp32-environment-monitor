#include <HTTPClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <DHT.h>
#include <Preferences.h>

#define WIFI_SSID "Your WiFi Name"
#define WIFI_PASSWORD ""
#define DHT_PIN 5

const char* NS = "neck-starring-annual-peers.trycloudflare.com";
String HOST_NAME = "https://" + String(NS);
String PATH_NAME = "/api/readings";

DHT dht_22(DHT_PIN, DHT22);

// Sensor query interval
const unsigned long INTERVAL = 30000;
unsigned long lastMeasurement = 0;

// Storage
Preferences preferences;
unsigned long nextReadingId = 1;
unsigned long oldestPendingId = 1;

void initializeFlashMemory() {
  Serial.println("Initializing Flash memory...");

  if (!preferences.begin("env-data", false)) {
    Serial.println("[FLASH][ERROR] ~ Failed to initialize Preferences!");
    while (true) {
      delay(1000);
    }
  }

  nextReadingId = preferences.getULong("nextId", 1);
  oldestPendingId = preferences.getULong("oldestId", 1);

  Serial.print("Next reading ID: ");
  Serial.println(nextReadingId);

  Serial.print("Oldest pending ID: ");
  Serial.println(oldestPendingId);
}

void initializeWiFi() {
  Serial.println("Initializing WiFi");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi ");
  Serial.print(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) {
    delay(200);
    Serial.print(".");
  }
  Serial.println("Connected!");

  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void testDNSResolution() {
  IPAddress serverIP;
  Serial.println("Testing DNS resolution...");
  if (WiFi.hostByName(NS, serverIP)) {
    Serial.print("Cloudflare IP: ");
    Serial.println(serverIP);
    if (serverIP == "0.0.0.0") {
      Serial.println("[NETWORK][WARN] ~ Invalid connection: check hostname.");
    }
  } else {
    Serial.println("[NETWORK][ERROR] ~ DNS resolution failed!");
  }
}

void setup() {
  // put your setup code here, to run once:
  Serial.begin(115200);
  delay(200);

  initializeFlashMemory();

  Serial.println("Initialize DHT22 Sensor");
  dht_22.begin();

  initializeWiFi();

  Serial.println("Setup done!");

  const unsigned long start = millis();
  lastMeasurement = start;
}

void readSavedReading(unsigned long id) {
  String key = "reading_" + String(id);
  if (!preferences.isKey(key.c_str())) {
    Serial.println("[FLASH][ERROR] ~ Reading does not exist!");
    return;
  }
  String payload = preferences.getString(key.c_str(), "");
  Serial.println("[FLASH] ~ Retrieved reading:");
  Serial.println("ID: " + String(id));
  Serial.println("Payload: " + payload);
}

String getNextPendingReading() {
  // Check empty queue
  if (oldestPendingId >= nextReadingId) {
    Serial.println("[FLASH] ~ Memory queue is empty!");
    return "";
  }
  String key = "reading_" + String(oldestPendingId);

  if (!preferences.isKey(key.c_str())) {
    Serial.println("[FLASH][ERROR] ~ No pending reading found!");
    return "";
  }

  return preferences.getString(key.c_str(), "");
}

bool acknowledgeReading(unsigned long id) {
  // Only acknowledge oldest pending
  if (id != oldestPendingId) {
    Serial.println("[FLASH][ERROR] ~ Cannot acknowledge: Unexpected reading ID");
    return false;
  }

  String key = "reading_" + String(id);

  // Advance oldest reading pointer
  unsigned long nextId = oldestPendingId + 1;
  if (preferences.putULong("oldestId", nextId) == 0) {
    Serial.println("[FLASH][ERROR] ~ Failed to update 'oldest pending upload' queue pointer!");
    return false;
  }

  oldestPendingId = nextId;
  // Cleanup acknowledged reading
  if (!preferences.remove(key.c_str())) {
    Serial.println("[FLASH][ERROR] ~ Pointer update incomplete cleanup: reading deletion failed");
    return false;
  }

  Serial.println("[FLASH] ~ Reading acknowledgement success");
  return true;
}

void saveReading(float temperature, float humidity) {
  String key = "reading_" + String(nextReadingId);
  String payload = constructPayload(temperature, humidity);

  size_t bytesWritten = preferences.putString(key.c_str(), payload);
  if (bytesWritten > 0) {
    Serial.println("[FLASH] ~ Reading saved successfully!");
    Serial.println("ID: " + String(nextReadingId));
    Serial.println("Payload: " + payload);

    nextReadingId++;
    preferences.putULong("nextId", nextReadingId);
  } else {
    Serial.println("[FLASH][ERROR] ~ Failed to save reading.");
  }
}

String constructPayload(float temperature, float humidity) {
  String payload = "{\"temperature\": " + String(temperature, 2)
                   + ", \"humidity\": " + String(humidity, 2) + "}";
  return payload;
}

const char* test_ca = "";
void sendReading(float temperature, float humidity) {
  WiFiClientSecure client;
  HTTPClient http;

  // Configure TLS
  // client.setCACert(test_ca);
  client.setInsecure();

  // Initialize HTTP connection
  String url = HOST_NAME + PATH_NAME;
  Serial.println("Initializing HTTP connection");
  if (!http.begin(client, url)) {
    Serial.println(("[HTTP][ERROR] ~ Failed to initialize HTTP connection!"));
    saveReading(temperature, humidity);
    return;
  }

  // Set content type
  http.addHeader("Content-Type", "application/json");

  // Retry saved and acknowledge on success
  Serial.println("Checking for failed uploads...");
  String nextPayload = getNextPendingReading();
  while (nextPayload.length() > 0) {
    // Send latest POST request
    int httpCode = http.POST(nextPayload);
    // Process response
    if (httpCode >= 200 && httpCode < 300) {
      Serial.print("[HTTP] ~ Status: ");
      Serial.println(httpCode);

      String response = http.getString();
      Serial.println("[HTTP] ~ Server response: ");
      Serial.println(response);

      if (!acknowledgeReading(oldestPendingId)) {
        return;
      }
      nextPayload = getNextPendingReading();
    } else {
      Serial.print("[HTTP][ERROR] ~ POST Failed: ");
      Serial.print(httpCode);
      Serial.println(http.errorToString(httpCode));

      // Save latest & Stop sending
      saveReading(temperature, humidity);
      http.end();
      return;
    }
  }

  // Construct JSON payload
  String payload = constructPayload(temperature, humidity);
  Serial.println("Sending: " + payload);

  // Send latest POST request
  int httpCode = http.POST(payload);

  // Process response
  if (httpCode >= 200 && httpCode < 300) {
    Serial.print("[HTTP] ~ Status: ");
    Serial.println(httpCode);

    String response = http.getString();
    Serial.println("[HTTP] ~ Server response: ");
    Serial.println(response);
  } else {
    Serial.print("[HTTP][ERROR] ~ POST Failed: ");
    Serial.print(httpCode);
    Serial.println(http.errorToString(httpCode));

    // Save to Flash
    saveReading(temperature, humidity);
  }

  // Close connection
  http.end();
}

void loop() {
  // put your main code here, to run repeatedly:
  const unsigned long now = millis();
  if (now - lastMeasurement >= INTERVAL) {
    float humidity = dht_22.readHumidity();
    float tempC = dht_22.readTemperature();

    if (isnan(tempC) || isnan(humidity)) {
      Serial.println("Failed to read from DHT22 sensor!");
    } else {
      float tempF = (tempC * 1.8) + 32;

      Serial.println(".................Sensor readings................");
      Serial.print("Temperature: ");
      Serial.print(tempC);
      Serial.print(" C, ");
      Serial.print(tempF);
      Serial.println(" F");

      Serial.print("Humidity: ");
      Serial.print(humidity);
      Serial.println(" %");

      sendReading(tempC, humidity);
    }
    const unsigned long newNow = millis();
    lastMeasurement = newNow;
  }
}