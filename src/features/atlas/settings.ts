import { grades } from "./bambu.ts";

// Manufacturer starting settings for the filament index, in °C. Sources: docs/MAINTAINING.md.
// When the maker gives no drying value, use another maker or resin of the same polymer and name it.
type Row = readonly [product: string, nozzle: string, bed: string, drying: string, hdt?: number];

const none = "Not needed";

// Keyed by index name. Every other entry starts with a Bambu grade and reads bambu.ts.
// prettier-ignore
const rows: Readonly<Record<string, Row>> = {
  "HT-PLA": ["Polymaker HT-PLA", "210–230", "25–60", "60 °C · 6 h"],
  "HT-PLA-GF": ["Polymaker HT-PLA-GF", "210–230", "25–60", "60 °C · 6 h"],
  "UV shift PLA": ["Panchroma UV Shift PLA", "190–230", "25–60", "55 °C · 6 h"],
  "Sandable PLA": ["PolyLite CosPLA", "190–220", "30–60", "55 °C · 6 h"],
  "Pre-foamed PLA": ["PolyLite LW-PLA", "190–210", "30–50", "55 °C · 6 h"],
  "Flexible PETG": ["Polymaker G-Flex PETG", "230–240", "70", "70 °C · 6 h"],
  "PET-GF": ["Fiberon PET-GF15", "280–310", "70–80", "100 °C · 10 h"],
  "PETG-rCF": ["Fiberon PETG-rCF08", "240–270", "60–70", "65 °C · 3 h"],
  "Foaming TPU": ["varioShore TPU 95A", "210–250", "40–60", "60 °C · 6 h"],
  "SBS": ["Fil-X SBS", "215–250", "70", "Not usually needed; 50 °C · 3–4 h if damp (Styrolux SBS resin)"],
  "SAN": ["purefil SAN", "230–260", "90–110", "80 °C · 4–6 h"],
  "OBC": ["PrimaSelect OBC", "210–240", "70–90", "80 °C · 2 h (Fillamentum OBC 905)"],
  "COC": ["CREAMELT COC", "240–250", "80–90", "Not usually needed; 60 °C at most if damp (TOPAS 8007 resin)", 75],
  "TPV": ["purefil TPV 98A", "175–230", "80–95", "82 °C · 3 h", 90],
  "PK-based": ["Zedex ZX-200 LT", "225–240", "90–110", "80 °C · 3–4 h (POKETONE resin)"],
  "PPSU": ["3DXTech ThermaX PPSU", "360–390", "140–160", "120 °C · 4 h", 190],
  "Wear-resistant PA6": ["3DXTech WEARX Nylon 6", "260–275", "80–95", "90 °C · 4–6 h"],
  "PA12-GF": ["3DXTech FIBREX Nylon 12+GF30", "265–285", "90–110", "90 °C · 4 h", 150],
  "ESD ABS": ["3DXSTAT ESD-ABS", "220–240", "100–110", "80 °C · 4 h", 97],
  "ESD PC": ["3DXSTAT ESD-PC", "260–300", "110–120", "120 °C · 4 h", 135],
  "ESD PCTG": ["3DXLABS ESD-PCTG HDT · other values for 3DXTech MAX-G PCTG", "250–270", "70–90", "65 °C · 4 h", 77],
  "EMI ABS": ["3DXLABS EMI-ABS", "285", "100", "80 °C · 4 h"],
  "FR PC-ABS": ["FIREWIRE FR-PC/ABS", "265–285", "110–120", "80 °C · 6 h", 125],
  "FR TPU": ["3DXLABS FR-TPU 90A", "235", "35", "65 °C · 4 h (3DXTech TPU)"],
  "High-temperature breakaway": ["ThermaX HTS1", "350–380", "120–160", "120 °C · 4 h"],
  "Flexible PLA": ["TM3D PLA Flex", "200–230", "50–60", "60 °C · 5 h (3D META Flexible PLA)"],
  "PLA/PHA": ["colorFabb PLA/PHA", "195–220", "50–60", "50 °C · 4 h"],
  "LW-PLA": ["colorFabb LW-PLA", "210 solid, 235 foamed", "50–60", "50 °C · 4 h"],
  "Wood PLA": ["colorFabb woodFill", "195–220", "50–60", "50 °C · 6 h"],
  "Cork fill": ["colorFabb corkFill", "210–230", "50–60", "50 °C · 6 h"],
  "Copper PLA": ["colorFabb copperFill", "195–220", "50–60", "50 °C · 6 h"],
  "Metal fill": ["colorFabb bronzeFill", "195–220", "50–60", "50 °C · 6 h"],
  "ESD PLA": ["3DXSTAT ESD-PLA", "215–250", "40–70", "65 °C · 4 h", 55],
  "PHA": ["colorFabb allPHA", "190–200", "Off", "70 °C · 6 h"],
  "PCL": ["FormFutura BioFil PCL", "95–130", "40–50", "40–50 °C · 1 h (SUNLU PCL)", 57],
  "PVB": ["Fiberlogy FiberSmooth", "215–225", "75", "40 °C · 4 h"],
  "PET": ["BEDROCK 3D PET", "210–230", "60–80", "60 °C if damp"],
  "PETG": ["3DXTech MAX-G PETG", "230–260", "60–90", "65 °C · 4 h", 70],
  "PCTG": ["Atomic PCTG PRO", "255–272", "70–90", "60 °C · 8 h"],
  "CPE": ["Fillamentum CPE HG100", "255–275", "70–85", "75 °C · 4 h", 80],
  "PEN": ["FLXR PEN", "270–285", "70–90", "85 °C · 12 h if damp"],
  "PBT": ["purefil PBT", "240–260", "160–200", "120 °C · 2–4 h", 180],
  "ESD PETG": ["3DXSTAT ESD-PETG", "260–280", "60–90", "65 °C · 4 h", 75],
  "EMI PETG": ["3DXSTAT EMI-PETG", "230–260", "70–90", "65 °C · 4 h"],
  "ABS+": ["Fiberlogy ABS Plus", "250–270", "100", "60 °C · 4 h"],
  "ABS-CF": ["CarbonX ABS+CF", "220–240", "100–110", "80 °C · 4 h", 76],
  "FR ABS": ["FIREWIRE FR-ABS", "220–240", "100–110", "80 °C · 4 h", 95],
  "MABS": ["Nebula MABS", "230–250", "90–100", "70 °C · 2 h (Terlux MABS resin)"],
  "HIPS": ["Fiberlogy HIPS", "230–245", "100", "60 °C · 4 h", 83],
  "PMMA": ["Push Plastic PMMA", "250–260", "110–120", "60 °C · 4 h"],
  "PC-ABS": ["Filament PM PC/ABS", "270–300", "100–110", "80 °C · 8 h"],
  "PC-PBT": ["Push Plastic PC+PBT", "245–260", "90–120", "60 °C · 4 h"],
  "PC-CF": ["CarbonX PC+CF", "280–310", "110–120", "120 °C · 4 h", 135],
  "PP": ["Fiberlogy PP", "220–250", "Unheated with packing tape", "50 °C · 4 h"],
  "PP-CF": ["Nanovia PP CF", "235–255", "70–90", "60 °C · 4 h"],
  "PP-GF": ["Prusament PP Glass Fiber", "235–255", "85–105", "70 °C · 2–4 h if damp"],
  "HDPE": ["Spectrum HDPE", "240–290", "80–100", none],
  "EVA": ["Tucab Fil3D EVA", "230–250", "60–100", "Not needed (ELVAX EVA resin)"],
  "TPO": ["PPprint P-TPO 835 flex", "200–240", "70–80 first layer, then 20", none],
  "TPE": ["Fillamentum Flexfill TPE 90A", "225–245", "50–60", "80 °C · 2 h"],
  "SEBS": ["Recreus Filaflex SEBS", "240–260", "about 75", "50 °C · 20 min"],
  "TPC / TPEE": ["DSM Arnitel ID2045", "210–250", "30–80", "50 °C · 4 h (JuggerBot 3D test)"],
  "PEBA": ["Fillamentum Flexfill PEBA 90A", "225–245", "70–90", "70 °C · 3 h"],
  "Foaming PEBA": ["varioShore PEBA", "200–210 solid, 240–260 foamed", "40–60", "60 °C · 6 h"],
  "PA6": ["FormFutura STYX PA6", "255–285", "90–110", "70–80 °C · 6–12 h (FormFutura nylon)"],
  "PA6/66": ["PolyMide CoPA", "250–270", "25–50", "100 °C · 8 h", 111],
  "PA11": ["Prusament PA11", "265–285", "90–110", "90 °C · 6–8 h"],
  "PA12": ["Fiberlogy Nylon PA12", "255–270", "110", "70 °C · 4 h"],
  "PA612-ESD": ["Fiberon PA612-ESD", "280–300", "40–50", "100 °C · 10 h", 157],
  "BVOH": ["Fiberlogy BVOH", "190–220", "50–70", "50 °C · 4 h"],
  "POM": ["Tarfuse POM", "210–240", "100–130", "140 °C · 4–6 h if damp"],
  "PVDF": ["FluorX PVDF", "245–265", "90–110", none, 158],
  "PPE/PS": ["ThermaX PPE/PS", "290–320", "90–110", "80 °C · 4 h"],
  "PPS": ["ThermaX PPS", "315–345", "120–160", "110 °C · 4 h", 90],
  "PPS-GF": ["Fiberon PPS-GF20", "310–350", "80–90", "100 °C · 10 h"],
  "PEI / ULTEM": ["ThermaX PEI 1010", "370–390", "120–160", "150 °C · 4 h", 208],
  "PEEK": ["ThermaX PEEK", "400–480", "140–180", "120 °C · 4 h", 140],
  "PEKK": ["ThermaX PEKK-A", "365–380", "120–140", "120 °C · 4 h"],
  "PSU": ["ThermaX PSU", "350–380", "140–160", "120 °C · 4 h", 172],
  "PESU / PES": ["ThermaX PES", "340–390", "140–160", "120 °C · 4 h"],
};

export function settingsFor(name: string, firstProduct: string) {
  const row = rows[name];
  if (row) {
    const [product, nozzle, bed, drying, hdt] = row;
    return { product, nozzle, bed, drying, hdt: hdt ?? null };
  }
  const grade = grades.find((item) => `Bambu Lab ${item.name}` === firstProduct);
  if (!grade) throw new Error(`Missing settings: ${name}`);
  return {
    product: firstProduct,
    nozzle: grade.nozzle.join("–"),
    bed: grade.bed,
    drying: grade.drying,
    hdt: grade.hdt,
  };
}
