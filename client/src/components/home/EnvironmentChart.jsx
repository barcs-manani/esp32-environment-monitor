"use client"

import {
    LineChart, Line, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend,
    ResponsiveContainer
} from "recharts";

const timeFormatter = (ts) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const dateTimeFormatter = (ts) => new Date(ts).toLocaleString();

const EnvironmentChart = ({
    error,
    data = [],
    loading = false
}) => {
    const chartData = data.map((d) => ({
        id: d.id,
        time: new Date(d.recordedAt).getTime(),
        temperature: Number(d.temperature),
        humidity: Number(d.humidity)
    }));
    const message = loading
        ? "Loading readings…"
        : error
            ? `${error}. Try again.`
            : chartData.length === 0
                ? "No readings to show. Pick a range and select Show readings."
                : null;

    return (
        <div className="h-[420px] w-full rounded-2xl border border-(--line) bg-(--surface) p-3 sm:p-5">
            {message ? (
                <p role="status" className={`flex h-full items-center justify-center text-center ${error && !loading ? "text-(--temp)" : "text-(--muted)"}`}>
                    {message}
                </p>
            ) : (
                <ResponsiveContainer>
                    <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                        <CartesianGrid stroke="var(--line)" vertical={false} />

                        <XAxis
                            dataKey="time"
                            type="number"
                            scale="time"
                            domain={["dataMin", "dataMax"]}
                            tickFormatter={timeFormatter}
                            stroke="var(--muted)"
                            minTickGap={32}
                        />

                        {/* Left axis: temperature */}
                        <YAxis
                            yAxisId="temp"
                            domain={["auto", "auto"]}
                            unit="°C"
                            stroke="var(--temp)"
                        />

                        {/* Right axis: humidity */}
                        <YAxis
                            yAxisId="hum"
                            orientation="right"
                            domain={["auto", "auto"]}
                            unit="%"
                            stroke="var(--hum)"
                        />

                        <Tooltip
                            labelFormatter={dateTimeFormatter}
                            contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8 }}
                        />
                        <Legend />

                        <Line
                            yAxisId="temp"
                            type="monotone"
                            dataKey="temperature"
                            name="Temperature"
                            stroke="var(--temp)"
                            dot={chartData.length === 1}
                            strokeWidth={2.5}
                            isAnimationActive={false}
                        />
                        <Line
                            yAxisId="hum"
                            type="monotone"
                            dataKey="humidity"
                            name="Humidity"
                            stroke="var(--hum)"
                            dot={chartData.length === 1}
                            strokeWidth={2.5}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    );
};

export { EnvironmentChart }