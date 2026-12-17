import { describe, expect, it } from "vitest";
import type { AnalyzedData } from "../lib/types";
import {
    averagePerActiveDay,
    daysOfYear,
    dominantYear,
    formatHour,
    formatHourShort,
    localDateKey,
    parseDateKey,
    personaFor,
} from "../lib/stats";

describe("localDateKey / parseDateKey", () => {
    it("formats local dates with zero padding", () => {
        expect(localDateKey(new Date(2025, 0, 5, 23, 59))).toBe("2025-01-05");
        expect(localDateKey(new Date(2025, 11, 31, 0, 0))).toBe("2025-12-31");
    });
    it("round-trips", () => {
        for (const d of [new Date(2024, 1, 29), new Date(2025, 0, 1), new Date(2023, 11, 31)]) {
            const key = localDateKey(d);
            const back = parseDateKey(key);
            expect(localDateKey(back)).toBe(key);
            expect(back.getFullYear()).toBe(d.getFullYear());
            expect(back.getMonth()).toBe(d.getMonth());
            expect(back.getDate()).toBe(d.getDate());
            expect(back.getHours()).toBe(0);
        }
    });
});

describe("dominantYear", () => {
    it("returns the year with the most visits", () => {
        expect(
            dominantYear([
                { date: "2023-05-01", count: 3 },
                { date: "2024-01-01", count: 2 },
                { date: "2024-02-01", count: 2 },
            ])
        ).toBe(2024);
    });
    it("falls back to the current year when empty", () => {
        expect(dominantYear([])).toBe(new Date().getFullYear());
    });
});

describe("daysOfYear", () => {
    it("has 366 days in 2024 and 365 in 2025", () => {
        expect(daysOfYear(2024, [])).toHaveLength(366);
        expect(daysOfYear(2025, [])).toHaveLength(365);
    });
    it("starts and ends on the year edges with counts merged", () => {
        const days = daysOfYear(2024, [{ date: "2024-02-29", count: 7 }]);
        expect(days[0].key).toBe("2024-01-01");
        expect(days[days.length - 1].key).toBe("2024-12-31");
        expect(days.find((d) => d.key === "2024-02-29")?.count).toBe(7);
        expect(days.reduce((s, d) => s + d.count, 0)).toBe(7);
        expect(new Set(days.map((d) => d.key)).size).toBe(366);
    });
});

describe("formatHour", () => {
    it("formats 12-hour clock", () => {
        expect(formatHour(0)).toBe("12:00 AM");
        expect(formatHour(12)).toBe("12:00 PM");
        expect(formatHour(19)).toBe("7:00 PM");
        expect(formatHour(9)).toBe("9:00 AM");
        expect(formatHourShort(0)).toBe("12AM");
        expect(formatHourShort(19)).toBe("7PM");
    });
});

describe("personaFor boundaries", () => {
    it("maps hours to personas", () => {
        expect(personaFor(4)).toContain("Night Owl");
        expect(personaFor(5)).toContain("Morning Bird");
        expect(personaFor(11)).toContain("Morning Bird");
        expect(personaFor(12)).toContain("Afternoon Achiever");
        expect(personaFor(16)).toContain("Afternoon Achiever");
        expect(personaFor(17)).toContain("Evening Explorer");
        expect(personaFor(21)).toContain("Evening Explorer");
        expect(personaFor(22)).toContain("Night Owl");
        expect(personaFor(0)).toContain("Night Owl");
    });
});

describe("averagePerActiveDay", () => {
    const base = (visitsByDate: AnalyzedData["visitsByDate"], totalVisits: number) => ({ visitsByDate, totalVisits }) as AnalyzedData;
    it("rounds visits per active day", () => {
        expect(averagePerActiveDay(base([{ date: "2025-01-01", count: 3 }, { date: "2025-01-02", count: 4 }], 7))).toEqual({
            activeDays: 2,
            perDay: 4,
        });
    });
    it("returns zero when there are no active days", () => {
        expect(averagePerActiveDay(base([], 0))).toEqual({ activeDays: 0, perDay: 0 });
    });
});
