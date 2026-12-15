# Environmental Monitoring System V1

## Project specification · Experiment A

### Project objective

Design and build a monitoring system that measures temperature and relative humidity, collects readings at regular intervals, and displays historical environmental patterns through a dashboard.

### Functional requirements

1. Measure temperature.
2. Measure relative humidity.
3. Collect readings every 60 seconds.
4. Transmit readings wirelessly to a computer application.
5. Store every successfully received reading with a timestamp.
6. Display the latest readings.
7. Display historical readings for trend analysis.
8. Buffer readings temporarily when Wi-Fi is unavailable and transmit them when connectivity returns.

### Technical design

| Element | Selection |
|---|---|
| Microcontroller | ESP32 |
| Sensor | DHT22 |
| Sampling interval | 60 seconds |
| Communication | Wi-Fi and HTTP |
| Backend | Next.js (JavaScript) |
| Database | PostgreSQL |
| Database access | Prisma |
| Dashboard | Next.js |
| Simulation | Wokwi |

### Initial constraints

- No hardware purchases before successful simulation.
- Hardware budget: 1,500–3,000 KES.
- Sessions: 30–60 minutes.
- No cloud deployment in V1.
- USB-powered, low-voltage electronics only.

---

### Milestone 1 — Sensor and timing

**Completed**

You've demonstrated:

- Reading temperature and humidity from the DHT22.
- Validating sensor readings.
- Connecting the ESP32 to Wi-Fi.
- Scheduling measurements using `millis()`.
- Understanding why measurement should continue independently of network availability.
- Designing a chronological store-and-forward approach.
- Understanding volatile versus persistent storage.

## Milestone 2 — Communication fundamentals

**Concepts covered**

You now understand:

- Client-server communication.
- IP addresses and ports.
- HTTP requests and responses.
- `POST` requests and JSON payloads.
- HTTP status codes.
- Server acknowledgements.
- Why local network addressing matters.
