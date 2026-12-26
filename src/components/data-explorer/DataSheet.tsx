/** @jsxImportSource preact */
import type { JSX, RefObject } from "preact";
import { useMemo } from "preact/hooks";

import {
  EXPLORER_QUERY_MAX_LENGTH,
  type ExplorerSortableField,
  type ExplorerSuccess,
} from "../../features/data-explorer/explore.ts";
import type { DataExplorerModel, ExplorerField } from "../../features/data-explorer/model.ts";
import {
  cellText,
  columnChoices,
  sheetCsv,
  usesChoiceFilter,
} from "../../features/data-explorer/sheet.ts";
import {
  Caption,
  Table,
  TableBody,
  TableData,
  TableHead,
  TableHeader,
  TableRow,
} from "./DataTable.tsx";

type Props = Readonly<{
  model: DataExplorerModel;
  result: ExplorerSuccess;
  regionRef: RefObject<HTMLDivElement>;
  onSort: (field: ExplorerSortableField) => void;
  onFilter: (field: ExplorerField["key"], value: string) => void;
}>;

function downloadCsv(csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "fdm-material-atlas.csv";
  link.click();
  // Revoke later: some browsers read the URL after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const isName = (field: ExplorerField) => field.key === "material-name";
const numericAttribute = (field: ExplorerField) =>
  field.sort === "number" ? { "data-numeric": true } : {};

/** Every material and attribute in one grid. Column filters stay mounted at zero results. */
export function DataSheet({ model, result, regionRef, onSort, onFilter }: Props) {
  const { fields, materials, state } = result;
  const choices = useMemo(
    () =>
      new Map(
        model.fields
          .filter(usesChoiceFilter)
          .map((field) => [field.key, columnChoices(model, field)]),
      ),
    [model],
  );
  const groups = model.groups.map((group) => ({
    ...group,
    // The name is the sticky row header, so it is not part of its group's span.
    span: group.fieldKeys.filter((key) => key !== "material-name").length,
  }));

  return (
    <section class="data-sheet" aria-label="Material spreadsheet">
      <div class="data-sheet-toolbar">
        <p>
          Select a heading to sort. Cells show values and conditions; open a material or use the
          table view for its qualifications and evidence. More filters and the other views are
          below.
        </p>
        <button
          type="button"
          disabled={materials.length === 0}
          onClick={() => downloadCsv(sheetCsv(fields, materials))}
        >
          Export {materials.length} {materials.length === 1 ? "row" : "rows"} to CSV
        </button>
      </div>
      <div
        ref={regionRef}
        class="data-sheet-scroll"
        role="region"
        aria-label="All attributes spreadsheet; scroll in both directions"
        tabIndex={0}
      >
        <Table>
          <Caption class="visually-hidden">{result.resultCount} materials · All attributes</Caption>
          <TableHead>
            <TableRow>
              <TableData class="data-sheet-name" />
              {groups.map((group) => (
                <TableHeader
                  key={group.key}
                  class="data-sheet-group"
                  scope="colgroup"
                  colSpan={group.span}
                >
                  <span>{group.label}</span>
                </TableHeader>
              ))}
            </TableRow>
            <TableRow>
              {fields.map((field) => {
                const active = state.sort.field === field.key;
                return (
                  <TableHeader
                    key={field.key}
                    scope="col"
                    title={field.help}
                    {...(isName(field) ? { class: "data-sheet-name" } : {})}
                    {...(active
                      ? { "aria-sort": state.sort.direction === "asc" ? "ascending" : "descending" }
                      : {})}
                  >
                    {field.sort === "none" ? (
                      field.label
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSort(field.key as ExplorerSortableField)}
                      >
                        {field.label}
                        {active && (
                          <span aria-hidden="true">
                            {state.sort.direction === "asc" ? " ▲" : " ▼"}
                          </span>
                        )}
                      </button>
                    )}
                  </TableHeader>
                );
              })}
            </TableRow>
            <TableRow>
              {fields.map((field) => {
                const value = state.columnFilters[field.key] ?? "";
                const options = choices.get(field.key);
                return (
                  <TableData
                    key={field.key}
                    {...(isName(field) ? { class: "data-sheet-name" } : {})}
                  >
                    {options === undefined ? (
                      <input
                        type="search"
                        aria-label={`Filter ${field.label}`}
                        placeholder="Contains…"
                        maxLength={EXPLORER_QUERY_MAX_LENGTH}
                        value={value}
                        onInput={(event: JSX.TargetedEvent<HTMLInputElement>) =>
                          onFilter(
                            field.key,
                            event.currentTarget.value.slice(0, EXPLORER_QUERY_MAX_LENGTH),
                          )
                        }
                      />
                    ) : (
                      <select
                        aria-label={`Filter ${field.label}`}
                        value={value}
                        onChange={(event: JSX.TargetedEvent<HTMLSelectElement>) =>
                          onFilter(field.key, event.currentTarget.value)
                        }
                      >
                        <option value="">All</option>
                        {options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    )}
                  </TableData>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {materials.length === 0 && (
              <TableRow>
                <TableData class="data-sheet-empty" colSpan={fields.length}>
                  <span>No materials match. Change a column filter or clear all filters.</span>
                </TableData>
              </TableRow>
            )}
            {materials.map((material) => (
              <TableRow key={material.id}>
                {fields.map((field, index) =>
                  isName(field) ? (
                    <TableHeader key={field.key} class="data-sheet-name" scope="row">
                      <a href={material.href}>{material.name}</a>
                    </TableHeader>
                  ) : (
                    <TableData key={field.key} {...numericAttribute(field)}>
                      {cellText(material.cells[index]!)}
                    </TableData>
                  ),
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
