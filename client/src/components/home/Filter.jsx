"use client"

import { periods, types } from "@/data/filters";
import { useMemo, useState } from "react";
import { DateTimeField, SingleSelect } from "../shared/Forms";
import { validateDateTime, validateType } from "@/lib/readings";


const toISO = (input) => {
    const date = new Date(input);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export const Filter = ({
    onSubmit,
    loading = false
}) => {
    const typeOptions = types.map((tp) => ({
        value: tp,
        display: tp
    }));

    const [type, setType] = useState(typeOptions[0].value);
    const periodOptions = useMemo(() => {
        return (periods?.[type] || []).map((p) => ({
            value: p,
            display: p
        }));
    }, [type]);

    const [period, setPeriod] = useState(periodOptions?.[0]?.value ?? null);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!validateType(type).valid) {
            setError("Invalid type");
            return;
        }

        const params = new URLSearchParams({ type: type.trim() });
        if (type === "custom") {
            const from = toISO(startDate);
            const to = toISO(endDate);

            if (!validateDateTime(from).valid || !validateDateTime(to).valid) {
                setError("Invalid date(s)");
                return;
            }

            if (new Date(from) >= new Date(to)) {
                setError("Start date must precede end date.");
                return;
            }

            params.set("from", from);
            params.set("to", to);
        } else {
            const periodNum = Number(period);
            if (!Number.isSafeInteger(periodNum) || periodNum <= 0) {
                setError("Invalid period!");
                return;
            }
            params.set("period", periodNum);
        }
        setError("");
        onSubmit(params, type);
    };

    const customFields = () => (
        <>
            <DateTimeField
                label="Start Date"
                name="startDate"
                value={startDate}
                placeHolder="Select start of range"
                onChange={(e) => setStartDate(e.target.value)}
            />
            <DateTimeField
                label="End Date"
                name="endDate"
                value={endDate}
                placeHolder="Select end of range"
                onChange={(e) => setEndDate(e.target.value)}
            />
        </>
    );
    const nonCustomFields = () => (
        <>
            <SingleSelect
                label="Period"
                name="period"
                options={periodOptions}
                value={period}
                placeHolder="Select period"
                onChange={(e) => setPeriod(e.target.value)}
            />
        </>
    );

    const handleTypeChange = (e) => {
        const next = e.target.value;
        setType(next);
        setPeriod(periods?.[next]?.[0] ?? "");
        setError("");
    };

    return (
        <form
            noValidate
            onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}
            className="w-full rounded-2xl border border-(--line) bg-(--surface) p-4 sm:p-5"
        >
            <div className="flex flex-wrap items-end gap-3">
                <SingleSelect
                    label="Type"
                    name="type"
                    options={typeOptions}
                    value={type}
                    placeHolder="Select type"
                    onChange={handleTypeChange}
                />
                {type !== "custom" ? nonCustomFields() : customFields()}
                <button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full rounded-lg bg-(--foreground) px-6 font-semibold text-(--background) hover:opacity-90 disabled:opacity-60 sm:ml-auto sm:w-auto"
                >
                    {loading ? "Loading…" : "Show readings"}
                </button>
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-(--temp)">{error}</p>}
        </form>
    );
};