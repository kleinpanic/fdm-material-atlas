import type { ExploredMaterial } from "./explore.ts";
import type { DataExplorerModel, ExplorerCell, ExplorerField } from "./model.ts";

/** One-line reading of a cell. Conditions and non-known states stay part of the text. */
export function cellText(cell: ExplorerCell): string {
  if (cell.kind === "value") {
    return cell.display.join(cell.states.every((state) => state === "known") ? "; " : " · ");
  }
  return cell.members
    .map(({ metricLabel, methodLabel, display }) =>
      cell.key === "thermal-metric"
        ? `${metricLabel} — ${methodLabel}`
        : `${metricLabel}: ${display.join(" · ")}`,
    )
    .join("; ");
}

/** Controlled vocabularies get a list of choices; every other column gets a text filter. */
export function usesChoiceFilter(field: ExplorerField): boolean {
  return field.sort === "vocabulary";
}

function choiceLabels(cell: ExplorerCell): readonly string[] {
  if (cell.kind !== "value") return [];
  // A conditional fact reads [state, value?, condition]; the free-text condition is not a choice.
  return cell.states.includes("conditional") ? cell.display.slice(0, -1) : cell.display.slice(0, 1);
}

/** Distinct choices for a vocabulary column, in vocabulary order with other states last. */
export function columnChoices(model: DataExplorerModel, field: ExplorerField): readonly string[] {
  const order = new Map<string, number>();
  for (const material of model.materials) {
    const cell = material.cells.find(({ key }) => key === field.key);
    if (cell === undefined) continue;
    const rank = typeof cell.sortKey.value === "number" ? cell.sortKey.value : Infinity;
    for (const label of choiceLabels(cell)) {
      order.set(label, Math.min(rank, order.get(label) ?? Infinity));
    }
  }
  return [...order]
    .sort(([left, leftRank], [right, rightRank]) =>
      leftRank === rightRank ? left.localeCompare(right, "en") : leftRank < rightRank ? -1 : 1,
    )
    .map(([label]) => label);
}

function normalize(value: string): string {
  return value.normalize("NFC").toLocaleLowerCase("en-US");
}

export function matchesColumnFilter(
  field: ExplorerField,
  cell: ExplorerCell,
  filter: string,
): boolean {
  return usesChoiceFilter(field)
    ? choiceLabels(cell).includes(filter)
    : normalize(cellText(cell)).includes(normalize(filter));
}

const CSV_UNITS: Partial<Record<ExplorerField["key"], string>> = {
  "service-temperature-low": "°C",
  "service-temperature-high": "°C",
  "nozzle-temperature": "°C",
  "bed-temperature": "°C",
  density: "g/cm³",
  "starting-print-speed": "mm/s",
  "part-cooling-fan": "%",
  "bridge-speed": "mm/s",
  "bridge-fan": "%",
};

function csvCell(value: string | number | undefined): string {
  if (value === undefined) return "";
  if (typeof value === "number") return String(value);
  // Excel evaluates text that starts with these characters as a formula.
  const safe = /^[=+\-@\t\r]/u.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

/**
 * Serialize rows for Excel: UTF-8 BOM, CRLF, quoted text, and real numbers in separate
 * minimum and maximum columns, because "190–230 °C" cannot be sorted or charted.
 */
export function sheetCsv(
  fields: readonly ExplorerField[],
  materials: readonly ExploredMaterial[],
): string {
  const header = fields.flatMap(({ key, label, sort, valueKind }) => {
    if (sort !== "number") return [label];
    const unit = CSV_UNITS[key];
    const suffix = unit === undefined ? "" : ` ${unit}`;
    return valueKind === "service-endpoint"
      ? [label, `${label} (number${suffix})`]
      : [label, `${label} (min${suffix})`, `${label} (max${suffix})`];
  });
  const rows = materials.map((material) =>
    fields.flatMap(({ key, sort, valueKind }) => {
      const cell = material.cells.find((candidate) => candidate.key === key);
      const text = cell === undefined ? "" : cellText(cell);
      if (sort !== "number") return [text];
      const numeric = cell?.kind === "value" ? cell.numeric : undefined;
      return valueKind === "service-endpoint"
        ? [text, numeric?.min]
        : [text, numeric?.min, numeric?.max];
    }),
  );
  return `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}
