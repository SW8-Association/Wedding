import { describe, expect, it } from "vitest";
import {
  cambodiaDateTime, countdownParts, formatEnglishDate, formatKhmerLunarDate, formatKhmerSolarDate, localizeDigits, toKhmerDigits,
} from "../lunar-date";

describe("toKhmerDigits", () => {
  it("converts every Arabic digit and leaves other characters alone", () => {
    expect(toKhmerDigits("0123456789")).toBe("០១២៣៤៥៦៧៨៩");
    expect(toKhmerDigits(2026)).toBe("២០២៦");
    expect(toKhmerDigits("17:30")).toBe("១៧:៣០");
  });
  it("localizeDigits respects locale and the numerals toggle", () => {
    expect(localizeDigits(25, "km")).toBe("២៥");
    expect(localizeDigits(25, "km", false)).toBe("25");
    expect(localizeDigits(25, "en")).toBe("25");
  });
});

describe("formatKhmerLunarDate", () => {
  it("converts a dry-season wedding date (before Khmer New Year)", () => {
    expect(formatKhmerLunarDate("2026-02-22")).toBe("ថ្ងៃអាទិត្យ ៦កើត ខែផល្គុន ឆ្នាំម្សាញ់ សប្តស័ក ព.ស. ២៥៦៩");
  });
  it("converts Khmer New Year day 2024 (sak changes only on Leang Sak)", () => {
    expect(formatKhmerLunarDate("2024-04-14")).toBe("ថ្ងៃអាទិត្យ ៦កើត ខែចេត្រ ឆ្នាំរោង បញ្ចស័ក ព.ស. ២៥៦៧");
  });
  it("rejects malformed input", () => {
    expect(() => formatKhmerLunarDate("22/02/2026")).toThrow();
  });
});

describe("solar dates", () => {
  it("formats Khmer and English solar dates", () => {
    expect(formatKhmerSolarDate("2026-02-22")).toBe("ថ្ងៃអាទិត្យ ទី២២ ខែកុម្ភៈ ឆ្នាំ២០២៦");
    expect(formatEnglishDate("2026-02-22")).toBe("Sunday, 22 February 2026");
  });
});

describe("countdown", () => {
  it("anchors wedding time to Cambodia (UTC+7)", () => {
    expect(cambodiaDateTime("2026-02-22", "17:00").toISOString()).toBe("2026-02-22T10:00:00.000Z");
  });
  it("splits remaining time and never goes negative", () => {
    const target = new Date("2026-02-22T10:00:00Z");
    expect(countdownParts(target, new Date("2026-02-20T08:58:57Z"))).toEqual({ days: 2, hours: 1, minutes: 1, seconds: 3 });
    expect(countdownParts(target, new Date("2027-01-01T00:00:00Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
