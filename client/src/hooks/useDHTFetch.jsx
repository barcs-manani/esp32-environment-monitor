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
            console.error("Error fetching data: ", err);
            setDhtData([]);
            setFetchError(err.message || "Failed to load data");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!enableRefetch) return;

        const interv = setInterval(() => {
            setLoading(true);
            setFetchError(null);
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