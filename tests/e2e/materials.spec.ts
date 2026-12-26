import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import playwrightTest from "@playwright/test";
import type {
  PlaywrightTestArgs,
  PlaywrightTestOptions,
  PlaywrightWorkerArgs,
  PlaywrightWorkerOptions,
  TestType,
} from "playwright/types/test";

const test = playwrightTest as unknown as TestType<
  PlaywrightTestArgs & PlaywrightTestOptions,
  PlaywrightWorkerArgs & PlaywrightWorkerOptions
>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const expect = (playwrightTest as unknown as { expect: (...args: any[]) => any }).expect;
const mode = process.env.ATLAS_TEST_MODE;
if (mode !== "root" && mode !== "repository") throw new Error("ATLAS_TEST_MODE_INVALID");
const basePath = mode === "root" ? "/" : "/atlas-preview/";
const slugs = readdirSync(resolve(`dist-test/${mode}/materials`), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name)
  .sort();

test("retail index combines material, setup and shop filters on mobile and desktop", async ({
  page,
}) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(basePath);
    await page.getByRole("link", { name: "Browse the filament index" }).click();
    const index = page.locator("#index");
    const search = index.getByLabel("Search the filament index");
    await expect(search).toBeInViewport();
    await search.fill("bambu pla");
    await expect(index.getByText("Bambu Lab PLA Basic · US ↗", { exact: true })).toBeVisible();
    await expect(index.getByText(/ECOMAX PLA/u)).toBeHidden();
    await search.fill("PA612-CF");
    const rows = index.locator("li:visible");
    await expect(rows).toHaveCount(1);
    await expect(rows.locator("a[data-region]:visible")).toHaveCount(1);
    await expect(rows.getByText("PA-CF guide")).toHaveAttribute(
      "href",
      `${basePath}materials/pa-cf/`,
    );
    await index.getByLabel("Shop region").selectOption("EU");
    await expect(index.locator("#index-count")).toContainText("No matches");
    await index.getByText("Reset index").click();
    await expect(search).toBeFocused();
    await expect(rows).toHaveCount(103);
    await index.getByLabel("Shop region").selectOption("ZA");
    await expect(rows).toHaveCount(1);
    await expect(rows.getByRole("link")).toHaveAttribute(
      "href",
      "https://x3d.co.za/product/fil-x-sbs-filament-1-75mm-black/",
    );
    await index.getByText("Reset index").click();
    await index.getByLabel("Material type").selectOption("Polymer");
    await index.getByLabel("Printer setup").selectOption("Desktop");
    await search.fill("polyhydroxyalkanoate");
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText("Index only");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test("Bambu grade lookup distinguishes PET and PETG and preserves family links", async ({
  page,
}) => {
  await page.goto(`${basePath}materials/#bambu`);
  const search = page.getByLabel("Find a filament");
  await search.fill("PET-CF");
  const rows = page.locator("#bambu tbody tr:visible");
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("260–300");
  await expect(rows.locator("a")).toHaveCount(1);
  await search.fill("PETG-CF");
  await expect(rows.locator("td a")).toHaveAttribute("href", `${basePath}materials/petg-cf/`);
  await search.fill("unlisted");
  await expect(page.locator("#grade-count")).toContainText("No matches");
  await search.fill("PLA Palette");
  await expect(rows).toContainText("190–230");
  await search.clear();
  await expect(rows).toHaveCount(46);
});

test("the no-script atlas lists every canonical material and links to static references", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${basePath}materials/`);
  await expect(page.locator(".atlas-row")).toHaveCount(23);
  await expect(page.locator("#index li")).toHaveCount(103);
  await expect(page.locator("#index dl")).toHaveCount(103);
  await expect(page.locator("#index a[data-region]")).toHaveCount(139);
  await expect(page.locator(".atlas-fallback")).toContainText(
    "All validated materials remain listed",
  );
  const hrefs = await page
    .locator(".atlas-row__action")
    .evaluateAll((links: Element[]) => links.map((link: Element) => link.getAttribute("href")));
  expect([...hrefs].sort()).toEqual(slugs.map((slug) => `${basePath}materials/${slug}/`).sort());
  await context.close();
});

test("hydrated filters announce results, expose active state, and recover from no results", async ({
  page,
}) => {
  await page.goto(`${basePath}materials/`);
  const search = page.getByLabel("Search material or family");
  await expect(search).toBeEnabled();
  await search.fill("no-material-has-this-name");
  await expect(
    page.getByRole("heading", { name: "No materials match these filters" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("0 matches");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toContainText("23 matches");
  await page.getByLabel("Print difficulty").selectOption({ index: 1 });
  await expect(page.locator(".atlas-active-filters")).toContainText("Print difficulty");
  await expect(page.locator(".atlas-outside")).toBeVisible();
});

test("every generated material route exposes the complete reference contract", async ({ page }) => {
  test.setTimeout(90_000);
  expect(slugs).toHaveLength(23);
  for (const slug of slugs) {
    await page.goto(`${basePath}materials/${slug}/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const id of [
      "overview",
      "thermal",
      "properties",
      "process",
      "uses-tradeoffs",
      "starting-profile",
      "evidence",
      "limitations",
      "relationships",
    ]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(
      page.getByText("not directly interchangeable", { exact: false }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("calibration starting points", { exact: false }).first(),
    ).toBeVisible();
  }
});
