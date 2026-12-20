"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuest } from "@/lib/useQuest";
import { currentLevel } from "@/lib/store";

type Msg = { role: "user" | "assistant"; content: string };
const PROMPTS = ["What does it mean to become a vessel?", "How do I let go of control?", "What is the one thing the Emerald Tablet speaks of?", "Why does the Quest begin with knowing myself?"];

function Oracle() {
  const params = useSearchParams();
  const { state } = useQuest();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState(params.get("about") ? `What is the heart of "${params.get("about")}"?` : "");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const ask = async (q: string) => {
    if (!q.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/oracle", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next, level: state ? currentLevel(state) : 1 }) });
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      setMsgs([...next, { role: "assistant", content: "The Oracle could not be reached." }]);
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col" style={{ minHeight: "calc(100vh - 140px)" }}>
      <div className="text-center">
        <p className="eyebrow">The Oracle</p>
        <h1 className="mt-2 font-serif text-5xl">Ask, and the Library answers.</h1>
        <p className="mt-3 text-sm text-mist">Every answer is drawn from the texts, with their names. For anything about your health, speak to your Guide.</p>
      </div>
      <div className="flex-1 space-y-6 py-8">
        {msgs.length === 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {PROMPTS.map((p) => <button key={p} onClick={() => ask(p)} className="card p-4 text-left font-serif text-lg italic text-ivory/80 hover:border-gold/50">{p}</button>)}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <div className={`inline-block max-w-[90%] whitespace-pre-wrap text-left ${m.role === "user" ? "rounded-2xl bg-gold/15 px-4 py-3" : "font-serif text-xl leading-relaxed text-ivory/90"}`}>
              {m.content || <span className="italic text-mist">The Oracle is listening…</span>}
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="sticky bottom-4 flex gap-2">
        <input className="input" placeholder="Ask your question…" value={input} onChange={(e) => setInput(e.target.value)} />
        <button disabled={busy} className="btn-gold">Ask</button>
      </form>
    </div>
  );
}

export default function OraclePage() { return <Suspense><Oracle /></Suspense>; }
