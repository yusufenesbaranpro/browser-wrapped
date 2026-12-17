import { useState, useRef, useEffect, useCallback } from "react";
import type { AnalyzedData, WorkerRequest, WorkerResponse } from "@/lib/types";

const CRASH_MESSAGE = "The analyzer stopped unexpectedly while reading this file. Please try another export.";

export function useHistoryAnalyzer() {
    const [data, setData] = useState<AnalyzedData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        // Bundled module worker: shares types and category data with the app.
        const worker = new Worker(new URL("../workers/history.worker.ts", import.meta.url), { type: "module" });
        workerRef.current = worker;

        worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
            const message = event.data;
            if (message.type === "RESULT") {
                setData(message.payload);
            } else {
                setError(message.payload);
            }
            setLoading(false);
        };
        worker.onerror = (event) => {
            event.preventDefault();
            setError(CRASH_MESSAGE);
            setLoading(false);
        };
        worker.onmessageerror = () => {
            setError(CRASH_MESSAGE);
            setLoading(false);
        };

        return () => {
            worker.terminate();
            workerRef.current = null;
        };
    }, []);

    const analyze = useCallback((file: File) => {
        setData(null);
        setError(null);
        setLoading(true);
        workerRef.current?.postMessage(file satisfies WorkerRequest);
    }, []);

    const reset = useCallback(() => {
        setData(null);
        setError(null);
        setLoading(false);
    }, []);

    return { analyze, reset, data, loading, error };
}
