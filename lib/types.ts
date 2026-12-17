export interface DomainStat {
    domain: string;
    count: number;
    category: string;
}

export interface AnalyzedData {
    /** Number of history entries with a valid URL and visit time. */
    totalVisits: number;
    /** Number of distinct domains across all visits (not capped). */
    uniqueDomains: number;
    /** Number of distinct domains that were visited exactly once. */
    singleVisitDomains: number;
    /** Entries that were ignored (no URL, browser-internal page, or missing/invalid date). */
    skippedEntries: number;
    /** Top 100 domains by visit count. */
    topDomains: DomainStat[];
    visitsByHour: { hour: number; count: number }[];
    visitsByDayOfWeek: { day: string; count: number }[];
    /** Daily visit counts keyed by the visitor's local date (yyyy-MM-dd), sorted ascending. */
    visitsByDate: { date: string; count: number }[];
    categories: { name: string; count: number }[];
    gems: DomainStat[];
}

export type WorkerResponse =
    | { type: "RESULT"; payload: AnalyzedData }
    | { type: "ERROR"; payload: string };

/** The worker receives the uploaded file itself and reads it off the main thread. */
export type WorkerRequest = File;
