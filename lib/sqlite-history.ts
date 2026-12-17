/**
 * Reads visit history straight out of a browser's SQLite database
 * (Chrome/Edge/Brave `History`, Firefox `places.sqlite`, Safari `History.db`).
 * sql.js (WASM) is loaded lazily and only when a SQLite file is uploaded.
 */
import type { SqlJsStatic } from "sql.js";
import { UserFacingError, type HistoryEntry } from "./analyzer";

export type SqlJsLoader = () => Promise<SqlJsStatic>;

const OPEN_ERROR =
    "We couldn't open this database. If your browser is open, close it or copy the file first, then try again. The file may also be encrypted or corrupt.";
const SCHEMA_ERROR =
    "This SQLite file isn't a browser history database we recognise. Upload Chrome/Edge/Brave's \"History\", Firefox's \"places.sqlite\", or Safari's \"History.db\".";

/** Loads sql.js with the WASM served from our own origin. */
export const defaultSqlJsLoader: SqlJsLoader = async () => {
    const mod = await import("sql.js");
    const init = (mod as unknown as { default?: typeof mod.default }).default ?? mod.default;
    // The bundled worker runs from a blob: URL, so a root-relative path can't be resolved; use the page origin.
    const origin = typeof location !== "undefined" ? location.origin : "";
    return init({ locateFile: () => `${origin}/sql-wasm.wasm` });
};

/** WAL-mode files (header bytes 18/19 == 2) can't be opened by sql.js; patch them to rollback mode on a copy. */
function patchWal(bytes: Uint8Array): Uint8Array {
    if (bytes.length > 19 && bytes[18] === 2 && bytes[19] === 2) {
        const copy = bytes.slice();
        copy[18] = 1;
        copy[19] = 1;
        return copy;
    }
    return bytes;
}

const CHROME_EPOCH_OFFSET_MS = 11644473600000;
const SAFARI_EPOCH_OFFSET_S = 978307200;

interface Schema {
    tables: string[];
    sql: string;
    toMs: (raw: number) => number;
}

const SCHEMAS: Schema[] = [
    {
        tables: ["urls", "visits"],
        sql: "SELECT urls.url, visits.visit_time FROM visits JOIN urls ON urls.id = visits.url WHERE (visits.transition & 255) NOT IN (3, 4)",
        toMs: (t) => t / 1000 - CHROME_EPOCH_OFFSET_MS,
    },
    {
        tables: ["moz_historyvisits", "moz_places"],
        sql: "SELECT p.url, v.visit_date FROM moz_historyvisits v JOIN moz_places p ON p.id = v.place_id WHERE v.visit_type NOT IN (4, 8)",
        toMs: (t) => t / 1000,
    },
    {
        tables: ["history_visits", "history_items"],
        sql: "SELECT i.url, v.visit_time FROM history_visits v JOIN history_items i ON i.id = v.history_item",
        toMs: (t) => (t + SAFARI_EPOCH_OFFSET_S) * 1000,
    },
];

export async function readSqliteHistory(
    bytes: Uint8Array,
    loadSqlJs: SqlJsLoader = defaultSqlJsLoader
): Promise<HistoryEntry[]> {
    const SQL = await loadSqlJs();
    let db: InstanceType<SqlJsStatic["Database"]>;
    try {
        db = new SQL.Database(patchWal(bytes));
    } catch {
        throw new UserFacingError(OPEN_ERROR);
    }
    try {
        let names: string[];
        try {
            const res = db.exec("SELECT name FROM sqlite_master WHERE type = 'table'");
            names = (res[0]?.values ?? []).map((r) => String(r[0]));
        } catch {
            throw new UserFacingError(OPEN_ERROR);
        }
        const schema = SCHEMAS.find((s) => s.tables.every((t) => names.includes(t)));
        if (!schema) throw new UserFacingError(SCHEMA_ERROR);

        const entries: HistoryEntry[] = [];
        const stmt = db.prepare(schema.sql);
        try {
            while (stmt.step()) {
                const [url, raw] = stmt.get();
                if (typeof url !== "string" || typeof raw !== "number" || !Number.isFinite(raw)) continue;
                entries.push({ url, ts: Math.round(schema.toMs(raw)) });
            }
        } finally {
            stmt.free();
        }
        return entries;
    } catch (err) {
        if (err instanceof UserFacingError) throw err;
        throw new UserFacingError(SCHEMA_ERROR);
    } finally {
        db.close();
    }
}
