"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Shell, Loading } from "@/components/Shell";
import { supabase } from "@/lib/supabase";
import { currentUserId, levelStatus, points, streak, type QuestState, type Profile } from "@/lib/store";
import { LEVELS } from "@/content/quest";

type Row = { profile: Profile; state: QuestState; last: string | null };

type Request = { id: string; created_at: string; want: string; name: string; contact: string; heard_from: string; friend: string | null; why: string; brings: string | null };

export default function Guide() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [denied, setDenied] = useState<string | null>(null);
  const [me, setMe] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = supabase();
    const id = await currentUserId();
    if (!sb || !id) { setDenied("The Guide dashboard needs an account. Sign in as a guide."); return; }
    setMe(id);
    const { data: meP } = await sb.from("profiles").select("role").eq("id", id).single();
    if (!meP || !["guide", "admin"].includes(meP.role)) { setDenied("This space is for guides."); return; }
    const [p, c, s, k, r] = await Promise.all([
      sb.from("profiles").select("*").eq("role", "seeker").order("created_at"),
      sb.from("quest_completions").select("user_id,quest_id,reflection,completed_at"),
      sb.from("level_seals").select("user_id,level,sealed_at"),
      sb.from("attunement_checkins").select("user_id,day,physical,emotional,mental,spiritual").order("day"),
      sb.from("requests").select("id,created_at,want,name,contact,heard_from,friend,why,brings").is("answered_at", null).order("created_at"),
    ]);
    setRequests(r.data ?? []);
    setRows((p.data ?? []).map((profile: Profile) => {
      const completions = (c.data ?? []).filter((x) => x.user_id === profile.id);
      const state: QuestState = {
        mode: "cloud", profile, completions,
        seals: (s.data ?? []).filter((x) => x.user_id === profile.id),
        checkins: (k.data ?? []).filter((x) => x.user_id === profile.id),
        journal: [], keys: [],
      };
      const last = completions.map((x) => x.completed_at).sort().at(-1) ?? null;
      return { profile, state, last };
    }));
  }, []);
  useEffect(() => { load(); }, [load]);

  const seal = async (userId: string, level: number) => {
    const sb = supabase();
    if (!sb || !me) return;
    const { error } = await sb.from("level_seals").insert({ user_id: userId, level, sealed_by: me });
    if (error) alert(error.message); else load();
  };

  const answered = async (id: string) => {
    const { error } = (await supabase()?.from("requests").update({ answered_at: new Date().toISOString() }).eq("id", id)) ?? {};
    if (error) alert(error.message); else load();
  };

  return (
    <Shell guide>
      <div className="space-y-8">
        <div>
          <p className="eyebrow">Guide</p>
          <h1 className="mt-2 font-serif text-5xl">Your seekers</h1>
        </div>
        {denied ? <div className="card p-8 text-center text-mist">{denied} <Link href="/login" className="text-gold">Sign in</Link></div> : !rows ? <Loading /> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-widest text-mist">
                <tr><th className="p-4">Seeker</th><th>Level</th><th>Light</th><th>Streak</th><th>Last active</th><th>Gate</th></tr>
              </thead>
              <tbody>
                {rows.map(({ profile, state, last }) => {
                  const cur = LEVELS.find((l) => !state.seals.some((s) => s.level === l.n))?.n ?? 10;
                  const st = levelStatus(state, cur);
                  const quiet = last && Date.now() - new Date(last).getTime() > 5 * 864e5;
                  return (
                    <tr key={profile.id} className="border-b border-line/60">
                      <td className="p-4 font-serif text-lg">{profile.display_name}</td>
                      <td>{cur} · {LEVELS.find((l) => l.n === cur)!.title}</td>
                      <td>{points(state)}</td>
                      <td>{streak(state)}</td>
                      <td className={quiet ? "text-gold-soft" : "text-mist"}>{last ? new Date(last).toLocaleDateString() : "—"}{quiet ? " · send a nudge" : ""}</td>
                      <td className="pr-4">
                        {st === "awaiting-seal" || cur === 9 && st !== "open" || cur === 10 ? (
                          cur === 10 ? <span className="text-mist">Sanctum {profile.sanctum_unlocked ? "open" : "sealed"}</span> :
                          <button onClick={() => seal(profile.id, cur)} className="btn-gold py-1.5">Open gate {cur}</button>
                        ) : <span className="text-mist">In progress</span>}
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-mist">No seekers yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {rows && requests.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-serif text-3xl">At the door</h2>
            {requests.map((q) => (
              <div key={q.id} className="card space-y-2 p-6">
                <p className="text-xs uppercase tracking-widest text-mist">{q.want} · {new Date(q.created_at).toLocaleDateString()}</p>
                <p className="font-serif text-2xl">{q.name}</p>
                <p className="text-sm text-mist">{q.contact} · {q.heard_from === "friend" ? `Friend: ${q.friend ?? "not named"}` : q.heard_from === "met" ? "Has met Victor" : "Found the site alone"}</p>
                <p className="whitespace-pre-wrap">{q.why}</p>
                {q.brings && <p className="text-sm text-mist">{q.brings}</p>}
                <button onClick={() => answered(q.id)} className="btn-gold py-1.5">Mark as answered</button>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-mist">Journals stay private: guides never see them. Gates for levels 9 and 10 are opened only after the Council call.</p>
      </div>
    </Shell>
  );
}
