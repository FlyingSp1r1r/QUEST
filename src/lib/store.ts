"use client";
// One data layer, two backends: Supabase when configured and signed in,
// otherwise "this device only" mode in localStorage.
import { supabase } from "./supabase";
import { LEVELS, allTasks } from "@/content/quest";

export type Role = "seeker" | "guide" | "admin";
export interface Profile {
  id: string;
  display_name: string;
  role: Role;
  interests: string[];
  sanctum_unlocked: boolean;
}
export interface Completion { quest_id: string; reflection: string | null; completed_at: string }
export interface Seal { level: number; sealed_at: string }
export interface JournalEntry { id: string; kind: "dream" | "reflection" | "gratitude"; body: string; created_at: string }
export interface Checkin { day: string; physical: number; emotional: number; mental: number; spiritual: number }
export interface Key { code: string; redeemed_by: string | null; created_at: string }

export interface QuestState {
  mode: "cloud" | "device";
  profile: Profile;
  completions: Completion[];
  seals: Seal[];
  journal: JournalEntry[];
  checkins: Checkin[];
  keys: Key[];
}

const LS = "quest-state-v1";
const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

function emptyDevice(): QuestState {
  return {
    mode: "device",
    profile: { id: "device", display_name: "Seeker", role: "seeker", interests: [], sanctum_unlocked: false },
    completions: [], seals: [], journal: [], checkins: [], keys: [],
  };
}
function readDevice(): QuestState {
  if (typeof window === "undefined") return emptyDevice();
  try { return { ...emptyDevice(), ...JSON.parse(localStorage.getItem(LS) || "{}"), mode: "device" }; }
  catch { return emptyDevice(); }
}
function writeDevice(s: QuestState) { localStorage.setItem(LS, JSON.stringify(s)); }

export async function currentUserId(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}

export async function loadState(): Promise<QuestState> {
  const sb = supabase();
  const id = await currentUserId();
  if (!sb || !id) return readDevice();
  const [p, c, s, j, k, ky] = await Promise.all([
    sb.from("profiles").select("*").eq("id", id).single(),
    sb.from("quest_completions").select("quest_id,reflection,completed_at").eq("user_id", id),
    sb.from("level_seals").select("level,sealed_at").eq("user_id", id),
    sb.from("journal_entries").select("id,kind,body,created_at").eq("user_id", id).order("created_at", { ascending: false }),
    sb.from("attunement_checkins").select("day,physical,emotional,mental,spiritual").eq("user_id", id).order("day"),
    sb.from("keys").select("code,redeemed_by,created_at").eq("owner_id", id),
  ]);
  return {
    mode: "cloud",
    profile: (p.data as Profile) ?? { id, display_name: "Seeker", role: "seeker", interests: [], sanctum_unlocked: false },
    completions: c.data ?? [], seals: s.data ?? [], journal: j.data ?? [], checkins: k.data ?? [], keys: ky.data ?? [],
  };
}

async function mutate(cloud: (sb: NonNullable<ReturnType<typeof supabase>>, id: string) => PromiseLike<unknown>, device: (s: QuestState) => void) {
  const sb = supabase();
  const id = await currentUserId();
  if (sb && id) {
    const r = (await cloud(sb, id)) as { error?: { message: string } | null } | undefined;
    if (r && r.error) throw new Error(r.error.message);
    return;
  }
  const s = readDevice(); device(s); writeDevice(s);
}

export const actions = {
  setInterests: (interests: string[]) => mutate(
    (sb, id) => sb.from("profiles").update({ interests }).eq("id", id),
    (s) => { s.profile.interests = interests; }),
  setName: (display_name: string) => mutate(
    (sb, id) => sb.from("profiles").update({ display_name }).eq("id", id),
    (s) => { s.profile.display_name = display_name; }),
  completeQuest: (quest_id: string, reflection: string | null) => mutate(
    (sb, id) => sb.from("quest_completions").upsert({ user_id: id, quest_id, reflection }),
    (s) => { if (!s.completions.some((c) => c.quest_id === quest_id)) s.completions.push({ quest_id, reflection, completed_at: now() }); }),
  // In device mode the seeker can simulate a guide's seal, to try the flow.
  demoSeal: (level: number) => mutate(
    async () => ({ error: { message: "Only a guide can open this gate." } }),
    (s) => {
      if (!s.seals.some((x) => x.level === level)) s.seals.push({ level, sealed_at: now() });
      if (level === 9) s.profile.sanctum_unlocked = true;
    }),
  addJournal: (kind: JournalEntry["kind"], body: string) => mutate(
    (sb, id) => sb.from("journal_entries").insert({ user_id: id, kind, body }),
    (s) => { s.journal.unshift({ id: uid(), kind, body, created_at: now() }); }),
  checkin: (c: Checkin) => mutate(
    (sb, id) => sb.from("attunement_checkins").upsert({ user_id: id, ...c }),
    (s) => { s.checkins = [...s.checkins.filter((x) => x.day !== c.day), c].sort((a, b) => a.day.localeCompare(b.day)); }),
  createKey: () => mutate(
    (sb, id) => sb.from("keys").insert({ owner_id: id, code: makeCode() }),
    (s) => { s.keys.push({ code: makeCode(), redeemed_by: null, created_at: now() }); }),
  resetDevice: () => { localStorage.removeItem(LS); },
};

function makeCode() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "KEY-" + Array.from({ length: 6 }, () => a[Math.floor(Math.random() * a.length)]).join("");
}

// ---- derived values ----
export function points(s: QuestState) {
  const done = new Set(s.completions.map((c) => c.quest_id));
  return allTasks.filter((t) => done.has(t.id)).reduce((n, t) => n + t.points, 0);
}

/** The current level: the first level whose gate has not been sealed. */
export function currentLevel(s: QuestState) {
  const sealed = new Set(s.seals.map((x) => x.level));
  for (const l of LEVELS) if (!sealed.has(l.n)) return l.n;
  return 10;
}

export function levelStatus(s: QuestState, n: number): "sealed" | "awaiting-seal" | "open" | "locked" {
  const sealed = new Set(s.seals.map((x) => x.level));
  if (sealed.has(n)) return "sealed";
  const cur = currentLevel(s);
  if (n > cur) return "locked";
  const lvl = LEVELS.find((l) => l.n === n)!;
  const done = new Set(s.completions.map((c) => c.quest_id));
  if (lvl.tasks.length && lvl.tasks.every((t) => done.has(t.id))) return "awaiting-seal";
  return "open";
}

export function streak(s: QuestState) {
  const days = new Set([
    ...s.completions.map((c) => c.completed_at.slice(0, 10)),
    ...s.journal.map((j) => j.created_at.slice(0, 10)),
    ...s.checkins.map((c) => c.day),
  ]);
  let n = 0;
  const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function attunement(c?: Checkin) {
  if (!c) return null;
  return Math.round(((c.physical + c.emotional + c.mental + c.spiritual) / 40) * 100);
}
