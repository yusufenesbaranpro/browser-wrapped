import { describe, expect, it } from "vitest";
import {
    UserFacingError,
    analyzeEntries,
    analyzeHistoryText,
    detectDelimiter,
    extractEntries,
    getDomain,
    parseCSV,
    parseNumericTimestamp,
    parseTimestamp,
} from "../lib/analyzer";
import { CATEGORIES, CATEGORY_MAP, getCategory } from "../lib/categories";
import { localDateKey } from "../lib/stats";

const NOW = new Date(2025, 5, 15, 12, 0, 0).getTime();
const EPOCH_1601_MS = 11644473600000;

/** A local-time date helper so expectations never depend on the machine timezone. */
const local = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s);

function expectUserFacing(fn: () => unknown, match?: RegExp) {
    let caught: unknown;
    try {
        fn();
    } catch (e) {
        caught = e;
    }
    expect(caught).toBeInstanceOf(UserFacingError);
    if (match) expect((caught as Error).message).toMatch(match);
}

describe("parseNumericTimestamp / parseTimestamp", () => {
    const ref = local(2025, 3, 1, 14, 30, 0);
    const ms = ref.getTime();

    it("handles Unix seconds", () => {
        expect(parseNumericTimestamp(ms / 1000)?.getTime()).toBe(ms);
    });
    it("handles Unix milliseconds", () => {
        expect(parseNumericTimestamp(ms)?.getTime()).toBe(ms);
    });
    it("handles Unix microseconds (Takeout time_usec)", () => {
        expect(parseNumericTimestamp(ms * 1000)?.getTime()).toBe(ms);
    });
    it("handles Chrome/WebKit microseconds since 1601", () => {
        const v = (ms + EPOCH_1601_MS) * 1000;
        expect(v).toBeGreaterThan(1e16);
        expect(v).toBeLessThan(1e17);
        expect(parseNumericTimestamp(v)?.getTime()).toBe(ms);
    });
    it("handles Windows FILETIME", () => {
        const v = (ms + EPOCH_1601_MS) * 1e4;
        expect(v).toBeGreaterThanOrEqual(1e17);
        expect(parseNumericTimestamp(v)?.getTime()).toBe(ms);
    });
    it("handles numeric strings", () => {
        expect(parseTimestamp(String(ms))?.getTime()).toBe(ms);
        expect(parseTimestamp(`  ${ms / 1000}  `)?.getTime()).toBe(ms);
        expect(parseTimestamp(String(ms * 1000))?.getTime()).toBe(ms);
    });
    it("handles ISO strings", () => {
        expect(parseTimestamp("2025-03-01T10:00:00Z")?.getTime()).toBe(Date.UTC(2025, 2, 1, 10));
    });
    it("parses date-only strings as LOCAL midnight", () => {
        const d = parseTimestamp("2025-03-01");
        expect(d?.getTime()).toBe(local(2025, 3, 1).getTime());
        expect(d?.getHours()).toBe(0);
        expect(d?.getDate()).toBe(1);
    });
    it("does not treat a bare year as a timestamp", () => {
        expect(parseTimestamp("2025")).toBeNull();
    });
    it("returns null for invalid, zero, negative and tiny values", () => {
        for (const bad of [0, -5, NaN, Infinity, 12345, "0", "abc", "", "   ", null, undefined, {}, [], true]) {
            expect(parseTimestamp(bad)).toBeNull();
        }
        expect(parseNumericTimestamp(-1e12)).toBeNull();
        expect(parseNumericTimestamp(0)).toBeNull();
    });
});

describe("regressions", () => {
    // new Date("-1") would be read by V8 as 2001-01-01; negative numbers must be rejected instead.
    it("rejects negative numeric strings instead of parsing them as dates", () => {
        expect(parseTimestamp("-1")).toBeNull();
    });
    // A "Visited URL" header contains "visited" but is the URL column, never the date column.
    it("does not use a 'Visited URL' header as the date column", () => {
        expect(extractEntries("Visited URL,date\nhttps://a.com,2025-03-01")).toEqual([{ url: "https://a.com", ts: "2025-03-01" }]);
    });
});

describe("getDomain", () => {
    it("normalises regular URLs", () => {
        expect(getDomain("https://www.Example.com/a?b=1")).toBe("example.com");
        expect(getDomain("HTTPS://WWW.GitHub.com/x")).toBe("github.com");
        expect(getDomain("HtTp://news.site.org")).toBe("news.site.org");
        expect(getDomain("  https://example.com  ")).toBe("example.com");
    });
    it("handles scheme-less input", () => {
        expect(getDomain("example.com")).toBe("example.com");
        expect(getDomain("www.example.com/path")).toBe("example.com");
        expect(getDomain("localhost:3000")).toBe("localhost");
        expect(getDomain("localhost:3000/app")).toBe("localhost");
    });
    it("does not mistake hostnames that start with a scheme word for schemes", () => {
        expect(getDomain("http-guide.com")).toBe("http-guide.com");
        expect(getDomain("https-everywhere.org/faq")).toBe("https-everywhere.org");
        expect(getDomain("data.example.com")).toBe("data.example.com");
    });
    it("returns null for non-web or invalid values", () => {
        for (const v of [
            "chrome://settings",
            "CHROME://flags",
            "about:blank",
            "file:///C:/x.txt",
            "javascript:alert(1)",
            "data:text/html,hi",
            "mailto:a@b.c",
            "chrome-extension://abc/page.html",
            "view-source:https://x.com",
            "",
            "   ",
            "http://",
            null,
            undefined,
            42,
            {},
        ]) {
            expect(getDomain(v)).toBeNull();
        }
    });
});

describe("getCategory", () => {
    it("matches exact domains", () => {
        expect(getCategory("github.com")).toBe("Development");
        expect(getCategory("google.com")).toBe("Search");
        expect(getCategory("localhost")).toBe("Development");
    });
    it("uses the longest matching suffix", () => {
        expect(getCategory("foo.docs.google.com")).toBe("Productivity");
        expect(getCategory("docs.google.com")).toBe("Productivity");
        expect(getCategory("maps.google.com")).toBe("Search");
        expect(getCategory("gist.github.com")).toBe("Development");
        expect(getCategory("music.youtube.com")).toBe("Music");
        expect(getCategory("m.youtube.com")).toBe("Video/Streaming");
    });
    it("returns Other for unknown domains and does not match inherited props", () => {
        expect(getCategory("unknown-site.example")).toBe("Other");
        expect(getCategory("constructor")).toBe("Other");
        expect(getCategory("toString")).toBe("Other");
        expect(getCategory("")).toBe("Other");
    });
    it("is stable on repeated (cached) calls", () => {
        expect(getCategory("a.b.github.com")).toBe(getCategory("a.b.github.com"));
    });
    it("only maps to known categories", () => {
        const known = new Set<string>(CATEGORIES);
        for (const [domain, cat] of Object.entries(CATEGORY_MAP)) {
            expect(known.has(cat), `${domain} -> ${cat}`).toBe(true);
        }
        expect(new Set(CATEGORIES).size).toBe(CATEGORIES.length);
    });
});

describe("CSV helpers", () => {
    it("detectDelimiter picks the most frequent header delimiter", () => {
        expect(detectDelimiter("url,date,title\nx")).toBe(",");
        expect(detectDelimiter("url;date;title\nx")).toBe(";");
        expect(detectDelimiter("url\tdate\ttitle\nx")).toBe("\t");
        expect(detectDelimiter("url")).toBe(",");
    });
    it("detectDelimiter ignores delimiters inside quotes and later lines", () => {
        expect(detectDelimiter('"a,b,c,d";url;date\nx,y,z,w,v')).toBe(";");
    });
    it("parseCSV handles quotes, escapes and embedded newlines", () => {
        const rows = parseCSV('a,"b ""q"" c","line1\nline2",d\n1,2,3,4', ",");
        expect(rows).toEqual([
            ["a", 'b "q" c', "line1\nline2", "d"],
            ["1", "2", "3", "4"],
        ]);
    });
    it("parseCSV handles CRLF, lone CR and a missing trailing newline", () => {
        expect(parseCSV("a,b\r\nc,d\r\n", ",")).toEqual([
            ["a", "b"],
            ["c", "d"],
        ]);
        expect(parseCSV("a,b\rc,d", ",")).toEqual([
            ["a", "b"],
            ["c", "d"],
        ]);
    });
    it("parseCSV keeps trailing empty fields", () => {
        expect(parseCSV("a,b,\n", ",")).toEqual([["a", "b", ""]]);
    });
});

describe("extractEntries: JSON", () => {
    it("reads a plain array", () => {
        const e = extractEntries(JSON.stringify([{ url: "https://a.com", lastVisitTime: 1700000000000 }]));
        expect(e).toEqual([{ url: "https://a.com", ts: 1700000000000 }]);
    });
    it("reads Takeout {Browser History: [...]}", () => {
        const e = extractEntries(
            JSON.stringify({ "Browser History": [{ url: "https://a.com", time_usec: 1700000000000000, title: "t" }] })
        );
        expect(e).toHaveLength(1);
        expect(e[0].ts).toBe(1700000000000000);
    });
    it("prefers Browser History over an earlier unrelated array", () => {
        const e = extractEntries(
            JSON.stringify({
                tags: [1, 2, 3],
                other: [{ url: "https://wrong.com", time: 1 }],
                "Browser History": [{ url: "https://right.com", time_usec: 1700000000000000 }],
            })
        );
        expect(e.map((x) => x.url)).toEqual(["https://right.com"]);
    });
    it("falls back to an unknown key that holds url objects", () => {
        const e = extractEntries(
            JSON.stringify({ meta: ["x"], stuff: [{ URL: "https://a.com", date: "2025-01-01" }] })
        );
        expect(e).toEqual([{ url: "https://a.com", ts: "2025-01-01" }]);
    });
    it("accepts alternative url and timestamp field names, and a BOM", () => {
        const text = "\uFEFF" + JSON.stringify([{ uri: "https://a.com", visit_date: 5 }, { url: "b.com", last_visit_time: 7 }]);
        expect(extractEntries(text)).toEqual([
            { url: "https://a.com", ts: 5 },
            { url: "b.com", ts: 7 },
        ]);
    });
    it("drops items without a string url", () => {
        const e = extractEntries(JSON.stringify([{ url: 5 }, null, { url: "https://a.com", time: 1 }]));
        expect(e).toHaveLength(1);
    });

    const bad: [string, string][] = [
        ["empty file", ""],
        ["whitespace only", "  \n "],
        ["malformed JSON", '[{"url": "https://a.com"'],
        ["empty array", "[]"],
        ["empty object", "{}"],
        ["[null]", "[null]"],
        ["[1,2,3]", "[1,2,3]"],
        ["wrong schema", JSON.stringify([{ name: "x", href: "https://a.com" }])],
        ["HTML bookmarks", "<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<DL><DT><A HREF='x'>x</A></DL>"],
        ["plain text", "hello world, this is just some text"],
    ];
    it.each(bad)("throws a UserFacingError for %s", (_name, text) => {
        expectUserFacing(() => extractEntries(text));
        expectUserFacing(() => analyzeHistoryText(text, NOW));
    });
    it("mentions HTML for a bookmarks file", () => {
        expectUserFacing(() => extractEntries("<!DOCTYPE html><html></html>"), /HTML/);
    });
});

describe("extractEntries: CSV", () => {
    it("parses comma, semicolon and tab delimited files", () => {
        for (const d of [",", ";", "\t"]) {
            const text = ["url", "date", "title"].join(d) + "\n" + ["https://a.com", "2025-03-01", "T"].join(d);
            expect(extractEntries(text)).toEqual([{ url: "https://a.com", ts: "2025-03-01" }]);
        }
    });
    it("handles quoted fields, escaped quotes and embedded newlines", () => {
        const text = 'title,url,date\n"He said ""hi""\nthere","https://a.com/x,y","2025-03-01"\n"t2",https://b.com,2025-03-02';
        expect(extractEntries(text)).toEqual([
            { url: "https://a.com/x,y", ts: "2025-03-01" },
            { url: "https://b.com", ts: "2025-03-02" },
        ]);
    });
    it("handles CRLF and a BOM", () => {
        const text = "\uFEFFurl,date\r\nhttps://a.com,2025-03-01\r\nhttps://b.com,2025-03-02\r\n";
        expect(extractEntries(text).map((e) => e.url)).toEqual(["https://a.com", "https://b.com"]);
    });
    it("recognises url header variants", () => {
        for (const h of ["URL", "Page URL", "Site url", " url "]) {
            const e = extractEntries(`${h},date\nhttps://a.com,2025-03-01`);
            expect(e).toEqual([{ url: "https://a.com", ts: "2025-03-01" }]);
        }
    });
    it("skips blank lines and rows without a url", () => {
        const e = extractEntries("url,date\n\nhttps://a.com,2025-03-01\n,2025-03-02\n");
        expect(e).toHaveLength(1);
    });
    it("ignores 'visit count' columns when finding the timestamp", () => {
        const e = extractEntries("url,visit_count,last_visit_time\nhttps://a.com,5,1700000000000");
        expect(e[0].ts).toBe("1700000000000");
    });
    it("combines separate date and time columns and spreads hours correctly", () => {
        const lines = ["date,time,url"];
        for (const h of [0, 7, 14, 23]) lines.push(`2025-03-01,${String(h).padStart(2, "0")}:30:00,https://a.com/${h}`);
        const data = analyzeHistoryText(lines.join("\n"), NOW);
        expect(data.totalVisits).toBe(4);
        for (const h of [0, 7, 14, 23]) expect(data.visitsByHour[h].count).toBe(1);
        expect(data.visitsByDate).toEqual([{ date: "2025-03-01", count: 4 }]);
    });
    it("throws when there is no url column", () => {
        expectUserFacing(() => extractEntries("name,date\nfoo,2025-03-01"), /url/i);
    });
    it("throws for header-only CSV", () => {
        expectUserFacing(() => extractEntries("url,date"));
    });
});

describe("analyzeHistoryText: skipping and errors", () => {
    const visit = (url: string, ts: unknown) => ({ url, lastVisitTime: ts });
    const good = new Date(2025, 2, 1, 10).getTime();

    it("skips garbage dates, too-old and future dates, never dating them 'now'", () => {
        const text = JSON.stringify([
            visit("https://ok.com", good),
            visit("https://nodate.com", null),
            visit("https://garbage.com", "not a date"),
            visit("https://zero.com", 0),
            visit("https://neg.com", -1000),
            visit("https://old.com", "1990-01-01"),
            visit("https://future.com", new Date(2030, 0, 1).getTime()),
            visit("https://future2.com", "2031-05-05"),
            { url: "https://missing.com" },
        ]);
        const data = analyzeHistoryText(text, NOW);
        expect(data.totalVisits).toBe(1);
        expect(data.skippedEntries).toBe(8);
        expect(data.visitsByDate).toEqual([{ date: localDateKey(new Date(good)), count: 1 }]);
        expect(data.topDomains.map((d) => d.domain)).toEqual(["ok.com"]);
    });
    it("counts non-web URLs as skipped", () => {
        const text = JSON.stringify([visit("https://ok.com", good), visit("chrome://settings", good), visit("about:blank", good)]);
        const data = analyzeHistoryText(text, NOW);
        expect(data.totalVisits).toBe(1);
        expect(data.skippedEntries).toBe(2);
    });
    it("accepts a visit up to one day in the future (clock skew)", () => {
        const data = analyzeHistoryText(JSON.stringify([visit("https://a.com", NOW + 3600_000)]), NOW);
        expect(data.totalVisits).toBe(1);
        expectUserFacing(() => analyzeHistoryText(JSON.stringify([visit("https://a.com", NOW + 3 * 86400_000)]), NOW));
    });
    it("explains all-undated rows by mentioning a valid visit date", () => {
        const text = JSON.stringify([visit("https://a.com", null), visit("https://b.com", "junk")]);
        expectUserFacing(() => analyzeHistoryText(text, NOW), /valid visit date/);
    });
    it("explains files with only chrome:// URLs", () => {
        const text = JSON.stringify([visit("chrome://settings", good), visit("chrome://history", good)]);
        expectUserFacing(() => analyzeHistoryText(text, NOW), /website addresses/);
    });
});

describe("analyzeEntries: aggregates", () => {
    const entries = (() => {
        const out: { url: string; ts: number }[] = [];
        const push = (url: string, n: number, base: Date) => {
            for (let i = 0; i < n; i++) out.push({ url, ts: new Date(base.getTime() + i * 3600_000).getTime() });
        };
        push("https://www.github.com/a", 10, local(2025, 3, 1, 8));
        push("https://docs.google.com/d", 5, local(2025, 3, 2, 9));
        push("https://single1.com", 1, local(2025, 3, 3, 23));
        push("https://single2.com", 1, local(2025, 3, 4, 0));
        push("https://double.com", 2, local(2025, 3, 5, 15));
        push("https://triple.com", 3, local(2025, 3, 6, 6));
        push("https://quad.com", 4, local(2025, 3, 7, 6));
        return out;
    })();
    const data = analyzeEntries(entries, NOW);

    it("computes totals", () => {
        expect(data.totalVisits).toBe(26);
        expect(data.uniqueDomains).toBe(7);
        expect(data.singleVisitDomains).toBe(2);
        expect(data.skippedEntries).toBe(0);
    });
    it("sorts topDomains descending with categories", () => {
        const counts = data.topDomains.map((d) => d.count);
        expect(counts).toEqual([...counts].sort((a, b) => b - a));
        expect(data.topDomains[0]).toEqual({ domain: "github.com", count: 10, category: "Development" });
        expect(data.topDomains[1].category).toBe("Productivity");
    });
    it("has 24 hour buckets summing to total", () => {
        expect(data.visitsByHour).toHaveLength(24);
        expect(data.visitsByHour.map((h) => h.hour)).toEqual([...Array(24).keys()]);
        expect(data.visitsByHour.reduce((s, h) => s + h.count, 0)).toBe(26);
    });
    it("places visits in the local hour", () => {
        const expected = new Array<number>(24).fill(0);
        for (const e of entries) expected[new Date(e.ts).getHours()]++;
        expect(data.visitsByHour.map((h) => h.count)).toEqual(expected);
    });
    it("has 7 day-of-week buckets summing to total", () => {
        expect(data.visitsByDayOfWeek.map((d) => d.day)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
        expect(data.visitsByDayOfWeek.reduce((s, d) => s + d.count, 0)).toBe(26);
        const sat = data.visitsByDayOfWeek.find((d) => d.day === "Sat");
        const expectedSat = entries.filter((e) => new Date(e.ts).getDay() === 6).length;
        expect(sat?.count).toBe(expectedSat);
    });
    it("has ascending local date keys summing to total", () => {
        const keys = data.visitsByDate.map((d) => d.date);
        expect(keys).toEqual([...keys].sort());
        for (const k of keys) expect(k).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(data.visitsByDate.reduce((s, d) => s + d.count, 0)).toBe(26);
        const expectedKeys = new Set(entries.map((e) => localDateKey(new Date(e.ts))));
        expect(new Set(keys)).toEqual(expectedKeys);
    });
    it("sums categories to total", () => {
        expect(data.categories.reduce((s, c) => s + c.count, 0)).toBe(26);
        const counts = data.categories.map((c) => c.count);
        expect(counts).toEqual([...counts].sort((a, b) => b - a));
    });
    it("picks deterministic gems with count <= 3", () => {
        const again = analyzeEntries(entries.slice().reverse(), NOW);
        expect(again.gems).toEqual(data.gems);
        expect(data.gems.length).toBeLessThanOrEqual(5);
        expect(data.gems.every((g) => g.count <= 3)).toBe(true);
        expect(data.gems.map((g) => g.domain).sort()).toEqual(
            ["double.com", "single1.com", "single2.com", "triple.com"].sort()
        );
    });
    it("caps gems at 5 and topDomains at 100", () => {
        const many = Array.from({ length: 300 }, (_, i) => ({ url: `https://site${i}.com`, ts: local(2025, 3, 1, 10).getTime() }));
        const d = analyzeEntries(many, NOW);
        expect(d.gems).toHaveLength(5);
        expect(d.topDomains).toHaveLength(100);
        expect(d.uniqueDomains).toBe(300);
        expect(d.singleVisitDomains).toBe(300);
    });
    it("handles every timestamp format end-to-end", () => {
        const ms = local(2025, 3, 1, 14, 30).getTime();
        const ts = [ms / 1000, ms, ms * 1000, (ms + EPOCH_1601_MS) * 1000, (ms + EPOCH_1601_MS) * 1e4, String(ms), new Date(ms).toISOString()];
        const d = analyzeEntries(ts.map((t) => ({ url: "https://a.com", ts: t })), NOW);
        expect(d.totalVisits).toBe(ts.length);
        expect(d.visitsByHour[14].count).toBe(ts.length);
    });
});

describe("performance", () => {
    it("analyzes 100k entries quickly", () => {
        const base = local(2024, 1, 1).getTime();
        const arr = Array.from({ length: 100_000 }, (_, i) => ({
            url: `https://sub${i % 2000}.site${i % 500}.com/p/${i}`,
            ts: base + (i % 365) * 86400_000 + (i % 24) * 3600_000,
        }));
        const start = performance.now();
        const d = analyzeEntries(arr, NOW);
        const elapsed = performance.now() - start;
        expect(d.totalVisits).toBe(100_000);
        expect(elapsed).toBeLessThan(3000);
    });
});
