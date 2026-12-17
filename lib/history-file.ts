import { analyzeEntries, analyzeHistoryText } from "./analyzer";
import type { AnalyzedData } from "./types";

const SQLITE_MAGIC = "SQLite format 3\0";

async function isSqlite(file: Blob): Promise<boolean> {
    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (head.length < 16) return false;
    for (let i = 0; i < 16; i++) {
        if (head[i] !== SQLITE_MAGIC.charCodeAt(i)) return false;
    }
    return true;
}

/** Analyse an uploaded history file: raw SQLite database, or JSON/CSV text export. */
export async function analyzeHistoryFile(file: Blob, now?: number): Promise<AnalyzedData> {
    if (await isSqlite(file)) {
        // Lazy chunk: sql.js is only fetched when a SQLite file is uploaded.
        const { readSqliteHistory } = await import("./sqlite-history");
        const entries = await readSqliteHistory(new Uint8Array(await file.arrayBuffer()));
        return analyzeEntries(entries, now);
    }
    return analyzeHistoryText(await file.text(), now);
}
