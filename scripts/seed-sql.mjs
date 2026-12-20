// Generates supabase/seed.sql from the sample texts in src/content/library.ts
import fs from "node:fs";
const src = fs.readFileSync(new URL("../src/content/library.ts", import.meta.url), "utf8");
const arr = src.slice(src.indexOf("= [", src.indexOf("SEED_TEXTS")) + 2, src.lastIndexOf("];") + 1);
const texts = eval(arr);
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const rows = texts.map((t) => `(${q(t.slug)}, ${q(t.title)}, ${q(t.author)}, ${q(t.tradition)}, ${q(t.era)}, array[${t.themes.map(q).join(",")}]::text[], ${q(t.body)})`);
fs.writeFileSync(new URL("../supabase/seed.sql", import.meta.url),
  `-- Sample texts for the Library\ninsert into public.texts (slug,title,author,tradition,era,themes,body) values\n${rows.join(",\n")}\non conflict (slug) do update set body = excluded.body, title = excluded.title;\n`);
console.log("wrote supabase/seed.sql");
