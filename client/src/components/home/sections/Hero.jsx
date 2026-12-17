"use client";

import { useCallback, useEffect, useState } from "react";
import { Filter } from "../Filter";
import { EnvironmentChart } from "../EnvironmentChart";
import { useDHTFetch, useDHTFetchLast } from "@/hooks/useDHTFetch";


const OFFLINE_AFTER_MS = 40_000;

const DeviceStatus = ({ recordedAt }) => {
    const [now, setNow] = useState(null);

    useEffect(() => {
        const tick = () => setNow(Date.now());
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    const time = recordedAt ? new Date(recordedAt).getTime() : NaN;
    const known = now !== null && !Number.isNaN(time);
    const online = known && now - time <= OFFLINE_AFTER_MS;

    return (
        <div className="flex flex-col items-start gap-1 sm:items-end">
            <p role="status" className="flex items-center gap-2 rounded-full border border-(--line) bg-(--surface) px-3 py-1 font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${online ? "bg-green-500" : "bg-gray-400"}`} />
                {!known ? "Checking…" : online ? "Online" : "Offline"}
            </p>
            {known && (
                <p className="text-sm text-(--muted)">
                    Last reading: {new Date(time).toLocaleString()}
                </p>
            )}
        </div>
    );
};

const metrics = [
    { key: "temperature", label: "Temperature", unit: "°C", color: "var(--temp)" },
    { key: "humidity", label: "Humidity", unit: "%", color: "var(--hum)" },
];

const Readout = ({ label, unit, color, values, current }) => {
    const has = values.length > 0;
    const fmt = (n) => (has ? n.toFixed(1) : "-");
    const stats = values.reduce(
        (acc, value) => ({
            min: Math.min(acc.min, value),
            max: Math.max(acc.max, value),
            sum: acc.sum + value
        }),
        {
            min: Infinity,
            max: -Infinity,
            sum: 0
        }
    );
    const average = stats.sum / values.length;

    return (
        <section className="rounded-2xl border border-(--line) border-t-4 bg-(--surface) p-5" style={{ borderTopColor: color }}>
            <h2 className="font-medium text-(--muted)">{label}</h2>
            <p className="font-(family-name:--font-display) text-7xl font-semibold tabular-nums" style={{ color }}>
                {current === null ? "-" : Number(current).toFixed(1)}<span className="ml-1 text-3xl">{unit}</span>
            </p>
            <dl className="mt-2 flex gap-6 text-sm text-(--muted)">
                {[
                    ["Low", stats.min],
                    ["Average", average],
                    ["High", stats.max],
                ].map(([name, n]) => (
                    <div key={name} className="flex gap-1.5">
                        <dt>{name}</dt>
                        <dd className="font-semibold tabular-nums text-(--foreground)">{fmt(n)}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};

export const Hero = () => {
    const [enableRefresh, setEnableRefresh] = useState(false);

    const { lastEntry, isLoading: loadingLatest } = useDHTFetchLast();
    const { fetchDHTData, isLoading, dhtData, fetchError } = useDHTFetch(enableRefresh);

    const handleSubmit = async (queryString, type) => {
        setEnableRefresh(type !== "custom");
        await fetchDHTData(queryString, true);
    };

    const sorted = [...dhtData].sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt));

    return (
        <div className="w-full flex justify-center">
            <div className="mx-auto flex w-full max-w-(--max-w) flex-col gap-5">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-(family-name:--font-display) text-4xl font-semibold">Celcius Environment Monitor</h1>
                        <p className="text-(--muted)">Live temperature and humidity</p>
                    </div>
                    <DeviceStatus recordedAt={lastEntry?.recordedAt} />
                </header>
                <Filter onSubmit={handleSubmit} loading={isLoading} />
                <div className="grid gap-5 sm:grid-cols-2">
                    {metrics.map(({ key, ...m }) => (
                        <Readout
                            key={key}
                            {...m}
                            current={loadingLatest ? null : lastEntry?.[key] ?? null}
                            values={sorted.map((d) => Number(d[key]))}
                        />
                    ))}
                </div>
                <EnvironmentChart error={fetchError} data={sorted} loading={isLoading} />
            </div>
        </div>
    );
};