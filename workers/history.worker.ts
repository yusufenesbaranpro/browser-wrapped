/// <reference lib="webworker" />
import { analyzeHistoryText, UserFacingError } from "../lib/analyzer";
import type { WorkerRequest, WorkerResponse } from "../lib/types";

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
    let response: WorkerResponse;
    try {
        const text = await event.data.text();
        response = { type: "RESULT", payload: analyzeHistoryText(text) };
    } catch (err) {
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
