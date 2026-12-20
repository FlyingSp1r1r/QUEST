import { createClient } from "@supabase/supabase-js";
import { SEED_TEXTS } from "@/content/library";
import { SUPABASE_URL, SUPABASE_KEY } from "./supabase";

export interface Passage { slug: string; title: string; author: string; tradition: string; snippet: string }

const STOP = new Set("the a an and or of to in is it that this what how why do i my me you for on with be are was as at by from".split(" "));

function localSearch(q: string, max: number): Passage[] {
  const terms = q.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !STOP.has(w));
  const scored: (Passage & { score: number })[] = [];
  for (const t of SEED_TEXTS) {
    const paras = t.body.split(/\n\s*\n/);
    for (const p of paras) {
      const hay = (p + " " + t.title + " " + t.themes.join(" ")).toLowerCase();
      const score = terms.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
      if (score > 0) scored.push({ slug: t.slug, title: t.title, author: t.author, tradition: t.tradition, snippet: p, score });
    }
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, max);
}

export async function searchPassages(q: string, max = 6): Promise<Passage[]> {
  const url = SUPABASE_URL, key = SUPABASE_KEY;
  if (url && key) {
    const sb = createClient(url, key);
    const { data, error } = await sb.rpc("search_texts", { q, max_results: max });
    if (!error && data && data.length) return data as Passage[];
  }
  return localSearch(q, max);
}
