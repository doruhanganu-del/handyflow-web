// One-off importer: OpenStreetMap craft POIs (Romania) -> directory_listings
// as UNCLAIMED listings. Source data is ODbL (OpenStreetMap).
// Run: node --env-file=.env.local scripts/import-osm-listings.mjs
import { createClient } from "@supabase/supabase-js";

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPA_URL || !SERVICE) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
const supabase = createClient(SUPA_URL, SERVICE, { auth: { persistSession: false } });

// OSM craft tag -> HandyFlow trade slug. Only home-service trades are imported.
const CRAFT_MAP = {
  electrician: "electrician",
  plumber: "instalator-sanitar",
  hvac: "climatizare-hvac",
  carpenter: "tamplar",
  joiner: "tamplar",
  furniture: "specialist-mobila",
  window_construction: "montator-usi-ferestre",
  glaziery: "geamgiu-sticlar",
  metal_construction: "lacatus-mecanic",
  blacksmith: "lacatus-mecanic",
  toolmaker: "lacatus-mecanic",
  key_cutter: "lacatus-mecanic",
  tiler: "faiantar-mozaicar",
  parquet_layer: "parchetar",
  roofer: "acoperisuri-tinichigiu",
  builder: "constructor-zidar",
  stonemason: "constructor-zidar",
  painter: "zugrav",
  varnisher: "zugrav",
  car_painter: "vopsitor-auto",
  upholsterer: "specialist-mobila",
  gardener: "peisagist-gradinar",
  cleaning: "specialist-curatenie",
  carpet_cleaner: "curatator-tapiterii-covoare",
  insulation: "izolator",
};

// OSM shop tag -> HandyFlow trade slug (covers categories craft=* misses: auto, laundry).
const SHOP_MAP = {
  car_repair: "mecanic-auto",
  tyres: "vulcanizator",
  laundry: "curatator-haine",
  dry_cleaning: "curatator-haine",
};

function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const rank = (t) => (t === "municipiu" ? 0 : t === "oras" ? 1 : 2);

/** OSM phone tags can list several numbers (";"/","/"/"); keep only the first. */
function firstPhone(v) {
  if (!v) return null;
  const first = String(v).split(/[;,/]/)[0].trim();
  return first || null;
}

async function loadLocalities() {
  const map = new Map();
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("localities")
      .select("name, county, slug, type")
      .range(from, from + 999);
    if (error) throw error;
    if (!data || data.length === 0) break;
    for (const l of data) {
      const k = slugify(l.name);
      const ex = map.get(k);
      if (!ex || rank(l.type) < rank(ex.type)) map.set(k, l);
    }
    if (data.length < 1000) break;
    from += 1000;
  }
  return map;
}

async function fetchOverpass() {
  const q =
    '[out:json][timeout:240];area["ISO3166-1"="RO"]->.ro;(' +
    'nwr["craft"](area.ro);' +
    'nwr["shop"="car_repair"](area.ro);' +
    'nwr["shop"="tyres"](area.ro);' +
    'nwr["shop"="laundry"](area.ro);' +
    'nwr["shop"="dry_cleaning"](area.ro);' +
    ');out center tags;';
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "HandyFlow-OSM-importer/1.0 (https://www.handyflow.ro)",
      Accept: "application/json",
    },
    body: "data=" + encodeURIComponent(q),
  });
  if (!res.ok) throw new Error("Overpass " + res.status);
  return (await res.json()).elements ?? [];
}

const locMap = await loadLocalities();
console.log("localities loaded:", locMap.size);
const elements = await fetchOverpass();
console.log("osm elements:", elements.length);

const rows = [];
for (const e of elements) {
  const t = e.tags || {};
  const trade = CRAFT_MAP[t.craft] ?? SHOP_MAP[t.shop];
  if (!trade) continue;
  const name = (t.name || "").trim();
  if (!name) continue;

  let city = null,
    county = null,
    location_slug = null;
  const rawCity = t["addr:city"] || t["addr:town"] || t["addr:village"];
  if (rawCity) {
    const loc = locMap.get(slugify(rawCity));
    if (loc) {
      city = loc.name;
      county = loc.county;
      location_slug = loc.slug;
    } else {
      city = rawCity;
    }
  }

  const slug = `${slugify(name)}-${String(e.type)[0]}${e.id}`;
  rows.push({
    source: "osm",
    osm_type: e.type,
    osm_id: e.id,
    slug,
    name,
    trade,
    trades: [trade],
    city,
    county,
    location_slug,
    phone: firstPhone(t.phone || t["contact:phone"]),
    website: t.website || t["contact:website"] || null,
    lat: e.lat ?? e.center?.lat ?? null,
    lng: e.lon ?? e.center?.lon ?? null,
    tags: t,
  });
}

console.log("mappable rows:", rows.length);
console.log("  with matched locality:", rows.filter((r) => r.location_slug).length);
console.log("  with phone:", rows.filter((r) => r.phone).length);

let done = 0;
for (let i = 0; i < rows.length; i += 200) {
  const batch = rows.slice(i, i + 200);
  const { error } = await supabase
    .from("directory_listings")
    .upsert(batch, { onConflict: "osm_type,osm_id" });
  if (error) {
    console.error("upsert error:", error);
    process.exit(1);
  }
  done += batch.length;
}
console.log("upserted:", done);
