"use client";
import Link from "next/link";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { attunement, currentLevel, points, streak } from "@/lib/store";
import { LEVELS, STAGES } from "@/content/quest";
import { SEED_TEXTS } from "@/content/library";

export default function Today() {
  const { state } = useQuest();
  if (!state) return <Loading />;
  const lvl = LEVELS.find((l) => l.n === currentLevel(state))!;
  const stage = STAGES.find((s) => s.id === lvl.stage)!;
  const done = new Set(state.completions.map((c) => c.quest_id));
  const next = lvl.tasks.find((t) => !done.has(t.id));
  const today = new Date().toISOString().slice(0, 10);
  const checkin = state.checkins.find((c) => c.day === today);
  const lastScore = attunement(state.checkins.at(-1));
  const daily = SEED_TEXTS[new Date().getDate() % SEED_TEXTS.length];
  const line = daily.body.split(/\n\s*\n/).find((p) => p.length > 40 && p.length < 260) ?? daily.body.slice(0, 200);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-2 font-serif text-5xl">Good to see you, {state.profile.display_name}.</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Level" value={`${lvl.n}`} sub={lvl.title} />
        <Stat label="Stage" value={stage.name.replace("The ", "")} sub={stage.line} />
        <Stat label="Light" value={points(state).toLocaleString()} sub="points earned" />
        <Stat label="Streak" value={`${streak(state)}`} sub="days in a row" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link href={`/app/quest/${lvl.n}`} className="card group p-6 md:col-span-2 hover:border-gold/50">
          <p className="eyebrow">Today&apos;s descent</p>
          {next ? (
            <>
              <h2 className="mt-3 font-serif text-3xl group-hover:text-gold-soft">{next.title}</h2>
              <p className="mt-2 text-mist">{next.description}</p>
              <p className="mt-4 text-sm text-gold">+{next.points} light · {next.body} body</p>
            </>
          ) : lvl.n === 10 ? (
            <h2 className="mt-3 font-serif text-3xl">The door is sealed. Wait for the Council.</h2>
          ) : (
            <><h2 className="mt-3 font-serif text-3xl">Level complete.</h2><p className="mt-2 text-mist">Your {lvl.sealedBy.replace("Your ", "").toLowerCase()} will open the gate to the next level.</p></>
          )}
        </Link>
        <Link href="/app/attunement" className="card p-6 hover:border-gold/50">
          <p className="eyebrow">Attunement</p>
          <p className="mt-3 font-serif text-5xl">{lastScore ?? "—"}</p>
          <p className="mt-2 text-sm text-mist">{checkin ? "Checked in today." : "How are your Four Bodies today?"}</p>
        </Link>
      </div>

      <Link href={`/app/library/${daily.slug}`} className="card block p-8 hover:border-gold/50">
        <p className="eyebrow">A line for today</p>
        <blockquote className="mt-4 font-serif text-2xl italic leading-relaxed text-ivory/90">“{line}”</blockquote>
        <p className="mt-4 text-sm text-mist">{daily.title} · {daily.author}</p>
      </Link>

      {state.mode === "device" && (
        <p className="text-center text-xs text-mist">You are on this device only. Your progress lives in this browser.</p>
      )}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-serif text-4xl">{value}</p>
      <p className="mt-1 truncate text-xs text-mist">{sub}</p>
    </div>
  );
}
