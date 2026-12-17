import { useState, useRef, useEffect, useCallback } from "react";
import { AnalyzedData, WorkerResponse } from "@/lib/types";

const CRASH_MESSAGE = "The analyzer stopped unexpectedly while reading this file. Please try another export.";

export function useHistoryAnalyzer() {
    const [data, setData] = useState<AnalyzedData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        const worker = new Worker("/worker.js");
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
        workerRef.current?.postMessage(file);
    }, []);

    const reset = useCallback(() => {
        setData(null);
        setError(null);
        setLoading(false);
    }, []);

    return { analyze, reset, data, loading, error };
}
