import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatBytes,
  formatClock,
  formatDateTime,
  formatRelative,
  percent,
} from "./format";

describe("format helpers", () => {
  it("formats bytes into readable units", () => {
    expect(formatBytes(0)).toBe("");
    expect(formatBytes(null)).toBe("");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("clamps similarity percentages", () => {
    expect(percent(0)).toBe("0%");
    expect(percent(0.426)).toBe("43%");
    expect(percent(1.4)).toBe("100%");
    expect(percent(-0.2)).toBe("0%");
  });

  it("returns empty strings for invalid timestamps", () => {
    expect(formatClock("not-a-date")).toBe("");
    expect(formatRelative("not-a-date")).toBe("");
    expect(formatDateTime("not-a-date")).toBe("not-a-date");
  });

  describe("relative time", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-01-15T12:00:00.000Z"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("describes recent timestamps", () => {
      expect(formatRelative("2026-01-15T11:59:50.000Z")).toBe("just now");
      expect(formatRelative("2026-01-15T11:40:00.000Z")).toBe("20m ago");
      expect(formatRelative("2026-01-15T08:00:00.000Z")).toBe("4h ago");
      expect(formatRelative("2026-01-13T12:00:00.000Z")).toBe("2d ago");
    });
  });
});
