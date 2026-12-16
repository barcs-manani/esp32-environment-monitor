"use client";

import { useCallback, useEffect, useState } from "react";
import { Filter } from "../Filter";
import { EnvironmentChart } from "../EnvironmentChart";
import { useDHTFetch } from "@/hooks/useDHTFetch";

const metrics = [
    { key: "temperature", label: "Temperature", unit: "°C", color: "var(--temp)" },
    { key: "humidity", label: "Humidity", unit: "%", color: "var(--hum)" },
];

const Readout = ({ label, unit, color, values }) => {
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
                {fmt(values.at(-1))}<span className="ml-1 text-3xl">{unit}</span>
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

    const { fetchDHTData, isLoading, dhtData, fetchError } = useDHTFetch(enableRefresh);

    const handleSubmit = async (queryString, type) => {
        if (type !== "custom") setEnableRefresh(true);
        await fetchDHTData(queryString, true);
    };

    const sorted = [...dhtData].sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt));
    const latest = sorted.at(-1);

    return (
        <div className="w-full flex justify-center">
            <div className="mx-auto flex w-full max-w-(--max-w) flex-col gap-5">
                <header>
                    <h1 className="font-(family-name:--font-display) text-4xl font-semibold">Environment monitor</h1>
                    <p className="text-(--muted)">
                        {latest
                            ? `Latest reading in this range: ${new Date(latest.recordedAt).toLocaleString()}`
                            : "Choose a range to see temperature and humidity."}
                    </p>
                </header>
                <Filter onSubmit={handleSubmit} loading={isLoading} />
                <div className="grid gap-5 sm:grid-cols-2">
                    {metrics.map(({ key, ...m }) => (
                        <Readout key={key} {...m} values={sorted.map((d) => Number(d[key]))} />
                    ))}
                </div>
                <EnvironmentChart error={fetchError} data={sorted} loading={isLoading} />
            </div>
        </div>
    );
};