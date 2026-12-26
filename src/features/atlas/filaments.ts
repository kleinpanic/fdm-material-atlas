import { grades, store } from "./bambu.ts";
import { settingsFor } from "./settings.ts";

// Retail evidence and inclusion rules: docs/MAINTAINING.md. No selector inputs.
export const checked = "2026-12-25";
type Region = "US" | "EU" | "UK" | "CH" | "ZA";
type Kind = "Polymer" | "Blend" | "Formulation" | "Composite" | "Support";
type Setup = "Desktop" | "Special setup" | "Specialist";
function listing(product: string, region: Region, href: string) {
  return { product, region, href };
}
const dx = (product: string, handle: string) =>
  listing(`3DXTech ${product}`, "US", `https://www.3dxtech.com/products/${handle}`);
const fiber = (product: string, handle: string) =>
  listing(`Fiberlogy ${product}`, "EU", `https://fiberlogy.com/en/product/${handle}/`);
const fabb = (product: string, handle: string) =>
  listing(`colorFabb ${product}`, "EU", `https://colorfabb.com/${handle}`);
const polymaker = (product: string, handle: string) =>
  listing(`Polymaker ${product}`, "US", `https://shop.polymaker.com/products/${handle}`);
const poly = (product: string, handle: string) =>
  listing(
    `Polymaker Fiberon ${product}`,
    "US",
    `https://us.polymaker.com/products/fiberon-${handle}`,
  );
const f2p = (product: string, path: string) =>
  listing(product, "EU", `https://filament2print.com/en/${path}.html`);
function bambu(name: string) {
  const grade = grades.find((item) => item.name === name);
  if (!grade?.shop) throw new Error(`Missing Bambu listing: ${name}`);
  return listing(`Bambu Lab ${name}`, "US", store + grade.shop);
}

type Entry = readonly [
  name: string,
  description: string,
  kind: Kind,
  setup: Setup,
  slug: string | null,
  first: ReturnType<typeof listing>,
  ...others: ReturnType<typeof listing>[],
];
const desktop = "Desktop";
const special = "Special setup";
const specialist = "Specialist";

// prettier-ignore
const rows: Entry[] = [
  ["HT-PLA", "High-temperature PLA · check heat limits for the exact grade", "Formulation", desktop, null, polymaker("HT-PLA","polymaker-ht-pla")],
  ["HT-PLA-GF", "Glass fiber reinforced high-temperature PLA", "Composite", special, null, polymaker("HT-PLA-GF","polymaker-ht-pla-gf")],
  ["UV shift PLA", "Photochromic PLA · changes color in ultraviolet light", "Formulation", desktop, null, polymaker("Panchroma UV Shift PLA","uv-shift-pla")],
  ["Sandable PLA", "Cosplay and prop finishing", "Formulation", desktop, null, polymaker("PolyLite CosPLA","polylite-cospla")],
  ["Pre-foamed PLA", "Lightweight PLA · already expanded on the spool", "Formulation", desktop, null, polymaker("PolyLite LW-PLA","polylite-lw-pla")],
  ["Flexible PETG", "Elastic PETG formulation · check feed path", "Formulation", special, null, polymaker("G-Flex PETG","polymaker-gflex-petg")],
  ["PET-GF", "Glass fiber PET · 15% reinforcement", "Composite", special, null, polymaker("Fiberon PET-GF15","fiberon-pet-gf15")],
  ["PETG-rCF", "PETG with recycled carbon fiber", "Composite", special, null, polymaker("Fiberon PETG-rCF08","fiberon-petg-rcf08")],
  ["Foaming TPU", "Flexible polyurethane foam · variable hardness", "Formulation", special, null, fabb("varioShore TPU Natural","varioshore-tpu-natural")],
  ["SBS", "Styrene butadiene styrene · flexible", "Polymer", special, null, listing("Fil-X SBS","ZA","https://x3d.co.za/product/fil-x-sbs-filament-1-75mm-black/")],
  ["SAN", "Styrene acrylonitrile · transparent grade", "Polymer", special, null, listing("purefil SAN","EU","https://www.purefil.at/en/filament/san-filament/purefil-san-filament_309_7549/")],
  ["OBC", "Olefin block copolymer · flexible polyolefin", "Polymer", special, null, listing("PrimaSelect OBC","EU","https://primacreator.com/products/primaselect-obc")],
  ["COC", "Cyclic olefin copolymer · transparent grade", "Polymer", special, null, listing("CREAMELT COC","CH","https://creamelt.com/wp/product/creamelt-coc-transparent/")],
  ["TPV", "Thermoplastic vulcanizate · flexible", "Blend", special, null, listing("purefil TPV","EU","https://www.purefil.de/purefil-tpv-98a-filament_1249_9948/")],
  ["PK-based", "Polyketone-based wear-resistant formulation", "Formulation", special, null, listing("Zedex ZX-200 LT","EU","https://filamentworld.de/shop/special-filament/feuerfestes-filament/zedex-zx200lt-tribo-filament-natur-1-75-mm/?switch_shop=b2c")],
  ["PPSU", "Polyphenylsulfone · high-temperature equipment", "Polymer", specialist, null, listing("3DXTech ThermaX PPSU","US","https://www.printedsolid.com/products/3dxtech-thermax-ppsu-1-75mm-500g-natural")],
  ["Wear-resistant PA6", "Nylon 6 for sliding contact", "Formulation", special, null, dx("WEARX Nylon 6","wearx-1")],
  ["PA12-GF", "Glass fiber nylon 12", "Composite", special, null, dx("FIBREX Nylon 12+GF30","fibrex-nylon-12-gf30-1")],
  ["ESD ABS", "Electrostatic dissipative ABS", "Formulation", special, null, dx("3DXSTAT ESD-ABS","3dxstat-esd-abs-1")],
  ["ESD PC", "Electrostatic dissipative polycarbonate", "Formulation", special, null, dx("3DXSTAT ESD-PC","3dxstat-esd-pc-1")],
  ["ESD PCTG", "Electrostatic dissipative copolyester", "Formulation", special, null, dx("3DXLABS ESD-PCTG","3dxlabs-esd-pctg")],
  ["EMI ABS", "Electromagnetic shielding grade", "Formulation", special, null, dx("3DXLABS EMI-ABS","3dxlabs-emi-abs")],
  ["FR PC-ABS", "Flame-retardant polycarbonate / ABS blend", "Blend", special, null, dx("FIREWIRE FR-PC/ABS","firewire-r-fr-pc-abs")],
  ["FR TPU", "Flame-retardant flexible polyurethane", "Formulation", special, null, dx("3DXLABS FR-TPU 90A","3dxlabs-fr-tpu-90a")],
  ["High-temperature breakaway", "Support for dual extrusion · match chamber temperature and model material", "Support", specialist, null, dx("ThermaX HTS1","thermax-hts1-1")],
  ["PLA", "Polylactic acid · general purpose", "Polymer", desktop, "pla", bambu("PLA Basic"), dx("ECOMAX PLA","ecomax-r-pla")],
  ["PLA+ / Tough PLA", "Impact-modified PLA", "Formulation", desktop, "tough-pla", bambu("PLA Tough+"), dx("ECOMAX Tough PLA","ecomax-r-tough-pla")],
  ["Flexible PLA", "Soft PLA · check feed path", "Formulation", special, null, listing("TM3D PLA Flex","EU","https://tm3dfilament.com/products/pla-flex-black")],
  ["PLA/PHA", "PLA with polyhydroxyalkanoate", "Blend", desktop, null, fabb("Standard White","standard-white")],
  ["LW-PLA", "Lightweight foaming PLA · tune flow", "Formulation", desktop, null, fabb("LW-PLA Natural","lw-pla-natural"), bambu("PLA Aero")],
  ["PLA finishes", "Matte, silk, metallic look, translucent and multicolor", "Formulation", desktop, null, bambu("PLA Matte"), ...["PLA Silk+","PLA Metal","PLA Pure","PLA Palette","PLA Basic Gradient","PLA Silk Multi-Color","PLA Translucent"].map(bambu)],
  ["PLA effects", "Glow, sparkle and stone look · check nozzle wear", "Formulation", special, null, bambu("PLA Glow"), ...["PLA Sparkle","PLA Galaxy","PLA Marble"].map(bambu)],
  ["PLA-CF", "Carbon fiber PLA", "Composite", special, "pla-cf", bambu("PLA-CF")],
  ["Wood PLA", "Wood-filled PLA", "Composite", special, "wood-filled-pla", fabb("woodFill","woodfill"), bambu("PLA Wood")],
  ["Cork fill", "Cork particles in a polymer matrix", "Composite", special, null, fabb("corkFill","corkfill")],
  ["Copper PLA", "Copper-filled PLA", "Composite", special, "copper-filled-pla", fabb("copperFill","copperfill")],
  ["Metal fill", "Bronze or steel powder in polymer", "Composite", special, null, fabb("bronzeFill","bronzefill"), fabb("steelFill","steelfill")],
  ["ESD PLA", "Electrostatic dissipative PLA", "Formulation", special, null, dx("3DXSTAT ESD-PLA","3dxstat-esd-pla-1")],
  ["PHA", "Polyhydroxyalkanoate", "Polymer", desktop, null, listing("colorFabb allPHA Natural","US","https://colorfabb.us/allpha-natural")],
  ["PCL", "Polycaprolactone · low-temperature extrusion", "Polymer", special, null, f2p("FormFutura BioFil PCL","bio-sustainable/4734-biofil-pcl-formfutura")],
  ["PVB", "Polyvinyl butyral · smoothable", "Polymer", desktop, null, fiber("FiberSmooth","fibersmooth-pvb-filament-s1")],
  ["PET", "Polyethylene terephthalate", "Polymer", special, null, f2p("BEDROCK 3D PET","pet-petg-cpe/3854-pet-bedrock")],
  ["PETG", "Glycol-modified PET", "Polymer", desktop, "petg", dx("MAX-G PETG","max-g-petg-1"), bambu("PETG Basic"), bambu("PETG Matte"), bambu("PETG Translucent")],
  ["PCTG", "Glycol-modified PCT copolyester", "Polymer", desktop, "pctg", listing("Atomic PCTG PRO","US","https://atomicfilament.com/products/deep-black-opaque-pctg-pro")],
  ["CPE", "Copolyester · composition varies by brand", "Formulation", special, "cpe", listing("colorFabb XT","US","https://colorfabb.us/xt-light-gray"), listing("Fillamentum HG100","EU","https://shop.fillamentum.com/products/cpe-hg100-natural")],
  ["PEN", "Polyethylene naphthalate", "Polymer", special, null, f2p("FLXR PEN","pet-petg-cpe/2980-pen-filament-polyethylene-naphthalate")],
  ["PBT", "Polybutylene terephthalate · high bed temperature", "Polymer", specialist, null, listing("purefil PBT","CH","https://www.purefil.ch/filament/pbt-filament/purefil-pbt-filament_285_7080/")],
  ["PET-CF", "Carbon fiber PET", "Composite", special, null, bambu("PET-CF")],
  ["PETG-CF", "Carbon fiber PETG", "Composite", special, "petg-cf", bambu("PETG-CF")],
  ["ESD PETG", "Electrostatic dissipative PETG", "Formulation", special, null, dx("3DXSTAT ESD-PETG","3dxstat-esd-petg")],
  ["EMI PETG", "Electromagnetic shielding grade", "Formulation", special, null, dx("3DXSTAT EMI-PETG","3dxstat-emi-petg")],
  ["ABS", "Acrylonitrile butadiene styrene", "Polymer", special, "abs", bambu("ABS"), dx("ABS","3dxtech-r-abs")],
  ["ABS+", "Modified ABS", "Formulation", special, null, fiber("ABS Plus","abs-plus-filament")],
  ["ABS-CF", "Carbon fiber ABS", "Composite", special, null, dx("CarbonX ABS+CF","carbonx-abs-cf-1")],
  ["ABS-GF", "Glass fiber ABS", "Composite", special, null, bambu("ABS-GF")],
  ["FR ABS", "Flame-retardant grade", "Formulation", special, null, dx("FIREWIRE FR-ABS","firewire-r-fr-abs")],
  ["MABS", "Clear ABS · methyl methacrylate modification", "Polymer", special, null, listing("Nebula MABS","EU","https://www.filamentia.com/p/filament-nebula-mabs-natural-1-75mm-1kg")],
  ["ASA", "Acrylonitrile styrene acrylate", "Polymer", special, "asa", bambu("ASA"), fiber("ASA","asa-filament")],
  ["ASA Aero", "Foaming ASA", "Formulation", special, null, bambu("ASA Aero")],
  ["ASA-CF", "Carbon fiber ASA", "Composite", special, null, bambu("ASA-CF")],
  ["HIPS", "High-impact polystyrene · also used for support", "Polymer", special, "hips", fiber("HIPS","hips-filament")],
  ["PMMA", "Acrylic · polymethyl methacrylate", "Polymer", special, null, listing("Push Plastic PMMA","US","https://www.pushplastic.com/products/pmma-filament-1-75mm-1kg")],
  ["PC", "Polycarbonate", "Polymer", special, "polycarbonate", bambu("PC"), dx("3DXMAX PC","3dxmax-r-pc")],
  ["PC-ABS", "Polycarbonate / ABS", "Blend", special, null, listing("Filament PM PC/ABS","EU","https://shop.filament-pm.com/www/pc-abs-grey-1-75-mm-1-kg/p47")],
  ["PC-PBT", "Polycarbonate / PBT", "Blend", special, null, listing("Push Plastic PC+PBT","US","https://www.pushplastic.com/products/pc-pbt-filament-1-75mm-1kg")],
  ["PC-CF", "Carbon fiber polycarbonate", "Composite", special, "pc-cf", dx("CarbonX PC+CF","carbonx-pc-cf-1")],
  ["PC FR", "Flame-retardant polycarbonate", "Formulation", special, null, bambu("PC FR")],
  ["PP", "Polypropylene", "Polymer", special, "polypropylene", fiber("PP","pp-filament")],
  ["PP-CF", "Carbon fiber polypropylene", "Composite", special, null, f2p("Nanovia PP CF","pp-polypropylene/1665-pp-cf")],
  ["PP-GF", "Glass fiber polypropylene", "Composite", special, null, listing("Prusament PP Glass Fiber","EU","https://www.prusa3d.com/product/prusament-pp-glass-fiber-natural-850g-nfc/")],
  ["HDPE", "High-density polyethylene", "Polymer", special, null, listing("Wex Ventures HDPE","US","https://www.wexventures.net/product-page/hdpe-filament"), f2p("Spectrum HDPE","advanced/4157-hdpe-spectrum")],
  ["EVA", "Ethylene vinyl acetate · flexible", "Polymer", special, null, listing("Tucab Fil3D EVA","EU","https://mauser.pt/096-7453/tucab-fil3d-rolo-de-filamento-de-impressao-3d-flexivel-em-eva-de-1-75mm-natural-1kg")],
  ["TPO", "Flexible polyolefin · PP", "Polymer", special, null, listing("PPprint P-TPO 835 flex","EU","https://www.ppprint.de/en/product/p-tpo-835-flex/")],
  ["TPU 95A", "Flexible thermoplastic polyurethane", "Polymer", special, "tpu-95a", bambu("TPU 95A HF"), dx("3DXFLEX TPU 95A","3dxflex-tpu-95a")],
  ["Soft TPU", "Flexible polyurethane · Bambu 75A requires 2.85 mm hardware", "Formulation", special, null, bambu("TPU 75A"), bambu("TPU 85A"), bambu("TPU 90A")],
  ["TPU for AMS", "Flexible polyurethane · check feeder model", "Formulation", special, null, bambu("TPU for AMS")],
  ["TPE", "Flexible thermoplastic elastomer · polyolefin grade", "Polymer", special, null, listing("Fillamentum Flexfill TPE","EU","https://shop.fillamentum.com/products/flexfill-tpe-90a-natural")],
  ["SEBS", "Flexible styrene ethylene butylene styrene", "Polymer", special, null, listing("Recreus Filaflex SEBS","EU","https://recreus.com/en-en/products/filaflex-sebs")],
  ["TPC / TPEE", "Flexible copolyester elastomer", "Polymer", special, null, listing("DSM Arnitel ID2045","UK","https://3dgbire.com/products/dsm-arnitel-id2045-tpc-black-1-75mm-750g")],
  ["PEBA", "Flexible polyether block amide", "Polymer", special, null, listing("Fillamentum Flexfill PEBA","US","https://fillamentumusa.com/products/flexfill-peba-90a-natural")],
  ["Foaming PEBA", "Flexible foam · variable hardness", "Formulation", special, null, fabb("varioShore PEBA","varioshore-peba-40d-85a-natural")],
  ["PA6", "Nylon 6 · polyamide", "Polymer", special, "nylon-pa6", listing("FormFutura STYX PA6","EU","https://www.3djake.com/formfutura/styx-pa6-natural")],
  ["PA6/66", "Copolyamide · nylon 6/66", "Polymer", special, null, listing("Polymaker PolyMide CoPA","EU","https://filamentworld.de/shop/special-filament/nylon-filament/polymaker-polymide-copa-nylon-filament-1-75-mm-schwarz/")],
  ["PA11", "Nylon 11 · polyamide", "Polymer", special, null, f2p("Prusament PA11","nylon-pa/4779-prusament-pa11-nylon-natural")],
  ["PA12", "Nylon 12 · polyamide", "Polymer", special, "pa12-nylon", fiber("Nylon PA12","pa12-nylon-filament")],
  ["PA-CF", "Carbon fiber nylon", "Composite", special, "pa-cf", bambu("PA6-CF"), bambu("PAHT-CF"), poly("PA6-CF20","pa6-cf20"), listing("Prusament PA11 Carbon Fiber","EU","https://www.3djake.com/prusa/prusament-pa11-carbon-fiber-black-nfc"), poly("PA12-CF10","pa12-cf10"), poly("PA612-CF15","pa612-cf")],
  ["PA6-GF", "Glass fiber nylon 6", "Composite", special, null, bambu("PA6-GF"), poly("PA6-GF25","pa6-gf25")],
  ["PA612-ESD", "Electrostatic dissipative nylon", "Formulation", special, null, poly("PA612-ESD","pa612-esd")],
  ["PPA-CF", "Carbon fiber polyphthalamide", "Composite", specialist, null, bambu("PPA-CF")],
  ["PVA", "Water-soluble polyvinyl alcohol", "Support", special, "pva-bvoh", bambu("PVA"), dx("AQUATEK PVA","aquatek-pva-1")],
  ["BVOH", "Water-soluble butenediol vinyl alcohol copolymer", "Support", special, "pva-bvoh", listing("Fiberlogy BVOH","EU","https://www.3djake.com/fiberlogy/bvoh-natural")],
  ["Breakaway", "Support interfaces · match the model polymer", "Support", special, null, bambu("Support for PLA"), bambu("Support for PLA/PETG"), bambu("Support for ABS")],
  ["POM", "Acetal · polyoxymethylene", "Polymer", specialist, null, f2p("Tarfuse POM","advanced/2241-tarfuse-pom-nat-filament")],
  ["PVDF", "Polyvinylidene fluoride", "Polymer", specialist, null, dx("FluorX PVDF","fluorx-pvdf-1")],
  ["PPE/PS", "Polyphenylene ether / polystyrene", "Blend", specialist, null, dx("ThermaX PPE/PS","thermax-ppe-ps-1")],
  ["PPS", "Polyphenylene sulfide", "Polymer", specialist, null, dx("ThermaX PPS","thermax-pps")],
  ["PPS-CF", "Carbon fiber polyphenylene sulfide", "Composite", specialist, "pps-cf", bambu("PPS-CF"), poly("PPS-CF10","pps-cf10")],
  ["PPS-GF", "Glass fiber polyphenylene sulfide", "Composite", specialist, null, poly("PPS-GF20","pps-gf20")],
  ["PEI / ULTEM", "Polyetherimide", "Polymer", specialist, "pei-ultem", dx("ThermaX PEI 1010","thermax-pei-1010")],
  ["PEEK", "Polyether ether ketone", "Polymer", specialist, "peek", dx("ThermaX PEEK","thermax-peek-1")],
  ["PEKK", "Polyether ketone ketone", "Polymer", specialist, null, f2p("ThermaX PEKK-A","advanced/1275-thermax-pekk-a")],
  ["PSU", "Polysulfone", "Polymer", specialist, null, dx("ThermaX PSU","thermax-psu-1")],
  ["PESU / PES", "Polyethersulfone", "Polymer", specialist, null, dx("ThermaX PES","thermax-pes-1")],
];

export const filaments = rows
  .map(([name, description, kind, setup, slug, ...shops]) => ({
    name,
    description,
    kind,
    setup,
    slug,
    shops,
    settings: settingsFor(name, shops[0]!.product),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
