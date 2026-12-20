"use client";
import { useState } from "react";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { actions, levelStatus } from "@/lib/store";

const GIFTS = [
  { n: 1, gift: "A private 90-minute session with your Lead Guide" },
  { n: 2, gift: "A month of The Return, free" },
  { n: 3, gift: "Keeper of the Circle: a seat at the yearly gathering in nature, and first access to every new journey" },
];

export default function Circle() {
  const { state, refresh } = useQuest();
  const [copied, setCopied] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!state) return <Loading />;
  // Keys are earned at Level 5 and at the end of the Vessel (Level 9).
  const earned = (["sealed", "awaiting-seal"].includes(levelStatus(state, 5)) || state.seals.some((s) => s.level >= 5) ? 1 : 0)
    + (state.seals.some((s) => s.level === 9) ? 1 : 0);
  const available = earned - state.keys.length;
  const used = state.keys.filter((k) => k.redeemed_by).length;
  const make = async () => { setErr(null); try { await actions.createKey(); refresh(); } catch (e) { setErr((e as Error).message); } };
  const link = (code: string) => `${typeof window !== "undefined" ? location.origin : ""}/login?mode=signup&key=${code}`;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="eyebrow">The Circle of Keys</p>
        <h1 className="mt-2 font-serif text-5xl">Hold a door open for someone you love.</h1>
        <p className="mt-3 text-mist">A Key is a private invitation. You earn one at Level 5 and another at the end of the Vessel. Gifts, never commissions. A Key counts once your friend completes the Mirror.</p>
      </div>
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div><p className="font-serif text-3xl">{Math.max(available, 0)} Key{available === 1 ? "" : "s"} to give</p><p className="text-sm text-mist">{used} used so far</p></div>
          <button onClick={make} disabled={available <= 0} className="btn-gold disabled:opacity-40">Forge a Key</button>
        </div>
        {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
        <div className="mt-6 space-y-2">
          {state.keys.map((k) => (
            <div key={k.code} className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
              <span className="font-mono tracking-widest text-gold">{k.code}</span>
              <span className="text-sm text-mist">{k.redeemed_by ? "Used" : (
                <button className="text-gold" onClick={() => { navigator.clipboard.writeText(link(k.code)); setCopied(k.code); }}>{copied === k.code ? "Link copied" : "Copy invitation link"}</button>
              )}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {GIFTS.map((g) => (
          <div key={g.n} className={`card p-6 ${used >= g.n ? "border-gold/50" : ""}`}>
            <p className="eyebrow">{g.n} Key{g.n > 1 ? "s" : ""}</p>
            <p className="mt-3 font-serif text-xl">{g.gift}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-mist">Your friend receives a welcome gift and a private breathwork session.</p>
    </div>
  );
}
