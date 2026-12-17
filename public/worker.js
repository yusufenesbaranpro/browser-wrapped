// ─── Category Map ────────────────────────────────────────────────────────────
const CATEGORY_MAP = {
    // Development
    "github.com": "Development",
    "stackoverflow.com": "Development",
    "gitlab.com": "Development",
    "bitbucket.org": "Development",
    "localhost": "Development",
    "dev.to": "Development",
    "npmjs.com": "Development",
    "pypi.org": "Development",
    "replit.com": "Development",
    "glitch.com": "Development",
    "w3schools.com": "Development",
    "mdn.mozilla.org": "Development",
    "developer.mozilla.org": "Development",
    "codepen.io": "Development",
    "jsfiddle.net": "Development",
    "codesandbox.io": "Development",

    // Cloud / DevOps
    "aws.amazon.com": "Cloud/DevOps",
    "console.cloud.google.com": "Cloud/DevOps",
    "firebase.google.com": "Cloud/DevOps",
    "vercel.com": "Cloud/DevOps",
    "netlify.com": "Cloud/DevOps",
    "heroku.com": "Cloud/DevOps",
    "digitalocean.com": "Cloud/DevOps",

    // Learning
    "codecademy.com": "Learning",
    "freecodecamp.org": "Learning",
    "udemy.com": "Learning",
    "coursera.org": "Learning",
    "edx.org": "Learning",
    "khanacademy.org": "Learning",
    "pluralsight.com": "Learning",
    "skillshare.com": "Learning",
    "duolingo.com": "Learning",

    // Social Media
    "facebook.com": "Social Media",
    "twitter.com": "Social Media",
    "x.com": "Social Media",
    "instagram.com": "Social Media",
    "reddit.com": "Social Media",
    "tiktok.com": "Social Media",
    "pinterest.com": "Social Media",
    "tumblr.com": "Social Media",
    "snapchat.com": "Social Media",
    "mastodon.social": "Social Media",
    "threads.net": "Social Media",

    // Communication
    "messenger.com": "Communication",
    "whatsapp.com": "Communication",
    "telegram.org": "Communication",
    "discord.com": "Communication",
    "slack.com": "Communication",
    "zoom.us": "Communication",
    "teams.microsoft.com": "Communication",
    "meet.google.com": "Communication",
    "skype.com": "Communication",

    // Professional
    "linkedin.com": "Professional",

    // Video / Streaming
    "youtube.com": "Video/Streaming",
    "netflix.com": "Video/Streaming",
    "twitch.tv": "Video/Streaming",
    "hulu.com": "Video/Streaming",
    "disneyplus.com": "Video/Streaming",
    "primevideo.com": "Video/Streaming",
    "hbomax.com": "Video/Streaming",
    "max.com": "Video/Streaming",
    "peacocktv.com": "Video/Streaming",
    "vimeo.com": "Video/Streaming",
    "dailymotion.com": "Video/Streaming",
    "puhutv.com": "Video/Streaming",
    "exxen.com": "Video/Streaming",
    "blutv.com": "Video/Streaming",

    // Music
    "spotify.com": "Music",
    "soundcloud.com": "Music",
    "music.apple.com": "Music",
    "music.youtube.com": "Music",
    "deezer.com": "Music",
    "tidal.com": "Music",

    // Gaming
    "steamcommunity.com": "Gaming",
    "steampowered.com": "Gaming",
    "epicgames.com": "Gaming",
    "roblox.com": "Gaming",
    "minecraft.net": "Gaming",
    "battle.net": "Gaming",
    "ea.com": "Gaming",
    "ubisoft.com": "Gaming",

    // Entertainment
    "imdb.com": "Entertainment",
    "letterboxd.com": "Entertainment",
    "rottentomatoes.com": "Entertainment",

    // Search
    "google.com": "Search",
    "bing.com": "Search",
    "duckduckgo.com": "Search",
    "search.brave.com": "Search",
    "yandex.com": "Search",

    // Productivity
    "docs.google.com": "Productivity",
    "sheets.google.com": "Productivity",
    "slides.google.com": "Productivity",
    "drive.google.com": "Productivity",
    "calendar.google.com": "Productivity",
    "microsoft.com": "Productivity",
    "office.com": "Productivity",
    "notion.so": "Productivity",
    "trello.com": "Productivity",
    "asana.com": "Productivity",
    "todoist.com": "Productivity",
    "airtable.com": "Productivity",
    "obsidian.md": "Productivity",

    // Email
    "mail.google.com": "Email",
    "gmail.com": "Email",
    "outlook.live.com": "Email",
    "outlook.com": "Email",
    "yahoo.com": "Email",
    "protonmail.com": "Email",

    // Design
    "canva.com": "Design",
    "figma.com": "Design",
    "adobe.com": "Design",
    "behance.net": "Design",
    "dribbble.com": "Design",

    // AI Tools
    "chatgpt.com": "AI Tools",
    "chat.openai.com": "AI Tools",
    "openai.com": "AI Tools",
    "claude.ai": "AI Tools",
    "gemini.google.com": "AI Tools",
    "bard.google.com": "AI Tools",
    "perplexity.ai": "AI Tools",
    "copilot.microsoft.com": "AI Tools",
    "midjourney.com": "AI Tools",

    // News
    "medium.com": "Blog/Reading",
    "substack.com": "Blog/Reading",
    "wikipedia.org": "Reference",
    "nytimes.com": "News",
    "cnn.com": "News",
    "bbc.com": "News",
    "bbc.co.uk": "News",
    "theguardian.com": "News",
    "reuters.com": "News",
    "habr.com": "News",
    "quora.com": "Reference",
    "weather.com": "Reference",
    "hurriyet.com.tr": "News",
    "milliyet.com.tr": "News",
    "sabah.com.tr": "News",
    "ntv.com.tr": "News",

    // Shopping
    "amazon.com": "Shopping",
    "ebay.com": "Shopping",
    "etsy.com": "Shopping",
    "walmart.com": "Shopping",
    "aliexpress.com": "Shopping",
    "trendyol.com": "Shopping",
    "hepsiburada.com": "Shopping",
    "n11.com": "Shopping",
    "sahibinden.com": "Shopping",
    "dolap.com": "Shopping",
    "yemeksepeti.com": "Shopping",
    "getir.com": "Shopping",
    "migros.com.tr": "Shopping",
    "a101.com.tr": "Shopping",
};


// ─── Errors ──────────────────────────────────────────────────────────────────

/** An error whose message is safe and helpful to show to the user as-is. */
class UserFacingError extends Error {}

// ─── Domains & categories ────────────────────────────────────────────────────

const NON_WEB_SCHEME = /^(about|data|javascript|mailto|blob|view-source|chrome|chrome-extension|edge|brave|opera|vivaldi|moz-extension|file|resource):/i;

/**
 * Extract a clean hostname (lowercase, no "www.") from a URL string.
 * Returns null for browser-internal pages (chrome://, about:, file:// ...) and unparseable values.
 */
function getDomain(rawUrl) {
    if (typeof rawUrl !== "string") return null;
    const s = rawUrl.trim();
    if (!s) return null;
    if (NON_WEB_SCHEME.test(s)) return null;

    let url;
    try {
        url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : "https://" + s);
    } catch {
        return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "ftp:") return null;
    const host = url.hostname.replace(/^www\./, "");
    return host || null;
}

const categoryCache = new Map();

/** Map domain → category using the longest matching suffix (docs.google.com beats google.com). */
function getCategory(domain) {
    const cached = categoryCache.get(domain);
    if (cached) return cached;

    let category = "Other";
    let candidate = domain;
    while (candidate) {
        if (Object.prototype.hasOwnProperty.call(CATEGORY_MAP, candidate)) {
            category = CATEGORY_MAP[candidate];
            break;
        }
        const dot = candidate.indexOf(".");
        if (dot === -1) break;
        candidate = candidate.slice(dot + 1);
    }
    categoryCache.set(domain, category);
    return category;
}

// ─── Timestamps ──────────────────────────────────────────────────────────────

/** Milliseconds between 1601-01-01 (Windows/WebKit epoch) and 1970-01-01 (Unix epoch). */
const EPOCH_1601_OFFSET_MS = 11644473600000;
const MIN_YEAR = 1995;

/**
 * Convert a numeric timestamp to a Date by its magnitude:
 *  - ≥ 1e17: Windows FILETIME (100 ns ticks since 1601)
 *  - ≥ 1e16: Chrome/WebKit database time (µs since 1601)
 *  - ≥ 1e14: Unix microseconds (Google Takeout time_usec, Firefox visit_date)
 *  - ≥ 1e11: Unix milliseconds (extensions, JS Date.now())
 *  - ≥ 1e8:  Unix seconds
 */
function parseNumericTimestamp(n) {
    if (!Number.isFinite(n) || n <= 0) return null;
    if (n >= 1e17) return new Date(n / 1e4 - EPOCH_1601_OFFSET_MS);
    if (n >= 1e16) return new Date(n / 1e3 - EPOCH_1601_OFFSET_MS);
    if (n >= 1e14) return new Date(n / 1e3);
    if (n >= 1e11) return new Date(n);
    if (n >= 1e8) return new Date(n * 1000);
    return null;
}

function parseTimestamp(raw) {
    if (raw === null || raw === undefined || raw === "") return null;
    if (typeof raw === "number") return parseNumericTimestamp(raw);
    if (typeof raw !== "string") return null;

    const s = raw.trim();
    if (!s) return null;
    // Pure numbers must be handled before Date parsing ("2025" would otherwise become a year).
    if (/^\d+(\.\d+)?$/.test(s)) return parseNumericTimestamp(Number(s));
    // A bare "yyyy-MM-dd" would be parsed as UTC midnight and shift a day west of UTC; treat it as local.
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
}

/** A visit date is usable only if it is valid and not absurdly old or in the future. */
function isPlausibleDate(d, now) {
    return d && !isNaN(d.getTime()) && d.getFullYear() >= MIN_YEAR && d.getTime() <= now + 24 * 3600 * 1000;
}

/** Local calendar date as yyyy-MM-dd (matches localDateKey in lib/stats.ts). */
function localDateKey(d) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ─── JSON input ──────────────────────────────────────────────────────────────

function itemUrl(item) {
    if (!item || typeof item !== "object") return undefined;
    return item.url ?? item.URL ?? item.uri;
}

function looksLikeHistoryItem(item) {
    return typeof itemUrl(item) === "string";
}

/** Find the array of history entries in a parsed JSON export. */
function pickHistoryArray(json) {
    if (Array.isArray(json)) return json;
    if (!json || typeof json !== "object") return [];

    for (const key of ["Browser History", "BrowserHistory", "browserHistory", "history", "History", "items", "visits"]) {
        if (Array.isArray(json[key])) return json[key];
    }
    const arrays = Object.values(json).filter(Array.isArray);
    return arrays.find((a) => a.some(looksLikeHistoryItem)) || [];
}

function jsonItemTimestamp(item) {
    return (
        item.time_usec ??        // Google Takeout (Unix µs)
        item.lastVisitTime ??    // chrome.history API / "Export Chrome History" extension (Unix ms)
        item.visitTime ??
        item.visit_time ??
        item.visit_date ??       // Firefox moz_historyvisits (Unix µs)
        item.last_visit_date ??  // Firefox moz_places (Unix µs)
        item.last_visit_time ??  // Chrome History database (µs since 1601)
        item.timestamp ??
        item.date ??
        item.time ??
        null
    );
}

// ─── CSV input ───────────────────────────────────────────────────────────────

/** Pick the delimiter that appears most often (outside quotes) in the header line. */
function detectDelimiter(text) {
    const counts = { ",": 0, ";": 0, "\t": 0 };
    let inQuote = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === "\n" && !inQuote) break;
        if (ch === '"') inQuote = !inQuote;
        else if (!inQuote && ch in counts) counts[ch]++;
    }
    let best = ",";
    for (const d of Object.keys(counts)) if (counts[d] > counts[best]) best = d;
    return best;
}

/** RFC 4180 parser: quoted fields, "" escapes and line breaks inside quotes. */
function parseCSV(text, delimiter) {
    const rows = [];
    let row = [];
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

/** Turn CSV rows into { url, ts } items. Supports a single timestamp column or separate date + time columns. */
function csvToItems(text) {
    const rows = parseCSV(text, detectDelimiter(text)).filter((r) => r.some((c) => c.trim() !== ""));
    if (rows.length < 2) return { items: [], hasUrlColumn: false };

    const headers = rows[0].map((h) => h.toLowerCase().trim());
    let urlIdx = headers.findIndex((h) => h === "url");
    if (urlIdx === -1) urlIdx = headers.findIndex((h) => h.includes("url"));
    if (urlIdx === -1) return { items: [], hasUrlColumn: false };

    const isCount = (h) => h.includes("count");
    const dateIdx = headers.findIndex((h) => !isCount(h) && (h.includes("date") || h.includes("visited")));
    const timeIdx = headers.findIndex((h) => !isCount(h) && (h.includes("time") || h === "timestamp") && !h.includes("date"));

    const items = [];
    for (let i = 1; i < rows.length; i++) {
        const cols = rows[i];
        const url = (cols[urlIdx] || "").trim();
        if (!url) continue;

        const datePart = dateIdx !== -1 ? (cols[dateIdx] || "").trim() : "";
        const timePart = timeIdx !== -1 ? (cols[timeIdx] || "").trim() : "";
        let ts = datePart || timePart;
        // Separate "date" and "time" columns (e.g. 2025-03-01 + 14:30:00) are combined.
        if (datePart && /^\d{1,2}:\d{2}/.test(timePart)) ts = `${datePart} ${timePart}`;

        items.push({ url, ts });
    }
    return { items, hasUrlColumn: true };
}

// ─── Analysis ────────────────────────────────────────────────────────────────

/** Small stable string hash so "hidden gems" are the same every time for the same file. */
function hashString(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function analyze(entries) {
    const now = Date.now();
    const domainCounts = new Map();
    const visitsByHour = new Array(24).fill(0);
    const visitsByDayOfWeek = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    const visitsByDate = new Map();
    const categoryCounts = new Map();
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
        visitsByDate.set(key, (visitsByDate.get(key) || 0) + 1);

        const category = getCategory(domain);
        const entry = domainCounts.get(domain);
        if (entry) entry.count++;
        else domainCounts.set(domain, { domain, count: 1, category });
        categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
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
    const topDomains = allDomains.slice().sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain)).slice(0, 100);

    const gems = allDomains
        .filter((d) => d.count <= 3)
        .sort((a, b) => a.count - b.count || hashString(a.domain) - hashString(b.domain))
        .slice(0, 5);

    return {
        totalVisits,
        uniqueDomains: allDomains.length,
        singleVisitDomains: allDomains.filter((d) => d.count === 1).length,
        skippedEntries,
        topDomains,
        visitsByHour: visitsByHour.map((count, hour) => ({ hour, count })),
        visitsByDayOfWeek: Object.entries(visitsByDayOfWeek).map(([day, count]) => ({ day, count })),
        visitsByDate: Array.from(visitsByDate, ([date, count]) => ({ date, count })).sort((a, b) =>
            a.date < b.date ? -1 : a.date > b.date ? 1 : 0
        ),
        categories: Array.from(categoryCounts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
        gems,
    };
}

/** Read the file and normalise it to [{ url, ts }]. */
function extractEntries(text) {
    const trimmed = text.replace(/^\uFEFF/, "").trim();
    if (!trimmed) throw new UserFacingError("This file is empty. Please choose a browser history export.");

    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        let json;
        try {
            json = JSON.parse(trimmed);
        } catch {
            throw new UserFacingError("This file looks like JSON but couldn't be read. It may be incomplete or corrupted.");
        }
        const items = pickHistoryArray(json).filter(looksLikeHistoryItem);
        if (items.length === 0) {
            throw new UserFacingError(
                "This JSON file doesn't contain browser history entries. Each entry needs a \"url\" and a visit time."
            );
        }
        return items.map((item) => ({ url: itemUrl(item), ts: jsonItemTimestamp(item) }));
    }

    if (/^\s*<(!doctype|html|meta|dl)/i.test(trimmed)) {
        throw new UserFacingError(
            "This looks like an HTML file (for example a bookmarks backup). Browser Wrapped needs a history export in JSON or CSV format."
        );
    }

    const { items, hasUrlColumn } = csvToItems(trimmed);
    if (!hasUrlColumn) {
        throw new UserFacingError(
            "We couldn't recognise this file. Upload a JSON or CSV browser history export; CSV files need a header row with a \"url\" column."
        );
    }
    return items;
}

// ─── Worker entry ────────────────────────────────────────────────────────────

self.onmessage = async (e) => {
    try {
        const text = await e.data.text();
        const result = analyze(extractEntries(text));
        self.postMessage({ type: "RESULT", payload: result });
    } catch (err) {
        const message =
            err instanceof UserFacingError
                ? err.message
                : "Something went wrong while reading this file. Please try another export.";
        self.postMessage({ type: "ERROR", payload: message });
    }
};
