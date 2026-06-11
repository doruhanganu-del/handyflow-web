// Seed public.localities from scripts/data/localities-clean.json.
// Uses the service-role key (bypasses RLS). ignoreDuplicates preserves any
// manually-added rows. Run: node scripts/seed-localities.mjs
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const rows = JSON.parse(fs.readFileSync("scripts/data/localities-clean.json", "utf8"));

const BATCH = 500;
let done = 0;
for (let i = 0; i < rows.length; i += BATCH) {
  const batch = rows.slice(i, i + BATCH);
  const { error } = await supabase
    .from("localities")
    .upsert(batch, { onConflict: "slug", ignoreDuplicates: true });
  if (error) {
    console.error("Batch error:", error.message);
    process.exit(1);
  }
  done += batch.length;
  console.log(`Upserted ${done}/${rows.length}`);
}

const { count } = await supabase
  .from("localities")
  .select("*", { count: "exact", head: true });
console.log("Total localities in DB:", count);
