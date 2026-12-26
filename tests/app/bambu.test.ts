import { expect, it } from "vitest";
import { grades } from "../../src/features/atlas/bambu.ts";
import { loadPublicAtlas } from "../../src/lib/public-atlas.ts";

it("covers the five US shop pages and keeps reference-only grades distinct", () => {
  const shop = grades.filter((grade) => grade.shop);
  expect(new Set(shop.map(({ name }) => name)).size).toBe(43);
  // Product handles in collection order, excluding the packs/accessories in MAINTAINING.md.
  const pages = [
    "pla-basic-filament petg-basic petg-matte pla-pure pla-palette pla-matte pla-silk-upgrade abs-filament petg-translucent",
    "pla-silk-multi-color tpu-for-ams pla-glow pla-tough-upgrade pla-translucent pla-wood pla-metal",
    "asa-filament abs-gf pla-cf tpu-75a-2-85mm pla-marble paht-cf petg-cf pla-sparkle tpu-85a-tpu-90a tpu-95a-hf support-for-pla-petg",
    "pet-cf pla-galaxy pla-basic-gradient support-for-abs pva support-for-pla-new pa6-cf pc-filament pa6-gf",
    "pla-aero asa-aero ppa-cf pc-fr pps-cf asa-cf",
  ];
  expect(new Set(shop.map(({ shop }) => shop))).toEqual(new Set(pages.join(" ").split(" ")));
  expect(grades.filter(({ shop }) => !shop).map(({ name }) => name)).toEqual([
    "PLA Lite",
    "PETG HF",
    "Support for PA/PET",
  ]);
  const atlas = loadPublicAtlas();
  for (const grade of grades) {
    if (grade.family) expect(atlas.materials.some(({ slug }) => slug === grade.family)).toBe(true);
    if (grade.shop) expect(grade.shop).toMatch(/^[a-z0-9-]+$/u);
    expect(grade.nozzle[0]).toBeLessThan(grade.nozzle[1]);
  }
  expect(grades.find(({ name }) => name === "PET-CF")?.family).toBeNull();
  expect(grades.find(({ name }) => name === "TPU 75A")?.note).toContain("2.85");
});

it("keeps color-only grades identical to PLA Basic and leaves only unpublished HDT empty", () => {
  const measurements = (name: string) => {
    const { nozzle, bed, dry, drying, hdt, tip } = grades.find((grade) => grade.name === name)!;
    return { nozzle, bed, dry, drying, hdt, tip };
  };
  for (const name of ["PLA Basic Gradient", "PLA Palette"]) {
    expect(measurements(name)).toEqual(measurements("PLA Basic"));
  }
  expect(grades.filter(({ hdt }) => hdt === null).map(({ name }) => name)).toEqual([
    "TPU 75A",
    "TPU 85A",
    "TPU 90A",
    "TPU 95A HF",
    "TPU for AMS",
    "Support for PLA",
    "Support for PLA/PETG",
    "Support for ABS",
    "PVA",
    "Support for PA/PET",
  ]);
  expect(measurements("PET-CF").bed).toBe("70–100");
  expect(measurements("Support for PLA/PETG").drying).toBe("75 °C · 8 h");
});
