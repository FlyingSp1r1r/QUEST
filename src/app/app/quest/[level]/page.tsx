"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { actions, levelStatus } from "@/lib/store";
import { LEVELS, STAGES, type QuestTask } from "@/content/quest";

export default function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = use(params);
  const n = Number(level);
  const { state, refresh } = useQuest();
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!state) return <Loading />;
  const l = LEVELS.find((x) => x.n === n);
  if (!l) return <p>Unknown level.</p>;
  const st = levelStatus(state, n);
  const stage = STAGES.find((s) => s.id === l.stage)!;
  const done = new Map(state.completions.map((c) => [c.quest_id, c]));

  if (st === "locked") return <div className="py-20 text-center"><p className="font-serif text-3xl">This level is still closed.</p><Link href="/app/quest" className="btn-ghost mt-6">Back to the map</Link></div>;

  const complete = async (t: QuestTask) => {
    setErr(null);
    if (t.needsReflection && open !== t.id) { setOpen(t.id); setText(""); return; }
    try { await actions.completeQuest(t.id, t.needsReflection ? text : null); setOpen(null); refresh(); }
    catch (e) { setErr((e as Error).message); }
  };
  const seal = async () => {
    setErr(null);
    try { await actions.demoSeal(n); refresh(); } catch (e) { setErr((e as Error).message); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href="/app/quest" className="text-sm text-mist hover:text-gold">← The map</Link>
      <div>
        <p className="eyebrow">{stage.name} · Level {n}</p>
        <h1 className="mt-2 font-serif text-5xl">{l.title}</h1>
        <p className="mt-3 font-serif text-xl italic text-gold-soft">{l.intention}</p>
      </div>

      {n === 10 ? (
        <div className="card p-10 text-center">
          <p className="font-serif text-3xl">The door is sealed.</p>
          <p className="mx-auto mt-4 max-w-md text-mist">When both Lead Guides and the Medical Director agree you are ready, they will open it with you, on a call. Until then, keep your practice. Nothing here is a race.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {l.tasks.map((t) => {
            const c = done.get(t.id);
            return (
              <div key={t.id} className={`card p-5 ${c ? "border-gold/30" : ""}`}>
                <div className="flex items-start gap-4">
                  <button onClick={() => !c && complete(t)} disabled={!!c}
                    className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${c ? "border-gold bg-gold text-night" : "border-mist hover:border-gold"}`}
                    aria-label={c ? "Done" : "Mark as done"}>{c ? "✓" : ""}</button>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl">{t.title}</h3>
                      <span className="text-xs text-gold">+{t.points} · {t.body}</span>
                    </div>
                    <p className="mt-1 text-mist">{t.description}</p>
                    {t.reading && <Link href={`/app/library/${t.reading}`} className="mt-2 inline-block text-sm text-gold hover:underline">Open the reading →</Link>}
                    {c?.reflection && <p className="mt-3 border-l border-gold/40 pl-3 font-serif italic text-ivory/80">{c.reflection}</p>}
                    {open === t.id && (
                      <div className="mt-4 space-y-3">
                        <textarea className="input min-h-28" placeholder="Write freely. Only you and your guide will read this." value={text} onChange={(e) => setText(e.target.value)} />
                        <div className="flex gap-2">
                          <button className="btn-gold" disabled={!text.trim()} onClick={() => complete(t)}>Complete</button>
                          <button className="btn-ghost" onClick={() => setOpen(null)}>Later</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {st === "awaiting-seal" && (
        <div className="card border-gold/40 p-6 text-center">
          <p className="eyebrow">The gate</p>
          <p className="mt-3 font-serif text-2xl">Every quest is complete. {l.sealedBy} will open the gate.</p>
          {state.mode === "device" && <button onClick={seal} className="btn-ghost mt-5">Preview: open the gate as a guide</button>}
        </div>
      )}
      {st === "sealed" && <p className="text-center font-serif text-xl italic text-gold">This gate has been opened.</p>}
      {err && <p className="text-center text-sm text-red-300">{err}</p>}
    </div>
  );
}
