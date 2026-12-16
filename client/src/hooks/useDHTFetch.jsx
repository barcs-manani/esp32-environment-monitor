"use client"

import { useCallback, useEffect, useState } from "react";

export function useDHTFetch(enableRefetch) {
    const [dhtData, setDhtData] = useState([]);
    const [fetchError, setFetchError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [queryStr, setQueryStr] = useState("");

    const fetchDHTData = useCallback(async (queryString, resetQueryString=false) => {
        setLoading(true);
        setFetchError(null);
        if (resetQueryString) setQueryStr(queryString);
        try {
            const response = await fetch(`/api/readings?${queryString}`, { cache: "no-store" });
            const res = await response.json();
            if (!response.ok) throw new Error(res.error || "Failed to load data");
            if (!Array.isArray(res)) throw new Error("Unexpected API response format.");
            setDhtData(res);
        } catch (err) {
            console.error("Error fetching data: ", err.message);
            setDhtData([]);
            setFetchError(err.message || "Failed to load data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!enableRefetch) return;

        const interv = setInterval(() => {
            fetchDHTData(queryStr);
        }, 30000);

        return () => clearInterval(interv);
    }, [fetchDHTData, queryStr, enableRefetch]);

    return {
        dhtData,
        fetchError,
        isLoading: loading,
        fetchDHTData
    }
};

export function useDHTFetchLast() {
    const [lastEntry, setLastEntry] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);

    const fetchDHTLatest = useCallback(async () => {
        setLoading(true);
        setFetchError(null);
        try {
            const response = await fetch("/api/readings/latest", { cache: "no-store" });
            const res = await response.json();
            if (!response.ok) throw new Error(res.error || "Failed to fetch latest record");
            if (typeof res !== "object") throw new Error("Unexpected API response format.");
            setLastEntry(res);
        } catch (err) {
            console.error("Error fetching latest record: ", err.message);
            setLastEntry(null);
            setFetchError(err.message || "Failed to load latest record");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const interv = setInterval(() => {
            fetchDHTLatest();
        }, 15000);

        return () => clearInterval(interv);
    }, [fetchDHTLatest]);

    return {
        lastEntry,
        isLoading: loading,
        fetchError
    }
}