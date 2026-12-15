The pull-up resistor ensures that the data line normally sits at a HIGH logic level when neither device is pulling it LOW.

Without a suitable pull-up, the data signal may become unreliable.

A useful distinction:
- A pull-up resistor establishes a default HIGH state.
- It does not actively send data.
- The ESP32 and sensor communicate by changing the state of the data line.

## Milestone 1 memory aids

### DHT22 and pull-up

- A pull-up resistor gives the data line a known HIGH state while idle.
- The sensor and ESP32 actively communicate by changing the line state.
- The DHT22 usually needs a 10 kΩ pull-up between the data and 3.3 V pins; check the board or module layout because some modules include one.
- Read humidity and temperature together, then check both values with `isnan(...)` before sending or displaying them.

### Independent timing

- Use `millis()` for non-blocking measurement intervals.
- Keep sensor sampling independent from Wi-Fi and HTTP status.
- If connectivity is unavailable, save the reading in a chronological buffer instead of stopping measurement.
- A buffer entry can be represented conceptually as: timestamp, temperature, humidity, and transmission status.

### Volatile versus persistent storage

- RAM/variables are volatile: their contents are lost after reset or power loss.
- Prefer persistent storage, such as SPIFFS/LittleFS or an SD card, for readings that must survive ESP32 restarts.
- Send only after a successful HTTP acknowledgement, then remove the oldest buffered reading.
- Storage should maintain chronological order for accurate trend analysis.

## Milestone 2 memory aids

### Communication flow

```text
ESP32 sensor client
  -> Wi-Fi
  -> HTTP POST with JSON
  -> Next.js API route
  -> Prisma
  -> PostgreSQL

Server response
  -> ESP32 acknowledgement / HTTP status
```

- An IP address identifies a device on a network.
- A port identifies a network service; HTTPS commonly uses port 443.
- HTTP defines the request and response format; JSON carries the reading data.
- `POST /api/readings` means "send this reading to the API resource `/api/readings`."
- A server acknowledgement confirms delivery; it does not mean the sensor reading was already inspected or plotted.

### HTTP status code groups

- `2xx`: request succeeded, such as `200 OK` or `201 Created`.
- `4xx`: the request or client is invalid, such as `400 Bad Request` or `404 Not Found`.
- `5xx`: the server encountered an error.
- Network/DNS/TLS failures may produce negative HTTP codes or a zero HTTP status in the ESP32 HTTP client.

### JSON payload example

```json
{
  "temperature": 25.40,
  "humidity": 50.20
}
```

### Local networking reminder

- `localhost` or `127.0.0.1` means "this computer" and is not an address reachable from the ESP32 for a local server.
- Use the computer's LAN IP or a tunnel URL for ESP32 requests.
- For a Cloudflare tunnel, the generated HTTPS URL can change when the tunnel restarts.
- A Wi-Fi device and a computer must be able to reach each other on the configured network.

### TLS development reminder

- `client.setInsecure()` skips certificate verification and is useful only for temporary development/testing.
- Do not treat an insecure HTTPS connection as production-safe.
- Verify DNS, TCP, TLS, HTTP routing, and API handling separately when debugging.

## Development commands

### Start Next.js on all local network interfaces

```bash
npm run dev -- --hostname 0.0.0.0
```

### Create a temporary Cloudflare tunnel

```bash
cloudflared tunnel --url http://localhost:3000
```

Use the HTTPS URL returned by `cloudflared` as `HOST_NAME` in temporary ESP32 testing. The URL may change after a tunnel restart.

## Quick debugging checklist

1. Is the ESP32 on the configured Wi-Fi network?
2. Does the DHT22 return valid, non-`NaN` values?
3. Is `millis()` updating without blocking in `delay()` calls?
4. Is `HOST_NAME` current and complete, including `https://`?
5. Does `PATH_NAME` match the Next.js API route?
6. Is the payload valid JSON and the content type `application/json`?
7. Is the Next.js server running and reachable?
8. Did the server return a `2xx` status and create the database record?
