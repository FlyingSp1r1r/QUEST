"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { actions } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { MODULES } from "@/content/quest";

export default function Settings() {
  const { state, refresh } = useQuest();
  const [name, setName] = useState<string | null>(null);
  const router = useRouter();
  if (!state) return <Loading />;
  const toggle = async (id: string) => {
    const has = state.profile.interests.includes(id);
    await actions.setInterests(has ? state.profile.interests.filter((x) => x !== id) : [...state.profile.interests, id]);
    refresh();
  };
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="font-serif text-5xl">Settings</h1>
      <div className="card space-y-3 p-6">
        <p className="eyebrow">Your name</p>
        <div className="flex gap-2">
          <input className="input" value={name ?? state.profile.display_name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-gold" onClick={async () => { if (name) { await actions.setName(name); refresh(); } }}>Save</button>
        </div>
      </div>
      <div className="card space-y-3 p-6">
        <p className="eyebrow">What calls you</p>
        {MODULES.map((m) => (
          <label key={m.id} className="flex items-center gap-3">
            <input type="checkbox" checked={state.profile.interests.includes(m.id)} onChange={() => toggle(m.id)} className="accent-[#c8a45a]" />
            <span>{m.name}</span>
          </label>
        ))}
      </div>
      <div className="card space-y-3 p-6">
        <p className="eyebrow">Account</p>
        {state.mode === "cloud" ? (
          <button className="btn-ghost" onClick={async () => { await supabase()?.auth.signOut(); router.push("/"); }}>Sign out</button>
        ) : (
          <>
            <p className="text-sm text-mist">You are on this device only.</p>
            <button className="btn-ghost" onClick={() => { actions.resetDevice(); router.push("/"); }}>Erase everything on this device</button>
          </>
        )}
      </div>
    </div>
  );
}
