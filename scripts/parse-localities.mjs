// Parse the SIRUTA UAT dataset into clean {county, county_slug, name, type, slug} rows.
// Source: andreifurrnica/localitati-romania output.json (hierarchical UATs).
// Keeps administrative units only (municipii, orașe, comune, sectoare) — no villages.
// Writes scripts/data/localities-clean.json and prints a report.
import fs from "node:fs";

const raw = JSON.parse(fs.readFileSync("scripts/data/uat.json", "utf8"));

// SIRUTA type codes we keep (UAT level). 40 = județ (used only for county names).
const TYPE_LABEL = {
  "1": "municipiu", // reședință de județ
  "4": "municipiu", // alt municipiu
  "5": "oras",      // oraș reședință de județ
  "2": "oras",      // alt oraș
  "3": "comuna",
  "6": "sector",
};

function slugify(input) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[Șș]/g, "s") // Ș ș
    .replace(/[Țț]/g, "t") // Ț ț
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleCase(s) {
  return s
    .toLowerCase()
    .split(/(\s|-)/)
    .map((part) => (/[\s-]/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join("");
}

// Correct diacritics for the 42 counties, keyed by diacritic-free slug.
const CORRECT_COUNTIES = {
  alba: "Alba", arad: "Arad", arges: "Argeș", bacau: "Bacău", bihor: "Bihor",
  "bistrita-nasaud": "Bistrița-Năsăud", botosani: "Botoșani", brasov: "Brașov",
  braila: "Brăila", buzau: "Buzău", "caras-severin": "Caraș-Severin",
  calarasi: "Călărași", cluj: "Cluj", constanta: "Constanța", covasna: "Covasna",
  dambovita: "Dâmbovița", dolj: "Dolj", galati: "Galați", giurgiu: "Giurgiu",
  gorj: "Gorj", harghita: "Harghita", hunedoara: "Hunedoara", ialomita: "Ialomița",
  iasi: "Iași", ilfov: "Ilfov", maramures: "Maramureș", mehedinti: "Mehedinți",
  mures: "Mureș", neamt: "Neamț", olt: "Olt", prahova: "Prahova",
  "satu-mare": "Satu Mare", salaj: "Sălaj", sibiu: "Sibiu", suceava: "Suceava",
  teleorman: "Teleorman", timis: "Timiș", tulcea: "Tulcea", vaslui: "Vaslui",
  valcea: "Vâlcea", vrancea: "Vrancea", bucuresti: "București",
};

function cleanCounty(name) {
  let n = name.replace(/^JUDE[ŢȚT]UL\s+/i, "").trim();
  if (/BUCURE[ŞȘS]TI/i.test(n)) return "București";
  const titled = titleCase(n);
  return CORRECT_COUNTIES[slugify(titled)] ?? titled;
}

function cleanLocalityName(name, typeCode) {
  let n = name.trim();
  if (typeCode === "6") return titleCase(n); // "SECTORUL 1" -> "Sectorul 1"
  n = n.replace(/^(MUNICIPIUL|ORA[ŞȘS]UL|ORA[ŞȘS]|COMUNA)\s+/i, "").trim();
  return titleCase(n);
}

// Build county_id -> county name from the 42 top-level județ nodes (type 40).
const countyNames = {};
for (const j of raw) {
  if (j.type === "40") countyNames[j.county_id] = cleanCounty(j.name);
}

// Recursively collect every UAT-level node.
const rows = [];
const seen = new Set();
function walk(node) {
  if (TYPE_LABEL[node.type]) {
    const county = countyNames[node.county_id] ?? "";
    const name = cleanLocalityName(node.name, node.type);
    const slug = `${slugify(county)}-${slugify(name)}`;
    if (county && name && !seen.has(slug)) {
      seen.add(slug);
      rows.push({ county, county_slug: slugify(county), name, type: TYPE_LABEL[node.type], slug });
    }
  }
  if (Array.isArray(node.children)) node.children.forEach(walk);
}
raw.forEach(walk);

rows.sort((a, b) => a.slug.localeCompare(b.slug));
fs.writeFileSync("scripts/data/localities-clean.json", JSON.stringify(rows, null, 0));

// Report
const byType = rows.reduce((m, r) => ((m[r.type] = (m[r.type] || 0) + 1), m), {});
const counties = new Set(rows.map((r) => r.county));
console.log("Total UAT rows:", rows.length);
console.log("By type:", byType);
console.log("Distinct counties:", counties.size);
console.log("Sample:", rows.filter((r) => /cluj-napoca|brasov|timisoara|constanta|iasi|targu/.test(r.slug)).slice(0, 8));
console.log("First 5:", rows.slice(0, 5));
