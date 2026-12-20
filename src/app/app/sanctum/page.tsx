"use client";
import Link from "next/link";
import { useQuest } from "@/lib/useQuest";
import { Loading } from "@/components/Shell";
import { Grain } from "@/components/Grain";

// The Sanctum's content is written separately and is never shown before the Council opens the door.
export default function Sanctum() {
  const { state } = useQuest();
  if (!state) return <Loading />;
  if (!state.profile.sanctum_unlocked) {
    return <div className="py-24 text-center"><p className="font-serif text-3xl">This door is sealed.</p><Link href="/app/quest" className="btn-ghost mt-6">Back to the map</Link></div>;
  }
  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <Grain className="mx-auto h-12 w-12 text-gold" />
      <p className="eyebrow mt-8">The Sanctum</p>
      <h1 className="mt-4 font-serif text-6xl">A door has opened.</h1>
      <p className="mt-6 text-lg leading-8 text-mist">The Council has agreed. What follows is shared with you in person first, then here. Your Lead Guide will reach out to you within a day.</p>
      <p className="mt-10 font-serif text-xl italic text-gold-soft">The Opening · The Return</p>
    </div>
  );
}
