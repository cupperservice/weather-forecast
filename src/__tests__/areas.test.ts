import { describe, expect, it } from "vitest";
import { AREAS, findArea } from "../data/areas.js";

describe("areas", () => {
  it("primary_area.xml と同じ 142 地点を収録している", () => {
    expect(AREAS).toHaveLength(142);
  });

  it("ID は 6 桁で重複しない", () => {
    for (const a of AREAS) expect(a.id).toMatch(/^\d{6}$/);
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
  });

  it("ID で地点を引ける", () => {
    expect(findArea("400040")).toMatchObject({
      city: "久留米",
      district: "筑後地方",
      prefecture: "福岡県",
      area: "九州",
      publishingOffice: "福岡管区気象台",
      officeCode: "400000",
    });
    expect(findArea("130010")?.city).toBe("東京");
    expect(findArea("999999")).toBeUndefined();
  });

  it("海なし県は inland", () => {
    for (const id of ["090010", "100010", "110010", "190010", "200010", "210010", "250010", "290010"]) {
      expect(findArea(id)?.inland).toBe(true);
    }
    expect(findArea("400040")?.inland).toBe(false);
  });
});
