import { describe, expect, it } from "vitest";

import {
  changeExplorerView,
  defaultExplorerState,
  exploreData,
  type ExplorerState,
} from "../../src/features/data-explorer/explore.ts";
import { buildDataExplorerModel } from "../../src/features/data-explorer/model.ts";
import { safeExplore } from "../../src/features/data-explorer/safe-explore.ts";
import { cellText, columnChoices, sheetCsv } from "../../src/features/data-explorer/sheet.ts";
import { loadPublicAtlas } from "../../src/lib/public-atlas.ts";

const model = buildDataExplorerModel(loadPublicAtlas(), "/");
const sheet = (patch: Partial<ExplorerState> = {}): ExplorerState => ({
  ...defaultExplorerState(model),
  view: "sheet",
  ...patch,
});
const field = (key: string) => model.fields.find((candidate) => candidate.key === key)!;

/** Minimal RFC 4180 reader, so assertions see what a spreadsheet would. */
function parseCsv(csv: string): string[][] {
  return csv
    .slice(1)
    .trimEnd()
    .split("\r\n")
    .map((line) =>
      [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,"]*))/gu)].map(
        (match) => match[1]?.replaceAll('""', '"') ?? match[2] ?? "",
      ),
    );
}

describe("data explorer spreadsheet", () => {
  it("orders the name column alphabetically in both directions", () => {
    const names = model.materials.map(({ name }) => name).sort((a, b) => a.localeCompare(b, "en"));
    for (const direction of ["asc", "desc"] as const) {
      const result = exploreData(model, sheet({ sort: { field: "material-name", direction } }));
      expect(result.materials.map(({ name }) => name)).toEqual(
        direction === "asc" ? names : [...names].reverse(),
      );
    }
  });

  it("shows every material with every attribute", () => {
    const result = exploreData(model, sheet());
    expect(result.materials).toHaveLength(model.materials.length);
    expect(result.fields).toEqual(model.fields);
    for (const { cells } of result.materials) {
      expect(cells.map(({ key }) => key)).toEqual(model.fields.map(({ key }) => key));
      expect(cells.every((cell) => cellText(cell) !== "")).toBe(true);
    }
  });

  it("sorts by an attribute outside the selected group", () => {
    const result = exploreData(model, sheet({ sort: { field: "density", direction: "desc" } }));
    const densities = result.materials.flatMap(({ cells }) => {
      const cell = cells.find(({ key }) => key === "density")!;
      return cell.sortKey.state === "known" ? [Number(cell.sortKey.value)] : [];
    });
    expect(densities.length).toBeGreaterThan(1);
    expect(densities).toEqual([...densities].sort((a, b) => b - a));
  });

  it("combines choice and text column filters, and ignores them in other views", () => {
    const columnFilters = { "print-difficulty": "Easy", "material-name": " pla" };
    const result = exploreData(model, sheet({ columnFilters }));
    expect(result.resultCount).toBeGreaterThan(0);
    expect(result.resultCount).toBeLessThan(model.materials.length);
    for (const { name, cells } of result.materials) {
      expect(name.toLowerCase()).toContain("pla");
      expect(cellText(cells.find(({ key }) => key === "print-difficulty")!)).toContain("Easy");
    }
    expect(exploreData(model, sheet({ columnFilters, view: "table" })).resultCount).toBe(
      model.materials.length,
    );
  });

  it("offers only choices that match at least one material", () => {
    for (const candidate of model.fields.filter(({ sort }) => sort === "vocabulary")) {
      const choices = columnChoices(model, candidate);
      expect(choices.length).toBeGreaterThan(0);
      for (const choice of choices) {
        const columnFilters = { [candidate.key]: choice };
        expect(exploreData(model, sheet({ columnFilters })).resultCount).toBeGreaterThan(0);
      }
    }
    expect(columnChoices(model, field("print-difficulty"))[0]).toBe("Easy");
  });

  it("rejects unknown columns and malformed filters", () => {
    for (const columnFilters of [{ nope: "x" }, { density: 1 }, { density: "x".repeat(501) }, []]) {
      expect(safeExplore(model, { ...sheet(), columnFilters }).kind).toBe("failure");
    }
  });

  it("leaves the sheet in a state the group views accept", () => {
    const from = sheet({
      group: "print-process",
      thermalMetric: model.thermalMetrics[0]!.id,
      sort: { field: "density", direction: "desc" },
    });
    const table = changeExplorerView(model, from, "table");
    expect(table.sort).toEqual({ field: "print-difficulty", direction: "asc" });
    expect(exploreData(model, table).resultCount).toBe(model.materials.length);
    const kept = sheet({ sort: { field: "material-name", direction: "desc" } });
    expect(changeExplorerView(model, kept, "records").sort).toEqual(kept.sort);
  });

  it("exports the shown rows in order with numeric bounds as numbers", () => {
    const result = exploreData(
      model,
      sheet({ sort: { field: "nozzle-temperature", direction: "desc" } }),
    );
    const csv = sheetCsv(result.fields, result.materials);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const [header, ...rows] = parseCsv(csv);
    expect(rows.map(([name]) => name)).toEqual(result.materials.map(({ name }) => name));
    expect(rows.every((row) => row.length === header!.length)).toBe(true);
    const pla = rows.find(([name]) => name === "PLA")!;
    const value = (label: string) => pla[header!.indexOf(label)];
    expect(value("Nozzle temperature")).toBe("190–230 °C");
    expect(value("Nozzle temperature (min °C)")).toBe("190");
    expect(value("Nozzle temperature (max °C)")).toBe("230");
    expect(value("Service temperature — high (number °C)")).toBe("50");
    expect(value("Density (min g/cm³)")).toBe("1.17");
    expect(csv).toContain(",190,230,");
  });

  it("quotes text and neutralizes spreadsheet formulas", () => {
    const source = exploreData(model, sheet()).materials[0]!;
    const cell = source.cells[0]!;
    if (cell.kind !== "value") throw new Error("VALUE_CELL_EXPECTED");
    const exported = (text: string) =>
      sheetCsv([field("material-name")], [{ ...source, cells: [{ ...cell, display: [text] }] }]);
    expect(exported('=HYPERLINK("x"),1')).toContain(`"'=HYPERLINK(""x""),1"`);
    expect(exported("@cmd")).toContain(`"'@cmd"`);
  });
});
