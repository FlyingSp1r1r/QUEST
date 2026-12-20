// Import texts into Supabase.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-library.mjs ./texts
// Each file is .md or .txt with an optional front-matter block:
// ---
// title: Corpus Hermeticum I
// author: ...
// tradition: Hermetic
// era: 2nd century
// themes: rebirth, the divine mind
// ---
// body...
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const dir = process.argv[2];
if (!dir) { console.error("Give a folder of .md/.txt files"); process.exit(1); }
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const rows = [];
for (const f of fs.readdirSync(dir).filter((f) => /\.(md|txt)$/i.test(f))) {
  const raw = fs.readFileSync(path.join(dir, f), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = {};
  if (m) for (const line of m[1].split("\n")) { const i = line.indexOf(":"); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  const body = (m ? m[2] : raw).trim();
  const slug = (meta.slug || f.replace(/\.(md|txt)$/i, "")).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  rows.push({
    slug, title: meta.title || slug, author: meta.author || "", tradition: meta.tradition || "", era: meta.era || "",
    themes: meta.themes ? meta.themes.split(",").map((s) => s.trim()) : [], body,
  });
}
for (let i = 0; i < rows.length; i += 50) {
  const { error } = await sb.from("texts").upsert(rows.slice(i, i + 50));
  if (error) { console.error(error); process.exit(1); }
}
console.log(`Imported ${rows.length} texts.`);
