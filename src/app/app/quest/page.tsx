"use client";
import Link from "next/link";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { levelStatus, points } from "@/lib/store";
import { LEVELS, STAGES, BODIES, allTasks } from "@/content/quest";

const LABEL = { sealed: "Gate opened", "awaiting-seal": "Awaiting your guide", open: "In progress", locked: "Locked" } as const;

export default function QuestMap() {
  const { state } = useQuest();
  if (!state) return <Loading />;
  const done = new Set(state.completions.map((c) => c.quest_id));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">The map</p>
          <h1 className="mt-2 font-serif text-5xl">Lighter, then stronger, then open.</h1>
          <p className="mt-3 max-w-xl text-mist">Points move you forward. People open the gates.</p>
        </div>
        <div className="flex gap-3 text-sm">
          {BODIES.map((b) => {
            const pts = allTasks.filter((t) => t.body === b.id && done.has(t.id)).reduce((n, t) => n + t.points, 0);
            return <div key={b.id} className="card px-4 py-2 text-center"><p className="text-xs text-mist">{b.name}</p><p className="font-serif text-xl text-gold">{pts}</p></div>;
          })}
        </div>
      </div>

      {STAGES.map((s) => (
        <section key={s.id}>
          <div className="mb-4 flex items-baseline gap-3">
            <h2 className="font-serif text-3xl">{s.name}</h2>
            <span className="text-sm text-mist">{s.line}</span>
          </div>
          <div className={`grid gap-4 ${s.id === "door" ? "" : "md:grid-cols-3"}`}>
            {s.levels.map((n) => {
              const l = LEVELS.find((x) => x.n === n)!;
              const st = levelStatus(state, n);
              const count = l.tasks.filter((t) => done.has(t.id)).length;
              const locked = st === "locked";
              const door = n === 10;
              const body = (
                <div className={`card h-full p-6 transition ${locked ? "opacity-45" : "hover:border-gold/50"} ${door ? "border-gold/30 text-center" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">Level {n}</span>
                    <span className={`text-xs ${st === "sealed" ? "text-gold" : "text-mist"}`}>{door && !state.profile.sanctum_unlocked ? "Sealed" : LABEL[st]}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl">{l.title}</h3>
                  <p className="mt-1 text-sm text-mist">{l.subtitle}</p>
                  {!door && (
                    <div className="mt-5 h-1 rounded bg-line"><div className="h-1 rounded bg-gold" style={{ width: `${(count / l.tasks.length) * 100}%` }} /></div>
                  )}
                  {door && <p className="mt-4 font-serif text-lg italic text-gold-soft">{state.profile.sanctum_unlocked ? "A door has opened." : "Only the Council can open it."}</p>}
                </div>
              );
              if (door) return <Link key={n} href={state.profile.sanctum_unlocked ? "/app/sanctum" : `/app/quest/10`}>{body}</Link>;
              return locked ? <div key={n}>{body}</div> : <Link key={n} href={`/app/quest/${n}`}>{body}</Link>;
            })}
          </div>
        </section>
      ))}
      <p className="text-center text-sm text-mist">Total light: {points(state).toLocaleString()}</p>
    </div>
  );
}
