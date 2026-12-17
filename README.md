# ESP32 Environmental Monitor

A hardware-and-web project for measuring temperature and relative humidity with an ESP32 and DHT22 sensor, storing readings in PostgreSQL, and viewing current and historical conditions in a web dashboard.

## Project status

The project specification targets a reading every 60 seconds and includes offline buffering as a requirement. The current firmware sends readings to the web API, but samples every 30 seconds; durable offline buffering is a planned capability, not yet implemented. The current firmware also uses an insecure TLS mode for development, which must not be used for production.

## System overview

```text
DHT22 sensor -> ESP32 -> Wi-Fi / HTTP POST -> Next.js API -> Prisma -> PostgreSQL
                                                        -> Dashboard
```

- **Device:** ESP32 with a DHT22 temperature and humidity sensor.
- **Web application:** Next.js App Router, React, and Recharts.
- **API and persistence:** Next.js route handlers, Prisma, and PostgreSQL.
- **Simulation:** Wokwi (planned/development workflow).

## Repository layout

```text
.
├── client/                 # Next.js application and Prisma configuration
│   ├── prisma/              # Schema and database migrations
│   └── src/
│       ├── app/             # Dashboard and API routes
│       ├── components/      # Dashboard UI
│       ├── data/            # Filter definitions
│       ├── hooks/           # Reading-fetching hooks
│       └── lib/             # Prisma client and reading validation
├── hardware/
│   └── environment-monitor-151226/  # ESP32 Arduino sketch
└── project-images/          # Project images and visuals
```

## Requirements

- Node.js compatible with the Next.js version in `client/package.json`.
- npm.
- PostgreSQL.
- Arduino IDE (or another ESP32-compatible Arduino build environment) and the DHT sensor library to build and upload the firmware.
- An ESP32, DHT22, and suitable wiring for physical testing. Check whether the DHT22 module already has a pull-up resistor; a bare sensor typically needs a 10 kΩ pull-up from its data line to 3.3 V.

## Run the web application

1. Start PostgreSQL and create a database for the application.
2. In a terminal, change to the `client` directory and install dependencies:

   ```sh
   npm install
   ```

3. Create `client/.env` and set the database connection string (replace the example values):

   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/environment_monitor?schema=public"
   ```

4. Apply the checked-in migrations and generate the Prisma client:

   ```sh
   npx prisma migrate deploy
   npx prisma generate
   ```

   For local schema development, use `npx prisma migrate dev` instead of `migrate deploy`.

5. Start the development server:

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). To allow an ESP32 on the same LAN to reach the server, start it with `npm run dev -- --hostname 0.0.0.0` and configure the device with the computer's LAN IP address. `localhost` on the ESP32 refers to the ESP32 itself, not the computer.

Other application scripts, run from `client/`:

| Command | Purpose |
| --- | --- |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

## API

- `POST /api/readings` accepts JSON containing numeric `temperature` and `humidity` values. On success it saves the reading with a server timestamp and returns HTTP `201`.
- `GET /api/readings` returns readings for a validated time range. The endpoint accepts filtering parameters (`type` and `period`, or `type=custom` with `from` and `to`).
- `GET /api/readings/latest` returns the most recent saved reading, or `null` if there are no readings yet.

Example request body:

```json
{
  "temperature": 25.4,
  "humidity": 50.2
}
```

## ESP32 firmware

Open `hardware/environment-monitor-151226/environment-monitor-151226.ino` in the Arduino IDE, select the appropriate ESP32 board and port, then configure the sketch for your own Wi-Fi and server. The sensor data pin in the current sketch is GPIO 5. Set the server base URL to a host reachable from the board and keep the API path as `/api/readings`.

The sketch currently sends a JSON reading every 30 seconds. Change its sampling interval if you want to match the 60-second project specification. A temporary tunnel can expose a local server for testing, but its URL may change when restarted. Do not commit Wi-Fi credentials or other secrets. The current sketch's TLS certificate verification is disabled for development; configure certificate verification before using it beyond a trusted test setup.

## Development notes

The root `.gitignore` contains rules for the local-only `NOTES.md` and `PROJECT_LOG.md`. These files are currently tracked, so Git will continue tracking them until they are removed from the index. To keep the local copies but stop tracking them, run `git rm --cached NOTES.md PROJECT_LOG.md` once and commit the resulting removals.