import Link from "next/link";
import { Grain } from "@/components/Grain";
import { STAGES } from "@/content/quest";

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-6">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2 text-gold"><Grain /><span className="font-serif text-xl text-ivory">Sacred Tierra</span></div>
        <Link href="/login" className="text-sm text-mist hover:text-ivory">Sign in</Link>
      </header>

      <section className="py-20 text-center md:py-28">
        <p className="eyebrow">The Quest</p>
        <h1 className="mx-auto mt-6 max-w-3xl font-serif text-5xl leading-tight md:text-7xl">
          You did everything they said would make you happy.
        </h1>
        <p className="mx-auto mt-8 max-w-xl text-lg leading-8 text-mist">
          The house, the success, the nights that went on too long. And still, something is missing.
          The Quest is a guided journey of preparation with physicians, therapists and two Lead Guides beside you.
        </p>
        <p className="mt-6 font-serif text-2xl italic text-gold-soft">From everything, to what matters.</p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/onboarding" className="btn-gold">Begin the Quest</Link>
          <Link href="/login" className="btn-ghost">I have a Key</Link>
        </div>
      </section>

      <section className="grid gap-4 pb-20 md:grid-cols-4">
        {STAGES.map((s, i) => (
          <div key={s.id} className={`card p-6 ${s.id === "door" ? "border-gold/30" : ""}`}>
            <p className="eyebrow">{s.id === "door" ? "Sealed" : `Stage ${i + 1}`}</p>
            <h3 className="mt-3 font-serif text-2xl">{s.name}</h3>
            <p className="mt-2 text-sm text-mist">{s.line}</p>
            <p className="mt-4 text-xs text-mist">{s.id === "door" ? "Level 10" : `Levels ${s.levels[0]}–${s.levels.at(-1)}`}</p>
          </div>
        ))}
      </section>

      <section className="card mb-20 grid gap-8 p-10 md:grid-cols-3">
        <div><p className="eyebrow">Lighter</p><p className="mt-3 text-mist">Clear the body, the attention and the old stories, with medical care at every step.</p></div>
        <div><p className="eyebrow">Stronger</p><p className="mt-3 text-mist">Build a nervous system that can stay present when life, or the work, grows intense.</p></div>
        <div><p className="eyebrow">Open</p><p className="mt-3 text-mist">Points move you forward. People open the gates. Nothing is rushed.</p></div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-mist">
        Sacred Tierra · Confidential by design · The Quest is a preparation programme and does not replace medical care.
      </footer>
    </div>
  );
}
