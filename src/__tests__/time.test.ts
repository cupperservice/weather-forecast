import { describe, expect, it } from "vitest";
import { addDays, dayOfYear, formatDate, formatIso, formatJa, fromJst, toFullWidth, toJst } from "../lib/time.js";

describe("time", () => {
  it("UTC から JST に変換する（日付またぎ）", () => {
    const d = new Date("2026-11-30T15:30:00Z"); // JST 12/1 00:30
    expect(toJst(d)).toMatchObject({ year: 2026, month: 12, day: 1, hour: 0, minute: 30 });
    expect(formatDate(d)).toBe("2026-12-01");
  });

  it("各種フォーマット", () => {
    const d = fromJst(2026, 12, 1, 11, 5, 9);
    expect(formatIso(d)).toBe("2026-12-01T11:05:09+09:00");
    expect(formatJa(d)).toBe("2026/12/01 11:05:09");
    expect(formatDate(addDays(d, 31))).toBe("2027-01-01");
  });

  it("dayOfYear", () => {
    expect(dayOfYear(fromJst(2026, 1, 1))).toBe(0);
    expect(dayOfYear(fromJst(2026, 12, 31))).toBe(364);
  });

  it("toFullWidth", () => {
    expect(toFullWidth("12")).toBe("１２");
    expect(toFullWidth("0.5")).toBe("０．５");
  });
});
