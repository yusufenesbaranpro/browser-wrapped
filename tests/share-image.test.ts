import { describe, it, expect } from "vitest";
import { fitText, stripEmoji } from "../lib/share-image";

const measure = (s: string) => s.length * 10;

describe("fitText", () => {
    it("returns text unchanged when it fits", () => {
        expect(fitText(measure, "example.com", 200)).toBe("example.com");
    });
    it("truncates with an ellipsis within the width", () => {
        const out = fitText(measure, "very-long-domain-name.example.com", 100);
        expect(out.endsWith("…")).toBe(true);
        expect(measure(out)).toBeLessThanOrEqual(100);
    });
    it("handles tiny widths", () => {
        expect(fitText(measure, "abc", 0)).toBe("");
        expect(fitText(measure, "abcdef", 10)).toBe("…");
    });
});

describe("stripEmoji", () => {
    it("removes emoji from persona labels", () => {
        expect(stripEmoji("Night Owl 🦉")).toBe("Night Owl");
        expect(stripEmoji("Afternoon Achiever ☀️")).toBe("Afternoon Achiever");
    });
});
