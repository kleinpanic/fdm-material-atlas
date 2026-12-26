# Maintaining the FDM Material Atlas

This guide covers safe changes to the committed public application and its canonical data. Read the [project overview](../README.md) first.

## Maintenance boundary

Maintenance uses the committed public data in `src/data/public/atlas.v1.json` and requires no external system access. Treat that file as reviewed product source code. Do not add acquisition locations, account details, access material, or local operating records to repository files, commits, workflow output, browser assets, or generated artifacts.

Make changes on a branch. Submit every material-data change through a pull request. A reviewer must be able to understand the public fact change and its evidence from the repository diff alone.

## Bambu Lab grade audit · 2026-12-25

The selector ranks 23 generic families. The separate [grade index](../src/features/atlas/bambu.ts)
records manufacturer data for the atlas. A family link is a reading aid only. Never transfer
ratings, hardware requirements or thermal limits between a grade and a family.

Recheck the [US filament collection](https://us.store.bambulab.com/collections/bambu-lab-3d-printer-filament)
with `?page=1` through the final page. Deduplicate repeated cards by product handle. This audit
found 12, 12, 12, 12 and 9 listings; page 6 repeated page 1. Include unavailable grades.
Cross-check [EU PLA](https://eu.store.bambulab.com/collections/pla),
[PETG](https://eu.store.bambulab.com/collections/petg), [ABS/ASA](https://eu.store.bambulab.com/collections/asa-abs),
[PC/TPU](https://eu.store.bambulab.com/collections/pc-tpu), [PA/PET](https://eu.store.bambulab.com/collections/pa-pet),
[PPS](https://eu.store.bambulab.com/collections/pps) and [support](https://eu.store.bambulab.com/collections/support).

| US page | Grade listings | Excluded or consolidated listings                                                                                                |
| ------- | -------------: | -------------------------------------------------------------------------------------------------------------------------------- |
| 1       |              9 | Basic and Matte 10 packs, New Year's Glamour Box                                                                                 |
| 2       |              7 | Sparkling Holiday Set, Classic Christmas Kit, two mystery boxes, Winter Wonderland Collection                                    |
| 3       |             11 | Reusable spool                                                                                                                   |
| 4       |              9 | [Palette CMYKW](https://us.store.bambulab.com/en/products/pla-palette-cmykw) grouped with Palette, starter pack, color trial set |
| 5       |              6 | Lithophane bundle, swatches, backlight board                                                                                     |

The 42 listings yield 43 grades because TPU 85A and 90A share a page. Check names and values
against the [Filament Guide](https://bambulab.com/en/filament/guide) by column, including the
PLA Silk link to Multi-Color. Record nozzle temperature in °C, dry-before-use requirement,
supported nozzle options and HDT at 0.45 MPa in °C. Steel includes stainless and hardened;
retain hardened-only restrictions. Record bed range for textured PEI and drying for a convection
oven. A color change is not a new material: Gradient and Palette share the PLA Basic values.
Leave HDT null only where Bambu publishes none (TPU, PVA and support grades).
PLA Lite appears in the guide. [PETG HF](https://wiki.bambulab.com/en/filament/petg) and
[Support for PA/PET](https://wiki.bambulab.com/en/filament/support) appear in the wiki. Their settings come from the
[PETG HF](https://store.bblcdn.com/s6/default/20423d7f839c4a66b9712508549c68b4/Bambu_PETG_HF_TDS.pdf) and
[Support for PA/PET](https://store.bblcdn.eu/s8/default/a515fafc99ab483092a3aaeed8e95841/Bambu_Support_for_PA_and_PET_Technical_Data_Sheet.pdf) data sheets.
Keep these three separate from shop counts. Update the date, audit and `tests/app/bambu.test.ts`
together when the inventory changes.

## Schema evolution

The `schemaVersion` field identifies the accepted Atlas envelope. Version 1 is defined by `src/data/schema/atlas.ts` and its referenced schema modules.

- Keep a compatible field change within the current version only when old valid records retain the same meaning.
- Use a schema migration when a field is renamed, removed, split, or given new semantics.
- Change the version deliberately. Update schemas, canonical data, types, validation tests, consumers, and documentation in the same pull request.
- Reject unknown fields. Do not retain legacy aliases that create two meanings for one fact.

Stable public IDs and material slugs are durable references. Do not change an ID to improve wording or sort order. Use `displayOrder` or labels for presentation changes. When an identity must change, treat it as a migration and update every reference and route test.

## Record and reference integrity

The canonical envelope contains materials, sources, methods, selector criteria, process gates, decision lanes, visualization references, and vocabularies. Preserve reference integrity across them:

- Every referenced ID must resolve to exactly one compatible record.
- Every material ID, slug, claim ID, source ID, method ID, gate ID, lane ID, and vocabulary ID must remain unique.
- A visualization or lane candidate must derive from canonical facts; do not add a handwritten candidate list in a page component.
- Remove a record only after all inbound references are removed or migrated.
- Keep public evidence links on HTTPS. Open each changed link, confirm that it supports the described claim, and reject links with embedded account information.

Run `npm run validate:data` after each logical data edit. The validator reports stable issue codes and JSON pointers. Fix the canonical record; do not weaken an invariant to accept an accidental shape.

## Evidence scopes

Every claim basis uses an evidence scope that states what the evidence can support:

- `direct-product` — a value for the named product or grade
- `representative-product` — an example that must not be presented as universal family behavior
- `family-guidance` — broad family-level screening guidance
- `qualitative-heuristic` — a controlled comparative aid, not a standardized property
- `starting-profile-guidance` — a calibration starting point
- `derived-selector-logic` — a transparent rule derived from controlled facts

Review the scope, qualification, public link, record title, and claim together. Do not promote a representative example or heuristic to a universal specification. Keep source and method records first-class so a user can reach the method page from a claim.

## Thermal claims

Practical service-temperature guidance and named thermal observations are separate data shapes. A named thermal metric is comparable only when its metric and represented method dimensions are compatible. Check the test identity, load, conditioning, specimen, product grade, and annealing state. Do not compare Tg, HDT, Vicat softening temperature, melting point, or service guidance as if they were one scale.

Preserve the qualification and evidence basis with each thermal value. A change that only replaces a number but leaves an incompatible metric label or method is invalid.

## Selector invariants

The selector is public deterministic logic, not editorial ranking.

- The primary preference has weight `2`; each applicable secondary preference has weight `1`.
- A selected hard gate runs before preference scoring. A definite incompatibility or indeterminate required capability excludes the material.
- A score reports alignment with selected criteria. It does not report universal quality.
- Equal scores use `score-desc-material-asc`: score descending, then public material ID ascending.
- Explanations must be generated from the same contribution and exclusion records used by the engine.
- UI code must consume engine results. It must not duplicate scoring or exclusion rules.

When selector rules or controlled facts change, update or add a regression fixture in `tests/selector/fixtures.ts`. Cover the changed ranking, its explanation, its exclusions, and deterministic ordering. Run `npm run test:selector` and `npm run test:selector-smoke`.

## Canonical edit workflow

1. Edit `src/data/public/atlas.v1.json` without reordering unrelated records.
2. Run `npm run validate:data` and fix all schema, vocabulary, ID, reference, and invariant failures.
3. Run `npm run summarize:data-change` to produce a bounded human-readable diff summary.
4. Inspect `git diff -- src/data/public/atlas.v1.json`. Confirm that the change contains only intended public facts.
5. Run selector and visualization tests that depend on the changed fields.
6. Run the release checks below.
7. Open a pull request. Describe changed claims, evidence scope, affected selector behavior, routes, and visualizations.

Keep deterministic serialization: UTF-8 JSON, two-space indentation, one final newline, stable IDs, and canonical record ordering. Do not accept a diff that rewrites unrelated records. The validator enforces the accepted canonical representation and fails on unexpected structure.

## Release checks

Start from an exact install with `npm ci`. Then run:

```sh
npm run audit:dependencies
npm run ci:quality
npm run test:ci-contracts
npm run build:test-modes
npm run validate:html
npm run validate:routes
npm run test:browser
npm run test:accessibility
npm run test:performance
npm run test:probe-pages
```

`npm run ci:all` runs the same local release gate as one aggregate command. Do not describe a deployment as complete until the checked commit, workflow run, deployed artifact, and live route probes have been observed at the same revision.

The pull-request reviewer must inspect the public-data diff, evidence scope, external links, selector effects, generated route effects, and test results. Release configuration changes also require review of workflow permissions and publication checks.

## Automated maintenance

Routine maintenance is designed to need attention only when an automated check finds a real problem.

- Dependabot groups npm and GitHub Actions updates. Only minor and patch groups can enter the automatic merge workflow. Major updates remain open for deliberate review.
- Automatic merge is limited to Dependabot-authored branches in this repository and still requires every protected-branch check to pass. It cannot bypass branch protection.
- Dependency installs disable lifecycle scripts. `npm run audit:dependencies` checks a closed allowlist, exact manifest and lockfile versions, registry origin, SHA-512 integrity, package repository, package directory, and lifecycle-script behavior against current registry metadata.
- The weekly repository-health workflow performs a clean install, vulnerability and dependency-policy audits, quality checks, both deployment-mode builds, route validation, and a live Pages probe.
- A failed weekly health run opens or updates one GitHub Actions-authored issue. A later successful run closes that issue. The reporting job has issue-only write permission and never checks out repository code.

If a maintenance issue opens, use its linked workflow run as the starting point. Do not weaken a check to make the issue disappear. Fix the failing dependency, source link, test, build, or deployment condition through a normal pull request.

## Recovery

Use Git revert for a released commit when a clean inverse change restores valid data and behavior. For a schema migration, reference change, or later dependent edit that cannot be reversed safely, make a forward fix with its own validation, diff summary, tests, and pull request.

Do not repair a public data problem by rewriting shared history. Keep the correction reviewable and preserve the reason for the change in normal Git history.

## Cross-brand filament index

`/materials/#index` covers FDM/FFF filament marketed by the spool to individuals.
On 2026-12-25 the index grouped 139 retail examples into 103 entries across US,
EU, UK, Swiss and South African storefronts. Each link points to a listing with a price,
variant or ordering option. Two hardnesses can share one product page. A listing
does not establish local stock, shipping, certification or printer compatibility.
The 23 guided families remain the only inputs to selection and scoring.

For each refresh, open the example links in `src/features/atlas/filaments.ts`,
confirm product name, region and retail option, and replace unavailable lines.
Check the Bambu collection separately as described above. Review the equipment
classification against manufacturer instructions, update the check date and
counts, then run the filament and materials browser tests. Use a null slug when
there is no matching guide. Group finishes and hardness variants; keep different
polymers distinct. A composite listing proves only that composite is offered.

Scope excludes resins, powders, pellets, bundles, quote-only products and
industrial feedstock without a consumer shop listing. Specialist spools are
included for identification. The survey did not establish retail availability
for plain PCT, PBS or unfilled PA612. Coverage varies by region; the SBS
example comes from South Africa (ZA).

Settings live in `src/features/atlas/settings.ts`. Entries whose first listing is a Bambu grade
reuse that grade. The rest name the product whose maker page or data sheet gives nozzle, bed,
drying and HDT at 0.45 MPa. Read the 3DXTech text values, because the image labels on its product
pages repeat one set of numbers for every filament. Omit HDT measured at another load. The
drying value may come from another product of the same polymer only when the value names it.
Main sources: [3DXTech drying](https://www.3dxtech.com/blogs/featured/how-to-dry-filament),
[colorFabb](https://colorfabb.com/print-support), [Fillamentum drying](https://fillamentum.com/wp-content/uploads/2023/10/Recommendation-for-filament-processing_drying_EN_12102023.pdf),
[Spectrum drying](https://spectrumfilaments.com/en/filament-drying/),
[Prusa drying](https://help.prusa3d.com/article/drying-filament_332086) and the listed product pages.

Drying values not published by the listed maker come from:

- SBS: [Styrolux](https://www.campusplastics.com/campus/en/datasheet/Styrolux%C2%AE+693D/Styrolution+Group+GmbH/654/3150fd03/US)
- COC: [TOPAS](https://topas.com/wp-content/uploads/2026/11/TOPAS-Brochure-EN-202611.pdf), section 6.2.2
- PK-based: [POKETONE](https://www.poketone.com/download/guidebookEn/PK%20Technical%20Guidebook.pdf), section 7.2.4
- Flexible PLA: [3D META](https://cdn.shopify.com/s/files/1/0763/2263/6060/files/Flexible_PLA_Technical_Data_Sheet_v1.pdf)
- PCL: [SUNLU](https://www.sunlu.com/wiki/general-filament)
- MABS: [Terlux 2802](https://eshop.ineos-styrolution.com/Product/Terlux_Terlux-2802_SKU401500230853.html)
- EVA: [ELVAX](https://dow.com/content/dam/dcc/documents/914/914-564-01-elvax-ethylene-vinyl-acetate-resins-extrusion-guide.pdf)
- TPC: [JuggerBot 3D](https://juggerbot3d.com/wp-content/uploads/2020/02/End-of-arm-Tooling-Case-Study_JB3D-Site.pdf), printed with ID2045

Resin sheets for Arnitel list 100 °C in a desiccant dryer; that is for loose pellets and can
deform a spool. TM3D lists two PLA Flex ranges; the index uses its dedicated
[print guide](https://tm3dfilament.com/blogs/datasheets/pla-flex). 3DXTech publishes only HDT for
ESD-PCTG, so the entry labels its other values as MAX-G PCTG.

## Local publication guard

The repository guard (`node tools/check-repository.mjs --remote-policy any`) checks the commits
reachable from `HEAD` that are not yet on the published `origin/main` baseline. New commits must
have the maintainer as author and committer and must not carry AI or bot attribution, including
in co-author trailers. Published history is the trusted baseline: GitHub squash merges list
GitHub as committer and Dependabot as author of dependency bumps, and older commits predate the
guard, so neither is re-litigated and no history rewrite is needed.

`npm run release:local:pre` and `release:local:post` remain staging-clone checks: they require a
clean clone whose only refs are `main` (and `origin/main` after publication), built artifacts, and
the sensitive-patterns file below. Normal publishing does not use them: merge a pull request
after the required checks pass, and the Pages workflow deploys `main`.

`FDM_PUBLICATION_SENSITIVE_FILE` points at a private JSON list of exact strings (at most 128) that
must never be published, kept outside the repository for the local release scan only; never commit
it.
