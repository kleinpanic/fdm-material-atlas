import { expect, it } from "vitest";
import { grades, store } from "../../src/features/atlas/bambu.ts";
import { filaments } from "../../src/features/atlas/filaments.ts";
import { loadPublicAtlas } from "../../src/lib/public-atlas.ts";

it("indexes every guided family and every Bambu shop grade with retail evidence", () => {
  expect(new Set(filaments.map((row) => row.name)).size).toBe(filaments.length);
  expect(new Set(filaments.flatMap((row) => (row.slug ? [row.slug] : [])))).toEqual(
    new Set(loadPublicAtlas().materials.map((row) => row.slug)),
  );
  const shops = filaments.flatMap((row) => row.shops);
  for (const row of filaments) {
    expect(row.shops.length).toBeGreaterThan(0);
    for (const shop of row.shops) {
      const url = new URL(shop.href);
      expect(url.protocol).toBe("https:");
      expect(url.pathname.length).toBeGreaterThan(1);
    }
  }
  expect(
    shops
      .filter((shop) => shop.href.startsWith(store))
      .map((shop) => shop.product)
      .sort(),
  ).toEqual(
    grades
      .filter((grade) => grade.shop)
      .map((grade) => `Bambu Lab ${grade.name}`)
      .sort(),
  );
});

it("keeps distinct chemistries and specialist equipment visible", () => {
  const index = new Map(filaments.map((row) => [row.name, row]));
  for (const name of [
    "PHA",
    "PCL",
    "PVB",
    "PET",
    "PEBA",
    "SEBS",
    "SBS",
    "SAN",
    "OBC",
    "COC",
    "TPV",
    "PK-based",
    "PPSU",
    "HDPE",
    "PA11",
    "PA6/66",
    "BVOH",
    "POM",
  ]) {
    expect(index.has(name)).toBe(true);
  }
  expect(index.get("PET")?.slug).toBeNull();
  expect(index.get("PCTG")?.slug).toBe("pctg");
  expect(index.get("PEEK")?.setup).toBe("Specialist");
  expect(index.get("PPSU")?.setup).toBe("Specialist");
  expect(index.get("PET-GF")?.kind).toBe("Composite");
  expect(index.get("PET-GF")?.slug).toBeNull();
});

it("gives every entry sourced settings and reports drying gaps explicitly", () => {
  for (const { settings } of filaments) {
    expect(settings.product).not.toBe("");
    expect(settings.nozzle).toMatch(/\d/u);
    expect(settings.bed).not.toBe("");
    for (const [, low, high] of `${settings.nozzle} ${settings.bed}`.matchAll(/(\d+)–(\d+)/gu)) {
      expect(Number(low)).toBeLessThan(Number(high));
    }
  }
  const settings = new Map(filaments.map((row) => [row.name, row.settings]));
  expect(settings.get("PLA")).toMatchObject({ nozzle: "190–230", bed: "55–65", hdt: 57 });
  expect(settings.get("PEEK")).toMatchObject({ product: "ThermaX PEEK", nozzle: "400–480" });
  expect(filaments.filter((row) => row.settings.drying === null).map((row) => row.name)).toEqual([
    "COC",
    "EVA",
    "Flexible PLA",
    "MABS",
    "PCL",
    "PK-based",
    "SBS",
    "TPC / TPEE",
  ]);
});
