import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  getRandomDelay,
  simulateHumanBehavior,
  isValidInstagramUrl,
  extractShortcodeFromUrl,
  formatDate,
  getElapsedTime,
} from "./helpers";

describe("getRandomDelay", () => {
  it("returns a value within [min, max) range", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(getRandomDelay(1000, 3000)).toBe(2000);
    vi.restoreAllMocks();
  });

  it("returns min when random is 0", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(getRandomDelay(500, 2000)).toBe(500);
    vi.restoreAllMocks();
  });

  it("approaches max when random is close to 1", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.999);
    const result = getRandomDelay(0, 1000);
    expect(result).toBeGreaterThan(990);
    expect(result).toBeLessThan(1000);
    vi.restoreAllMocks();
  });

  it("handles equal min and max", () => {
    const result = getRandomDelay(100, 100);
    expect(result).toBe(100);
  });
});

describe("simulateHumanBehavior", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns baseDelay when random is 0 (no variation)", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(simulateHumanBehavior(1000)).toBe(1000);
  });

  it("adds up to 30% variation", () => {
    vi.spyOn(Math, "random").mockReturnValue(1);
    expect(simulateHumanBehavior(1000)).toBe(1300);
  });

  it("adds 15% variation at midpoint", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(simulateHumanBehavior(1000)).toBe(1150);
  });

  it("handles zero base delay", () => {
    expect(simulateHumanBehavior(0)).toBe(0);
  });
});

describe("isValidInstagramUrl", () => {
  it("accepts valid http post URL", () => {
    expect(isValidInstagramUrl("http://instagram.com/p/ABC123/")).toBe(true);
  });

  it("accepts valid https post URL", () => {
    expect(isValidInstagramUrl("https://instagram.com/p/ABC123/")).toBe(true);
  });

  it("accepts URL with www prefix", () => {
    expect(isValidInstagramUrl("https://www.instagram.com/p/ABC123/")).toBe(true);
  });

  it("accepts URL without trailing slash", () => {
    expect(isValidInstagramUrl("https://instagram.com/p/ABC123")).toBe(true);
  });

  it("accepts shortcodes with hyphens and underscores", () => {
    expect(isValidInstagramUrl("https://instagram.com/p/A_B-C123/")).toBe(true);
  });

  it("accepts reel URLs", () => {
    expect(isValidInstagramUrl("https://instagram.com/reel/ABC123/")).toBe(true);
  });

  it("rejects profile URLs", () => {
    expect(isValidInstagramUrl("https://instagram.com/someuser/")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(isValidInstagramUrl("")).toBe(false);
  });

  it("accepts URL with query parameters", () => {
    expect(isValidInstagramUrl("https://instagram.com/p/ABC123/?utm=x")).toBe(true);
  });

  it("rejects non-Instagram URLs", () => {
    expect(isValidInstagramUrl("https://facebook.com/p/ABC123/")).toBe(false);
  });
});

describe("extractShortcodeFromUrl", () => {
  it("extracts shortcode from standard URL", () => {
    expect(extractShortcodeFromUrl("https://instagram.com/p/ABC123/")).toBe("ABC123");
  });

  it("extracts shortcode without trailing slash", () => {
    expect(extractShortcodeFromUrl("https://instagram.com/p/XYZ")).toBe("XYZ");
  });

  it("extracts shortcode with query params in URL", () => {
    expect(extractShortcodeFromUrl("https://instagram.com/p/ABC123?utm=x")).toBe("ABC123");
  });

  it("extracts shortcode from reel URL", () => {
    expect(extractShortcodeFromUrl("https://instagram.com/reel/DEF456/")).toBe("DEF456");
  });

  it("returns null when no /p/ or /reel/ segment", () => {
    expect(extractShortcodeFromUrl("https://instagram.com/someuser/")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(extractShortcodeFromUrl("")).toBeNull();
  });
});

describe("formatDate", () => {
  it("formats a timestamp in pt-BR locale", () => {
    // 2024-01-15 14:30 UTC
    const ts = new Date("2024-01-15T14:30:00Z").getTime();
    const result = formatDate(ts);
    // Should contain date components (exact output depends on TZ)
    expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it("returns a string for epoch zero", () => {
    const result = formatDate(0);
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("getElapsedTime", () => {
  it("returns seconds only for short durations", () => {
    const start = 0;
    const end = 45_000; // 45 seconds
    expect(getElapsedTime(start, end)).toBe("45s");
  });

  it("returns minutes and seconds", () => {
    const start = 0;
    const end = 125_000; // 2m 5s
    expect(getElapsedTime(start, end)).toBe("2m 5s");
  });

  it("returns hours and remaining minutes", () => {
    const start = 0;
    const end = 3_720_000; // 1h 2m
    expect(getElapsedTime(start, end)).toBe("1h 2m");
  });

  it("returns 0s for zero elapsed time", () => {
    expect(getElapsedTime(1000, 1000)).toBe("0s");
  });

  it("handles exact minute boundary", () => {
    expect(getElapsedTime(0, 60_000)).toBe("1m 0s");
  });

  it("handles exact hour boundary", () => {
    expect(getElapsedTime(0, 3_600_000)).toBe("1h 0m");
  });
});
