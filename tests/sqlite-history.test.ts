import { describe, expect, it, vi } from "vitest";
import initSqlJs, { type SqlJsStatic } from "sql.js";
import { UserFacingError } from "../lib/analyzer";
import { analyzeHistoryFile } from "../lib/history-file";
import { readSqliteHistory } from "../lib/sqlite-history";
import { localDateKey } from "../lib/stats";

// In Node the wasm is resolved from node_modules, not from the browser path "/sql-wasm.wasm".
vi.mock("sql.js", async () => {
    const actual = await vi.importActual<{ default: typeof initSqlJs }>("sql.js");
    return { default: () => actual.default() };
});

let sqlPromise: Promise<SqlJsStatic> | undefined;
const loader = () => (sqlPromise ??= initSqlJs());

async function makeDb(statements: string[]): Promise<Uint8Array> {
    const SQL = await loader();
    const db = new SQL.Database();
    for (const s of statements) db.run(s);
    const bytes = db.export();
    db.close();
    return bytes;
}

// 2024-03-15 12:00:00 UTC
const T_MS = Date.UTC(2024, 2, 15, 12, 0, 0);
const NOW = Date.UTC(2024, 5, 1);

const chrome = () =>
    makeDb([
        "CREATE TABLE urls (id INTEGER PRIMARY KEY, url TEXT)",
        "CREATE TABLE visits (id INTEGER PRIMARY KEY, url INTEGER, visit_time INTEGER, transition INTEGER)",
        "INSERT INTO urls VALUES (1, 'https://example.com/a'), (2, 'https://embed.example.org/frame')",
        `INSERT INTO visits VALUES (1, 1, ${(T_MS + 11644473600000) * 1000}, 805306368)`,
        `INSERT INTO visits VALUES (2, 1, ${(T_MS + 11644473600000) * 1000 + 3600e6}, 1)`,
        `INSERT INTO visits VALUES (3, 2, ${(T_MS + 11644473600000) * 1000}, 3)`,
        `INSERT INTO visits VALUES (4, 2, ${(T_MS + 11644473600000) * 1000}, 4)`,
    ]);

const firefox = () =>
    makeDb([
        "CREATE TABLE moz_places (id INTEGER PRIMARY KEY, url TEXT)",
        "CREATE TABLE moz_historyvisits (id INTEGER PRIMARY KEY, place_id INTEGER, visit_date INTEGER, visit_type INTEGER)",
        "INSERT INTO moz_places VALUES (1, 'https://mozilla.org/x'), (2, 'https://embed.example.org/')",
        `INSERT INTO moz_historyvisits VALUES (1, 1, ${T_MS * 1000}, 1)`,
        `INSERT INTO moz_historyvisits VALUES (2, 2, ${T_MS * 1000}, 4)`,
        `INSERT INTO moz_historyvisits VALUES (3, 2, ${T_MS * 1000}, 8)`,
    ]);

const safari = () =>
    makeDb([
        "CREATE TABLE history_items (id INTEGER PRIMARY KEY, url TEXT)",
        "CREATE TABLE history_visits (id INTEGER PRIMARY KEY, history_item INTEGER, visit_time REAL)",
        "INSERT INTO history_items VALUES (1, 'https://apple.com/mac')",
        `INSERT INTO history_visits VALUES (1, 1, ${T_MS / 1000 - 978307200})`,
    ]);

describe("readSqliteHistory", () => {
    it("reads Chrome and excludes subframe visits", async () => {
        const entries = await readSqliteHistory(await chrome(), loader);
        expect(entries).toHaveLength(2);
        expect(entries.map((e) => e.url)).toEqual(["https://example.com/a", "https://example.com/a"]);
        expect(entries.map((e) => e.ts)).toEqual([T_MS, T_MS + 3600e3]);
    });

    it("reads Firefox and excludes embed/framed visits", async () => {
        const entries = await readSqliteHistory(await firefox(), loader);
        expect(entries).toEqual([{ url: "https://mozilla.org/x", ts: T_MS }]);
    });

    it("reads Safari seconds-since-2001 timestamps", async () => {
        const entries = await readSqliteHistory(await safari(), loader);
        expect(entries).toEqual([{ url: "https://apple.com/mac", ts: T_MS }]);
    });

    it("opens WAL-flagged databases", async () => {
        const bytes = await firefox();
        bytes[18] = 2;
        bytes[19] = 2;
        const entries = await readSqliteHistory(bytes, loader);
        expect(entries).toHaveLength(1);
        expect(bytes[18]).toBe(2); // input is not mutated
    });

    it("rejects unknown schemas", async () => {
        const bytes = await makeDb(["CREATE TABLE foo (id INTEGER)"]);
        await expect(readSqliteHistory(bytes, loader)).rejects.toThrow(UserFacingError);
        await expect(readSqliteHistory(bytes, loader)).rejects.toThrow(/places\.sqlite/);
    });

    it("rejects corrupt databases", async () => {
        const bytes = new Uint8Array(2048).fill(7);
        await expect(readSqliteHistory(bytes, loader)).rejects.toThrow(UserFacingError);
    });
});

describe("analyzeHistoryFile", () => {
    it.each([
        ["Chrome", chrome, 2],
        ["Firefox", firefox, 1],
        ["Safari", safari, 1],
    ])("analyses a %s database", async (_n, make, visits) => {
        const result = await analyzeHistoryFile(new Blob([new Uint8Array(await make())]), NOW);
        expect(result.totalVisits).toBe(visits);
        expect(result.visitsByDate[0].date).toBe(localDateKey(new Date(T_MS)));
    });

    it("still handles CSV/JSON-like text", async () => {
        const csv = `url,date\nhttps://example.com/,${new Date(T_MS).toISOString()}\n`;
        const result = await analyzeHistoryFile(new Blob([csv]), NOW);
        expect(result.totalVisits).toBe(1);
    });

    it("still handles a JSON export", async () => {
        const json = JSON.stringify([{ url: "https://example.com/", lastVisitTime: T_MS }]);
        const result = await analyzeHistoryFile(new Blob([json]), NOW);
        expect(result.totalVisits).toBe(1);
    });
});
