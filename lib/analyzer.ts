/**
 * Browser history parsing and aggregation. Pure functions with no DOM access,
 * so they run inside the Web Worker (workers/history.worker.ts) and in tests.
 */
import { getCategory } from "./categories";
import { localDateKey } from "./stats";
import type { AnalyzedData, DomainStat } from "./types";

/** An error whose message is safe and helpful to show to the user as-is. */
export class UserFacingError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserFacingError";
    }
}

export interface HistoryEntry {
    url: unknown;
    ts: unknown;
}

// ─── Domains ─────────────────────────────────────────────────────────────────

const NON_WEB_SCHEME =
    /^(about|data|javascript|mailto|blob|view-source|chrome|chrome-extension|edge|brave|opera|vivaldi|moz-extension|file|resource):/i;

/**
 * Extract a clean hostname (lowercase, no "www.") from a URL string.
 * Returns null for browser-internal pages (chrome://, about:, file:// ...) and unparseable values.
 */
export function getDomain(rawUrl: unknown): string | null {
    if (typeof rawUrl !== "string") return null;
    const s = rawUrl.trim();
    if (!s || NON_WEB_SCHEME.test(s)) return null;

    let url: URL;
    try {
        url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : "https://" + s);
    } catch {
        return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "ftp:") return null;
    return url.hostname.replace(/^www\./, "") || null;
}

// ─── Timestamps ──────────────────────────────────────────────────────────────

/** Milliseconds between 1601-01-01 (Windows/WebKit epoch) and 1970-01-01 (Unix epoch). */
const EPOCH_1601_OFFSET_MS = 11644473600000;
const MIN_YEAR = 1995;
const DAY_MS = 24 * 3600 * 1000;

/**
 * Convert a numeric timestamp to a Date by its magnitude:
 *  - ≥ 1e17: Windows FILETIME (100 ns ticks since 1601)
 *  - ≥ 1e16: Chrome/WebKit database time (µs since 1601)
 *  - ≥ 1e14: Unix microseconds (Google Takeout time_usec, Firefox visit_date)
 *  - ≥ 1e11: Unix milliseconds (extensions, JS Date.now())
 *  - ≥ 1e8:  Unix seconds
 */
export function parseNumericTimestamp(n: number): Date | null {
    if (!Number.isFinite(n) || n <= 0) return null;
    if (n >= 1e17) return new Date(n / 1e4 - EPOCH_1601_OFFSET_MS);
    if (n >= 1e16) return new Date(n / 1e3 - EPOCH_1601_OFFSET_MS);
    if (n >= 1e14) return new Date(n / 1e3);
    if (n >= 1e11) return new Date(n);
    if (n >= 1e8) return new Date(n * 1000);
    return null;
}

export function parseTimestamp(raw: unknown): Date | null {
    if (raw === null || raw === undefined || raw === "") return null;
    if (typeof raw === "number") return parseNumericTimestamp(raw);
    if (typeof raw !== "string") return null;

    const s = raw.trim();
    if (!s) return null;
    // Pure numbers must be handled before Date parsing ("2025" would otherwise become a year).
    if (/^-?\d+(\.\d+)?$/.test(s)) return parseNumericTimestamp(Number(s));
    // A bare "yyyy-MM-dd" would be parsed as UTC midnight and shift a day west of UTC; treat it as local.
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
}

/** A visit date is usable only if it is valid and not absurdly old or in the future. */
function isPlausibleDate(d: Date | null, now: number): d is Date {
    return d !== null && !isNaN(d.getTime()) && d.getFullYear() >= MIN_YEAR && d.getTime() <= now + DAY_MS;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

// ─── JSON input ──────────────────────────────────────────────────────────────

type JsonRecord = Record<string, unknown>;

function itemUrl(item: unknown): unknown {
    if (!item || typeof item !== "object") return undefined;
    const r = item as JsonRecord;
    return r.url ?? r.URL ?? r.uri;
}

function looksLikeHistoryItem(item: unknown): item is JsonRecord {
    return typeof itemUrl(item) === "string";
}

/** Find the array of history entries in a parsed JSON export. */
function pickHistoryArray(json: unknown): unknown[] {
    if (Array.isArray(json)) return json;
    if (!json || typeof json !== "object") return [];
    const obj = json as JsonRecord;

    for (const key of ["Browser History", "BrowserHistory", "browserHistory", "history", "History", "items", "visits"]) {
        const value = obj[key];
        if (Array.isArray(value)) return value;
    }
    const arrays = Object.values(obj).filter(Array.isArray);
    return arrays.find((a) => a.some(looksLikeHistoryItem)) ?? [];
}

function jsonItemTimestamp(item: JsonRecord): unknown {
    return (
        item.time_usec ?? // Google Takeout (Unix µs)
        item.lastVisitTime ?? // chrome.history API / "Export Chrome History" extension (Unix ms)
        item.visitTime ??
        item.visit_time ??
        item.visit_date ?? // Firefox moz_historyvisits (Unix µs)
        item.last_visit_date ?? // Firefox moz_places (Unix µs)
        item.last_visit_time ?? // Chrome History database (µs since 1601)
        item.timestamp ??
        item.date ??
        item.time ??
        null
    );
}

// ─── CSV input ───────────────────────────────────────────────────────────────

const DELIMITERS = [",", ";", "\t"] as const;

/** Pick the delimiter that appears most often (outside quotes) in the header line. */
export function detectDelimiter(text: string): string {
    const counts: Record<string, number> = { ",": 0, ";": 0, "\t": 0 };
    let inQuote = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === "\n" && !inQuote) break;
        if (ch === '"') inQuote = !inQuote;
        else if (!inQuote && ch in counts) counts[ch]++;
    }
    return DELIMITERS.reduce((best, d) => (counts[d] > counts[best] ? d : best), ",");
}

/** RFC 4180 parser: quoted fields, "" escapes and line breaks inside quotes. */
export function parseCSV(text: string, delimiter: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let inQuote = false;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (inQuote) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuote = false;
                }
            } else {
                field += ch;
            }
        } else if (ch === '"') {
            inQuote = true;
        } else if (ch === delimiter) {
            row.push(field);
            field = "";
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n") i++;
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
        } else {
            field += ch;
        }
    }
    if (field !== "" || row.length > 0) {
        row.push(field);
        rows.push(row);
    }
    return rows;
}

/** Turn CSV text into entries. Supports a single timestamp column or separate date + time columns. */
function csvToEntries(text: string): { entries: HistoryEntry[]; hasUrlColumn: boolean } {
    const rows = parseCSV(text, detectDelimiter(text)).filter((r) => r.some((c) => c.trim() !== ""));
    if (rows.length < 2) return { entries: [], hasUrlColumn: false };

    const headers = rows[0].map((h) => h.toLowerCase().trim());
    let urlIdx = headers.findIndex((h) => h === "url");
    if (urlIdx === -1) urlIdx = headers.findIndex((h) => h.includes("url"));
    if (urlIdx === -1) return { entries: [], hasUrlColumn: false };

    // Time columns never include the URL column ("Visited URL") or count columns ("visit_count").
    const isCandidate = (h: string, i: number) => i !== urlIdx && !h.includes("count");
    const dateIdx = headers.findIndex((h, i) => isCandidate(h, i) && (h.includes("date") || h.includes("visited")));
    const timeIdx = headers.findIndex(
        (h, i) => isCandidate(h, i) && (h.includes("time") || h === "timestamp") && !h.includes("date")
    );

    const entries: HistoryEntry[] = [];
    for (let i = 1; i < rows.length; i++) {
        const cols = rows[i];
        const url = (cols[urlIdx] ?? "").trim();
        if (!url) continue;

        const datePart = dateIdx !== -1 ? (cols[dateIdx] ?? "").trim() : "";
        const timePart = timeIdx !== -1 ? (cols[timeIdx] ?? "").trim() : "";
        let ts = datePart || timePart;
        // Separate "date" and "time" columns (e.g. 2025-03-01 + 14:30:00) are combined.
        if (datePart && /^\d{1,2}:\d{2}/.test(timePart)) ts = `${datePart} ${timePart}`;

        entries.push({ url, ts });
    }
    return { entries, hasUrlColumn: true };
}

// ─── Input detection ─────────────────────────────────────────────────────────

/** Normalise a JSON or CSV export to a list of { url, ts } entries. */
export function extractEntries(text: string): HistoryEntry[] {
    const trimmed = text.replace(/^\uFEFF/, "").trim();
    if (!trimmed) throw new UserFacingError("This file is empty. Please choose a browser history export.");

    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        let json: unknown;
        try {
            json = JSON.parse(trimmed);
        } catch {
            throw new UserFacingError("This file looks like JSON but couldn't be read. It may be incomplete or corrupted.");
        }
        const items = pickHistoryArray(json).filter(looksLikeHistoryItem);
        if (items.length === 0) {
            throw new UserFacingError(
                'This JSON file doesn\'t contain browser history entries. Each entry needs a "url" and a visit time.'
            );
        }
        return items.map((item) => ({ url: itemUrl(item), ts: jsonItemTimestamp(item) }));
    }

    if (/^\s*<(!doctype|html|meta|dl)/i.test(trimmed)) {
        throw new UserFacingError(
            "This looks like an HTML file (for example a bookmarks backup). Browser Wrapped needs a history export in JSON or CSV format."
        );
    }

    const { entries, hasUrlColumn } = csvToEntries(trimmed);
    if (!hasUrlColumn) {
        throw new UserFacingError(
            'We couldn\'t recognise this file. Upload a JSON or CSV browser history export; CSV files need a header row with a "url" column.'
        );
    }
    return entries;
}

// ─── Aggregation ─────────────────────────────────────────────────────────────

/** Small stable string hash so "hidden gems" are the same every time for the same file. */
function hashString(s: string): number {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

export function analyzeEntries(entries: HistoryEntry[], now: number = Date.now()): AnalyzedData {
    const domainCounts = new Map<string, DomainStat>();
    const visitsByHour = new Array<number>(24).fill(0);
    const visitsByDayOfWeek: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    const visitsByDate = new Map<string, number>();
    const categoryCounts = new Map<string, number>();
    let totalVisits = 0;
    let skippedEntries = 0;
    let withUrl = 0;

    for (const { url, ts } of entries) {
        const domain = getDomain(url);
        if (!domain) {
            skippedEntries++;
            continue;
        }
        withUrl++;

        const date = parseTimestamp(ts);
        if (!isPlausibleDate(date, now)) {
            skippedEntries++;
            continue;
        }

        totalVisits++;
        visitsByHour[date.getHours()]++;
        visitsByDayOfWeek[DAY_NAMES[date.getDay()]]++;
        const key = localDateKey(date);
        visitsByDate.set(key, (visitsByDate.get(key) ?? 0) + 1);

        const category = getCategory(domain);
        const entry = domainCounts.get(domain);
        if (entry) entry.count++;
        else domainCounts.set(domain, { domain, count: 1, category });
        categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    }

    if (totalVisits === 0) {
        if (withUrl === 0) {
            throw new UserFacingError(
                "We couldn't find any website addresses in this file. Upload a JSON or CSV history export that has a URL column."
            );
        }
        throw new UserFacingError(
            `Found ${withUrl.toLocaleString("en-US")} websites, but none had a valid visit date. Make sure your export includes visit times (for CSV, a "date" or "time" column).`
        );
    }

    const allDomains = Array.from(domainCounts.values());

    return {
        totalVisits,
        uniqueDomains: allDomains.length,
        singleVisitDomains: allDomains.filter((d) => d.count === 1).length,
        skippedEntries,
        topDomains: allDomains
            .slice()
            .sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain))
            .slice(0, 100),
        visitsByHour: visitsByHour.map((count, hour) => ({ hour, count })),
        visitsByDayOfWeek: Object.entries(visitsByDayOfWeek).map(([day, count]) => ({ day, count })),
        visitsByDate: Array.from(visitsByDate, ([date, count]) => ({ date, count })).sort((a, b) =>
            a.date < b.date ? -1 : a.date > b.date ? 1 : 0
        ),
        categories: Array.from(categoryCounts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
        gems: allDomains
            .filter((d) => d.count <= 3)
            .sort((a, b) => a.count - b.count || hashString(a.domain) - hashString(b.domain))
            .slice(0, 5),
    };
}

/** Parse and analyse a whole export file's text. Throws UserFacingError for unusable input. */
export function analyzeHistoryText(text: string, now?: number): AnalyzedData {
    return analyzeEntries(extractEntries(text), now);
}
