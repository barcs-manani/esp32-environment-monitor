"use client";

import { useCallback, useEffect, useState } from "react";
import { Filter } from "../Filter";
import { EnvironmentChart } from "../EnvironmentChart";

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
    const [dhtData, setDhtData] = useState([]);
    const [fetchError, setFetchError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [queryStr, setQueryStr] = useState("");

    const fetchData = useCallback(async (queryString) => {
        try {
            const response = await fetch(`/api/readings?${queryString}`, { cache: "no-store" });
            const res = await response.json();
            if (!response.ok) throw new Error(res.error || "Failed to load data");
            if (!Array.isArray(res)) throw new Error("Unexpected API response format.");
            setDhtData(res);
        } catch (err) {
            console.error("Error fetching data: ", err);
            setDhtData([]);
            setFetchError(err.message || "Failed to load data");
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSubmit = async (queryString, type) => {
        if (type !== "custom") setQueryStr(queryString);
        setLoading(true);
        setFetchError(null);
        await fetchData(queryString);
    };

    useEffect(() => {
        if (!queryStr) return;
        
        const interv = setTimeout(() => {
            setLoading(true);
            setFetchError(null);
            fetchData(queryStr);
        }, 30000);

        return () => clearInterval(interv);
    }, [fetchData, queryStr]);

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
                <Filter onSubmit={handleSubmit} loading={loading} />
                <div className="grid gap-5 sm:grid-cols-2">
                    {metrics.map(({ key, ...m }) => (
                        <Readout key={key} {...m} values={sorted.map((d) => Number(d[key]))} />
                    ))}
                </div>
                <EnvironmentChart error={fetchError} data={sorted} loading={loading} />
            </div>
        </div>
    );
};