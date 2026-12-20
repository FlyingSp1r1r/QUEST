"use client";
import { useState } from "react";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { actions, attunement, type Checkin } from "@/lib/store";
import { BODIES } from "@/content/quest";

export default function Attunement() {
  const { state, refresh } = useQuest();
  const today = new Date().toISOString().slice(0, 10);
  const [v, setV] = useState<Record<string, number>>({ physical: 6, emotional: 6, mental: 6, spiritual: 6 });
  if (!state) return <Loading />;
  const existing = state.checkins.find((c) => c.day === today);
  const last = state.checkins.slice(-14);
  const save = async () => { await actions.checkin({ day: today, ...(v as Omit<Checkin, "day">) }); refresh(); };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">Attunement</p>
        <h1 className="mt-2 font-serif text-5xl">How are your Four Bodies today?</h1>
        <p className="mt-3 text-mist">A daily check-in. Later, your ring&apos;s heart-rate data and your guide&apos;s weekly note will join it.</p>
      </div>

      <div className="card space-y-6 p-6">
        {BODIES.map((b) => (
          <label key={b.id} className="block">
            <div className="flex justify-between"><span className="font-serif text-xl">{b.name}</span><span className="text-gold">{v[b.id]}</span></div>
            <input type="range" min={1} max={10} value={v[b.id]} onChange={(e) => setV({ ...v, [b.id]: Number(e.target.value) })} className="mt-2 w-full accent-[#c8a45a]" />
          </label>
        ))}
        <div className="flex items-center justify-between">
          <span className="text-sm text-mist">{existing ? `Today: ${attunement(existing)}. Saving again replaces it.` : "Not checked in today."}</span>
          <button onClick={save} className="btn-gold">Save today</button>
        </div>
      </div>

      <div className="card p-6">
        <p className="eyebrow">The last two weeks</p>
        {last.length === 0 ? <p className="mt-4 text-mist">Your curve will appear here.</p> : (
          <div className="mt-6 flex h-40 items-end gap-2">
            {last.map((c) => {
              const s = attunement(c)!;
              return (
                <div key={c.day} className="flex flex-1 flex-col items-center gap-2" title={`${c.day}: ${s}`}>
                  <span className="text-[10px] text-mist">{s}</span>
                  <div className="w-full rounded-t bg-gold/70" style={{ height: `${s}%` }} />
                  <span className="text-[10px] text-mist">{c.day.slice(8)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
