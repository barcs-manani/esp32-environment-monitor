#include <HTTPClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <DHT.h>

// #define WIFI_SSID "poaMEMDI1_plus"
// #define WIFI_PASSWORD "@Ayora1973"
#define WIFI_SSID "Barc's infinix"
#define WIFI_PASSWORD "Manhshshsgwaxj"
#define DHT_PIN 5

String HOST_NAME = "https://monday-nuclear-could-chargers.trycloudflare.com";
String PATH_NAME = "/api/readings";

DHT dht_22(DHT_PIN, DHT22);

const unsigned long INTERVAL = 30000;
unsigned long lastMeasurement = 0;

const char* test_ca = "";

void setup() {
  // put your setup code here, to run once:
  Serial.begin(115200);

  Serial.println("Initialize DHT22 Sensor");
  dht_22.begin();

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

  Serial.println("Setup done!");

  IPAddress serverIP;
  Serial.println("Testing DNS resolution...");
  if (WiFi.hostByName("monday-nuclear-could-chargers.trycloudflare.com", serverIP)) {
    Serial.print("Cloudflare IP: ");
    Serial.println(serverIP);
  } else {
    Serial.println("DNS resolution failed!");
  }

  // testTLSConnection("wars-clinics-retailer-womens.trycloudflare.com");
  // delay(3000);
  // testTLSConnection("wars-clinics-retailer-womens.trycloudflare.com");

  const unsigned long start = millis();
  lastMeasurement = start;
}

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
    Serial.println(("Failed to initialize HTTP connection!"));
    return;
  }

  // Set content type
  http.addHeader("Content-Type", "application/json");

  // Construct JSON payload
  String payload = "{\"temperature\": " + String(temperature, 2)
                   + ", \"humidity\": " + String(humidity, 2) + "}";
  Serial.println("Sending: " + payload);

  // Send POST request
  int httpCode = http.POST(payload);

  // Process response
  if (httpCode > 0) {
    Serial.print("HTTP Status: ");
    Serial.println(httpCode);

    String response = http.getString();
    Serial.println("Server response: ");
    Serial.println(response);
  } else {
    Serial.print("[HTTP] ~ POST Failed: ");
    Serial.print(httpCode);
    Serial.println(http.errorToString(httpCode));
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

      Serial.println("------------Sensor readings-----------");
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