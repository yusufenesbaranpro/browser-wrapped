/// <reference lib="webworker" />
import { UserFacingError } from "../lib/analyzer";
import { analyzeHistoryFile } from "../lib/history-file";
import type { WorkerRequest, WorkerResponse } from "../lib/types";

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
    let response: WorkerResponse;
    try {
        response = { type: "RESULT", payload: await analyzeHistoryFile(event.data) };
    } catch (err) {
        // Unexpected failures stay on the device but are logged for debugging.
        if (!(err instanceof UserFacingError)) console.error("[history worker]", err);
        response = {
            type: "ERROR",
            payload:
                err instanceof UserFacingError
                    ? err.message
                    : "Something went wrong while reading this file. Please try another export.",
        };
    }
    self.postMessage(response);
};
