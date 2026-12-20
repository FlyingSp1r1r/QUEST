"use client";
import { useState } from "react";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { actions, type JournalEntry } from "@/lib/store";

const KINDS: { id: JournalEntry["kind"]; name: string; prompt: string }[] = [
  { id: "dream", name: "Dream", prompt: "What did you dream? Write it before the day erases it." },
  { id: "reflection", name: "Reflection", prompt: "What moved in you today?" },
  { id: "gratitude", name: "Gratitude", prompt: "Three things, however small." },
];

export default function Journal() {
  const { state, refresh } = useQuest();
  const [kind, setKind] = useState<JournalEntry["kind"]>("reflection");
  const [body, setBody] = useState("");
  const [filter, setFilter] = useState<string>("all");
  if (!state) return <Loading />;
  const k = KINDS.find((x) => x.id === kind)!;
  const save = async () => { if (!body.trim()) return; await actions.addJournal(kind, body.trim()); setBody(""); refresh(); };
  const entries = state.journal.filter((j) => filter === "all" || j.kind === filter);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">The Journal</p>
        <h1 className="mt-2 font-serif text-5xl">Private, always.</h1>
        <p className="mt-3 text-mist">Not even your guides can read this page.</p>
      </div>
      <div className="card space-y-4 p-6">
        <div className="flex gap-2">
          {KINDS.map((x) => <button key={x.id} onClick={() => setKind(x.id)} className={`rounded-full border px-3 py-1 text-sm ${kind === x.id ? "border-gold text-gold" : "border-line text-mist"}`}>{x.name}</button>)}
        </div>
        <textarea className="input min-h-40 font-serif text-lg" placeholder={k.prompt} value={body} onChange={(e) => setBody(e.target.value)} />
        <button onClick={save} className="btn-gold" disabled={!body.trim()}>Keep it</button>
      </div>
      <div className="flex gap-2 text-sm">
        {["all", ...KINDS.map((x) => x.id)].map((f) => <button key={f} onClick={() => setFilter(f)} className={filter === f ? "text-gold" : "text-mist"}>{f === "all" ? "All" : KINDS.find((x) => x.id === f)!.name}</button>)}
      </div>
      <div className="space-y-4">
        {entries.length === 0 && <p className="text-mist">Nothing written yet.</p>}
        {entries.map((j) => (
          <div key={j.id} className="card p-6">
            <p className="eyebrow">{j.kind} · {new Date(j.created_at).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</p>
            <p className="mt-3 whitespace-pre-wrap font-serif text-lg leading-relaxed text-ivory/90">{j.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
