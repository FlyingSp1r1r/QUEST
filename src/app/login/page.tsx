"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { actions } from "@/lib/store";
import { Grain } from "@/components/Grain";

function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [key, setKey] = useState(params.get("key") ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const afterAuth = async () => {
    const interests = JSON.parse(localStorage.getItem("quest-interests") || "[]");
    if (interests.length) await actions.setInterests(interests).catch(() => {});
    router.push("/app");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabase();
    if (!sb) return;
    setBusy(true); setMsg(null);
    if (mode === "signup") {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { display_name: name || undefined, key: key || undefined }, emailRedirectTo: `${location.origin}/app` } });
      if (error) setMsg(error.message);
      else if (data.session) await afterAuth();
      else setMsg("Check your inbox to confirm your email, then come back to sign in.");
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message); else await afterAuth();
    }
    setBusy(false);
  };

  const magic = async () => {
    const sb = supabase();
    if (!sb || !email) { setMsg("Enter your email first."); return; }
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/app` } });
    setMsg(error ? error.message : "A sign-in link is on its way to your inbox.");
  };

  if (!supabaseConfigured) {
    return (
      <div className="card p-8 text-center">
        <p className="text-mist">Accounts are not connected yet. You can walk the Quest on this device.</p>
        <Link href="/onboarding" className="btn-gold mt-6">Begin on this device</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-8">
      <h1 className="font-serif text-4xl">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      {mode === "signup" && <input className="input" placeholder="Your first name" value={name} onChange={(e) => setName(e.target.value)} />}
      <input className="input" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" required minLength={8} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {mode === "signup" && <input className="input" placeholder="Key (if someone invited you)" value={key} onChange={(e) => setKey(e.target.value.toUpperCase())} />}
      <button disabled={busy} className="btn-gold w-full">{busy ? "…" : mode === "signup" ? "Create account" : "Sign in"}</button>
      {mode === "signin" && <button type="button" onClick={magic} className="btn-ghost w-full">Email me a sign-in link</button>}
      {msg && <p className="text-sm text-gold-soft">{msg}</p>}
      <p className="text-center text-sm text-mist">
        {mode === "signup" ? "Already on the Quest? " : "New here? "}
        <button type="button" className="text-gold" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Sign in" : "Create an account"}</button>
      </p>
    </form>
  );
}

export default function Login() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="mb-8 flex items-center justify-center gap-2 text-gold"><Grain /><span className="font-serif text-xl text-ivory">The Quest</span></Link>
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
