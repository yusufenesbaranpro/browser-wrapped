import type { AnalyzedData } from "./types";
import { DAY_FULL, dominantYear, averagePerActiveDay, formatHour, peakDay, peakHour, personaFor } from "./stats";

export type ShareFormat = "story" | "square";

export const SHARE_SIZES: Record<ShareFormat, { width: number; height: number }> = {
    story: { width: 1080, height: 1920 },
    square: { width: 1080, height: 1080 },
};

/** Truncate text with an ellipsis so that measure(result) <= maxWidth. Pure; measure is injected. */
export function fitText(measure: (s: string) => number, text: string, maxWidth: number): string {
    if (maxWidth <= 0) return "";
    if (measure(text) <= maxWidth) return text;
    const ellipsis = "…";
    let lo = 0;
    let hi = text.length;
    while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (measure(text.slice(0, mid) + ellipsis) <= maxWidth) lo = mid;
        else hi = mid - 1;
    }
    return lo === 0 ? ellipsis : text.slice(0, lo).trimEnd() + ellipsis;
}

/** Strip emoji / pictographs (canvas fonts may lack them) from persona labels. */
export function stripEmoji(s: string): string {
    return s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").trim();
}

function cssVar(name: string): string {
    const root = document.documentElement;
    return (getComputedStyle(root).getPropertyValue(name) || getComputedStyle(document.body).getPropertyValue(name)).trim();
}

function fontStack(varName: string, fallback: string): string {
    const v = cssVar(varName);
    return v ? `${v}, ${fallback}` : fallback;
}

export async function renderShareImage(data: AnalyzedData, format: ShareFormat): Promise<Blob> {
    const { width: W, height: H } = SHARE_SIZES[format];
    const story = format === "story";

    try {
        await document.fonts.ready;
    } catch {
        /* ignore */
    }
    const heading = fontStack("--font-space-grotesk", "sans-serif");
    const mono = fontStack("--font-space-mono", "monospace");
    // Make sure the weights we draw with are actually loaded.
    try {
        await Promise.all([
            document.fonts.load(`700 40px ${heading}`),
            document.fonts.load(`400 24px ${mono}`),
        ]);
    } catch {
        /* fall back silently */
    }

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not supported in this browser.");

    // Background
    const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.max(W, H) * 0.85);
    bg.addColorStop(0, "#7c3aed");
    bg.addColorStop(0.4, "#5b21b6");
    bg.addColorStop(0.8, "#4c1d95");
    bg.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const pad = 80;
    const innerW = W - pad * 2;
    const measureWith = (font: string) => (s: string) => {
        ctx.font = font;
        return ctx.measureText(s).width;
    };
    const text = (s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "left") => {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = "alphabetic";
        ctx.fillText(s, x, y);
    };

    const hour = peakHour(data);
    const day = peakDay(data);
    const dayName = DAY_FULL[day.day] ?? day.day;
    const { activeDays } = averagePerActiveDay(data);
    const year = dominantYear(data.visitsByDate);
    const topCat = data.categories[0];

    let y = story ? 170 : 120;

    // Header
    text("BROWSER WRAPPED", pad, y, `700 ${story ? 40 : 34}px ${mono}`, "rgba(243,232,255,0.9)");
    text(String(year), W - pad, y, `700 ${story ? 40 : 34}px ${mono}`, "#ffffff", "right");

    // Big total
    y += story ? 230 : 170;
    text(data.totalVisits.toLocaleString("en-US"), pad, y, `700 ${story ? 190 : 150}px ${heading}`, "#ffffff");
    y += story ? 62 : 52;
    text("page visits", pad, y, `400 ${story ? 44 : 36}px ${mono}`, "rgba(255,255,255,0.85)");
    y += story ? 56 : 46;
    text(
        `${data.uniqueDomains.toLocaleString("en-US")} unique sites`,
        pad,
        y,
        `700 ${story ? 44 : 36}px ${heading}`,
        "#e9d5ff",
    );

    // Top sites
    y += story ? 110 : 80;
    text("TOP SITES", pad, y, `700 ${story ? 30 : 26}px ${mono}`, "rgba(243,232,255,0.85)");
    // The square card has room for three rows above the persona card and footer; the story card shows five.
    const top = data.topDomains.slice(0, story ? 5 : 3);
    const rowH = story ? 88 : 62;
    const rowFont = `700 ${story ? 42 : 34}px ${heading}`;
    const countFont = `400 ${story ? 36 : 28}px ${mono}`;
    top.forEach((d, i) => {
        const ry = y + (story ? 30 : 22) + rowH * (i + 1) - (story ? 20 : 14);
        const countStr = `${d.count.toLocaleString("en-US")}`;
        const countW = measureWith(countFont)(countStr);
        text(`${i + 1}`, pad, ry, `700 ${story ? 36 : 28}px ${mono}`, "#f0abfc");
        const nameX = pad + (story ? 60 : 48);
        const name = fitText(measureWith(rowFont), d.domain, innerW - (nameX - pad) - countW - 24);
        text(name, nameX, ry, rowFont, "#ffffff");
        text(countStr, W - pad, ry, countFont, "rgba(255,255,255,0.85)", "right");
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(pad, ry + (story ? 22 : 16), innerW, 2);
    });
    y += (story ? 30 : 22) + rowH * Math.max(top.length, 1);

    // Persona card
    y += story ? 60 : 36;
    const cardH = story ? 250 : 190;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(pad, y, innerW, cardH, 32);
    ctx.fill();
    ctx.strokeStyle = "rgba(216,180,254,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const persona = stripEmoji(personaFor(hour.hour));
    text(fitText(measureWith(`700 ${story ? 64 : 52}px ${heading}`), persona, innerW - 64), W / 2, y + (story ? 100 : 80), `700 ${story ? 64 : 52}px ${heading}`, "#ffffff", "center");
    text(
        fitText(measureWith(`400 ${story ? 32 : 26}px ${mono}`), `Peak ${formatHour(hour.hour)} · busiest ${dayName}`, innerW - 64),
        W / 2,
        y + (story ? 160 : 128),
        `400 ${story ? 32 : 26}px ${mono}`,
        "rgba(243,232,255,0.95)",
        "center",
    );
    const catLine = `${topCat ? topCat.name : "—"} · ${activeDays.toLocaleString("en-US")} active days`;
    text(
        fitText(measureWith(`400 ${story ? 32 : 26}px ${mono}`), catLine, innerW - 64),
        W / 2,
        y + (story ? 210 : 168),
        `400 ${story ? 32 : 26}px ${mono}`,
        "rgba(243,232,255,0.95)",
        "center",
    );

    // Footer
    text("Made privately in your browser", W / 2, H - (story ? 110 : 56), `400 ${story ? 30 : 24}px ${mono}`, "rgba(243,232,255,0.85)", "center");

    return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the image."))), "image/png");
    });
}

export async function shareOrDownload(blob: Blob, filename: string): Promise<void> {
    const file = new File([blob], filename, { type: blob.type || "image/png" });
    if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] }) && navigator.share) {
        try {
            await navigator.share({ files: [file], title: "My Browser Wrapped" });
            return;
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return;
            // Any other failure: fall through to a plain download.
        }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
