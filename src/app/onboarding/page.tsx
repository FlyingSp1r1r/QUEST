"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MODULES } from "@/content/quest";
import { actions } from "@/lib/store";
import { supabaseConfigured } from "@/lib/supabase";
import { Grain } from "@/components/Grain";

export default function Onboarding() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const router = useRouter();
  const m = MODULES[i];
  const done = i >= MODULES.length;

  const choose = (yes: boolean) => {
    if (yes) setPicked((p) => [...p, m.id]);
    setI(i + 1);
  };

  const finish = async (device: boolean) => {
    localStorage.setItem("quest-interests", JSON.stringify(picked));
    if (device) { await actions.setInterests(picked); router.push("/app"); }
    else router.push("/login?mode=signup");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-6 py-10">
      <Link href="/" className="flex items-center gap-2 text-gold"><Grain /><span className="font-serif text-lg text-ivory">The Quest</span></Link>
      <div className="mt-6 flex gap-1">
        {MODULES.map((_, k) => <div key={k} className={`h-0.5 flex-1 rounded ${k < i ? "bg-gold" : "bg-line"}`} />)}
      </div>

      {!done ? (
        <div className="flex flex-1 flex-col justify-center">
          <p className="eyebrow">What calls you · {i + 1} of {MODULES.length}</p>
          <h1 className="mt-4 font-serif text-5xl">{m.name}</h1>
          <p className="mt-5 text-lg leading-8 text-mist">{m.line}</p>
          <div className="mt-10 flex gap-3">
            <button onClick={() => choose(true)} className="btn-gold flex-1">Yes, I want this</button>
            <button onClick={() => choose(false)} className="btn-ghost flex-1">Not now</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center">
          <p className="eyebrow">Your path</p>
          <h1 className="mt-4 font-serif text-5xl">Welcome, seeker.</h1>
          <p className="mt-5 text-mist">You chose: {picked.length ? picked.map((p) => MODULES.find((x) => x.id === p)?.name).join(", ") : "to simply look around"}. Everything stays open to you later.</p>
          <div className="mt-10 flex flex-col gap-3">
            {supabaseConfigured && <button onClick={() => finish(false)} className="btn-gold">Create my private account</button>}
            <button onClick={() => finish(true)} className={supabaseConfigured ? "btn-ghost" : "btn-gold"}>Continue on this device only</button>
          </div>
          <p className="mt-4 text-xs text-mist">On this device only, nothing leaves your browser.</p>
        </div>
      )}
    </div>
  );
}
