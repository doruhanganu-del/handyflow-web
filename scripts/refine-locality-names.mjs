// Refine localities.name with correct Romanian diacritics, matched by slug.
// Source: virgil-av/judet-oras-localitati-romania judete.json (has diacritic
// names). Slugs are diacritic-free and unchanged, so URLs are not affected.
// Only updates non-manual rows whose name actually changes.
// Run: node scripts/refine-locality-names.mjs
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

function slugify(input) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[Șș]/g, "s")
    .replace(/[Țț]/g, "t")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Normalize legacy cedilla diacritics (ş/ţ) to correct Romanian comma-below (ș/ț).
function fixDiacritics(s) {
  return s
    .replace(/ş/g, "ș") // ş -> ș
    .replace(/Ş/g, "Ș") // Ş -> Ș
    .replace(/ţ/g, "ț") // ţ -> ț
    .replace(/Ţ/g, "Ț"); // Ţ -> Ț
}

// Build slug -> diacritic-correct name from the source dataset.
const src = JSON.parse(fs.readFileSync("scripts/data/virgil.json", "utf8"));
const nameBySlug = new Map();
for (const judet of src.judete) {
  for (const loc of judet.localitati) {
    const name = loc.nume ? fixDiacritics(loc.nume) : loc.nume; // diacritic form (comma-below)
    if (!name) continue;
    const slug = `${slugify(judet.nume)}-${slugify(name)}`;
    if (!nameBySlug.has(slug)) nameBySlug.set(slug, name);
  }
}
console.log("Source names indexed:", nameBySlug.size);

// Fetch all current localities (paginated; PostgREST caps at 1000/req).
let all = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await supabase
    .from("localities")
    .select("slug, name, county, county_slug, type, is_manual")
    .order("slug")
    .range(from, from + 999);
  if (error) { console.error(error.message); process.exit(1); }
  all = all.concat(data);
  if (data.length < 1000) break;
}
console.log("DB localities:", all.length);

// Compute updates.
const updates = [];
let matched = 0, unmatched = 0;
for (const row of all) {
  if (row.is_manual) continue;
  const correct = nameBySlug.get(row.slug);
  if (!correct) { unmatched++; continue; }
  matched++;
  if (correct !== row.name) {
    updates.push({ slug: row.slug, name: correct, county: row.county, county_slug: row.county_slug, type: row.type });
  }
}
console.log(`Matched: ${matched}, unmatched: ${unmatched}, to update: ${updates.length}`);
console.log("Sample updates:", updates.slice(0, 8).map((u) => `${u.name}  [${u.slug}]`));

// Apply in batches via upsert on slug.
const BATCH = 500;
for (let i = 0; i < updates.length; i += BATCH) {
  const { error } = await supabase
    .from("localities")
    .upsert(updates.slice(i, i + BATCH), { onConflict: "slug" });
  if (error) { console.error("Batch error:", error.message); process.exit(1); }
  console.log(`Updated ${Math.min(i + BATCH, updates.length)}/${updates.length}`);
}
console.log("Done.");
