import type { AnalyzedData } from "./types";

export const DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const DAY_FULL: Record<string, string> = {
    Sun: "Sunday",
    Mon: "Monday",
    Tue: "Tuesday",
    Wed: "Wednesday",
    Thu: "Thursday",
    Fri: "Friday",
    Sat: "Saturday",
};

/** Local calendar date as yyyy-MM-dd (never UTC, so dates don't shift by timezone). */
export function localDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

/** Parse a yyyy-MM-dd key as a local date (new Date("yyyy-MM-dd") would be UTC midnight). */
export function parseDateKey(key: string): Date {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
}

export function formatDateKey(key: string): string {
    return parseDateKey(key).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

/** The calendar year that holds the most visits. */
export function dominantYear(visitsByDate: AnalyzedData["visitsByDate"]): number {
    const totals = new Map<number, number>();
    for (const v of visitsByDate) {
        const y = Number(v.date.slice(0, 4));
        totals.set(y, (totals.get(y) ?? 0) + v.count);
    }
    let best = new Date().getFullYear();
    let bestCount = -1;
    for (const [y, c] of totals) {
        if (c > bestCount) {
            best = y;
            bestCount = c;
        }
    }
    return best;
}

/** Every day of a year, keyed locally, with its visit count. */
export function daysOfYear(year: number, visitsByDate: AnalyzedData["visitsByDate"]) {
    const counts = new Map(visitsByDate.map((v) => [v.date, v.count]));
    const days: { key: string; date: Date; count: number }[] = [];
    for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
        const key = localDateKey(d);
        days.push({ key, date: new Date(d), count: counts.get(key) ?? 0 });
    }
    return days;
}

export function peakHour(data: AnalyzedData) {
    return data.visitsByHour.reduce((p, c) => (c.count > p.count ? c : p), { hour: 0, count: 0 });
}

export function peakDay(data: AnalyzedData) {
    return data.visitsByDayOfWeek.reduce((p, c) => (c.count > p.count ? c : p), { day: "Mon", count: 0 });
}

export function personaFor(hour: number): string {
    if (hour >= 5 && hour < 12) return "Morning Bird 🐦";
    if (hour >= 12 && hour < 17) return "Afternoon Achiever ☀️";
    if (hour >= 17 && hour < 22) return "Evening Explorer 🌙";
    return "Night Owl 🦉";
}

/** 19 -> "7:00 PM" */
export function formatHour(h: number): string {
    const suffix = h >= 12 ? "PM" : "AM";
    const display = h % 12 === 0 ? 12 : h % 12;
    return `${display}:00 ${suffix}`;
}

/** 19 -> "7PM" (for chart axes) */
export function formatHourShort(h: number): string {
    const suffix = h >= 12 ? "PM" : "AM";
    const display = h % 12 === 0 ? 12 : h % 12;
    return `${display}${suffix}`;
}

/** Visits per active day, rounded. */
export function averagePerActiveDay(data: AnalyzedData): { activeDays: number; perDay: number } {
    const activeDays = data.visitsByDate.filter((d) => d.count > 0).length;
    return { activeDays, perDay: activeDays > 0 ? Math.round(data.totalVisits / activeDays) : 0 };
}
