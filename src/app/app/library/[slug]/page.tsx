"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getText } from "@/lib/texts";
import { Loading } from "@/components/Shell";
import type { Text } from "@/content/library";

export default function Reader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [t, setT] = useState<Text | null | undefined>(undefined);
  useEffect(() => { getText(slug).then(setT); }, [slug]);
  if (t === undefined) return <Loading />;
  if (!t) return <p className="text-mist">This text is not in the Library.</p>;
  return (
    <article className="mx-auto max-w-2xl">
      <Link href="/app/library" className="text-sm text-mist hover:text-gold">← The Library</Link>
      <header className="my-10 text-center">
        <p className="eyebrow">{t.tradition}</p>
        <h1 className="mt-4 font-serif text-5xl leading-tight">{t.title}</h1>
        <p className="mt-3 text-mist">{t.author}</p>
        <p className="mt-1 text-xs text-mist">{t.era}</p>
      </header>
      <div className="reader font-serif text-ivory/90">
        {t.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="mt-12 flex justify-center">
        <Link href={`/app/oracle?about=${encodeURIComponent(t.title)}`} className="btn-ghost">Ask the Oracle about this text</Link>
      </div>
    </article>
  );
}
