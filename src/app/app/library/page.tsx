"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { listTexts } from "@/lib/texts";
import type { Passage } from "@/lib/search";
import type { Text } from "@/content/library";

export default function Library() {
  const [texts, setTexts] = useState<Omit<Text, "body">[]>([]);
  const [q, setQ] = useState("");
  const [tradition, setTradition] = useState<string>("All");
  const [hits, setHits] = useState<Passage[] | null>(null);

  useEffect(() => { listTexts().then(setTexts); }, []);
  const traditions = useMemo(() => ["All", ...new Set(texts.flatMap((t) => t.tradition.split(" · ")))], [texts]);
  const shown = texts.filter((t) => tradition === "All" || t.tradition.includes(tradition));

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) { setHits(null); return; }
    setHits(await (await fetch(`/api/search?q=${encodeURIComponent(q)}`)).json());
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">The Library</p>
        <h1 className="mt-2 font-serif text-5xl">The lips of wisdom open to the ears of understanding.</h1>
        <p className="mt-3 text-mist">{texts.length} texts so far. The collection from the Embassy of the Free Mind will be added here.</p>
      </div>

      <form onSubmit={search} className="flex gap-2">
        <input className="input" placeholder="Search every text: rebirth, the vessel, silence…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-gold">Search</button>
      </form>

      {hits ? (
        <div className="space-y-3">
          <button onClick={() => { setHits(null); setQ(""); }} className="text-sm text-mist hover:text-gold">← All texts</button>
          {hits.length === 0 && <p className="text-mist">Nothing found. Try another word.</p>}
          {hits.map((h, i) => (
            <Link key={i} href={`/app/library/${h.slug}`} className="card block p-5 hover:border-gold/50">
              <p className="font-serif text-xl">{h.title}</p>
              <p className="mt-2 text-mist" dangerouslySetInnerHTML={{ __html: escapeHtml(h.snippet).replace(/«/g, '<mark class="bg-gold/25 text-ivory">').replace(/»/g, "</mark>") }} />
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {traditions.map((t) => (
              <button key={t} onClick={() => setTradition(t)} className={`rounded-full border px-3 py-1 text-sm ${tradition === t ? "border-gold text-gold" : "border-line text-mist hover:text-ivory"}`}>{t}</button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {shown.map((t) => (
              <Link key={t.slug} href={`/app/library/${t.slug}`} className="card flex flex-col p-6 hover:border-gold/50">
                <p className="eyebrow">{t.tradition}</p>
                <h3 className="mt-3 font-serif text-2xl leading-tight">{t.title}</h3>
                <p className="mt-2 text-sm text-mist">{t.author}</p>
                <p className="mt-auto pt-4 text-xs text-mist">{t.era}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
