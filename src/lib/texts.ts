"use client";
import { supabase } from "./supabase";
import { SEED_TEXTS, type Text } from "@/content/library";

export async function listTexts(): Promise<Omit<Text, "body">[]> {
  const sb = supabase();
  const seeds = SEED_TEXTS.map(({ body: _b, ...m }) => m);
  if (!sb) return seeds;
  const { data } = await sb.from("texts").select("slug,title,author,tradition,era,themes").order("title");
  const map = new Map(seeds.map((t) => [t.slug, t]));
  for (const t of data ?? []) map.set(t.slug, t);
  return [...map.values()];
}

export async function getText(slug: string): Promise<Text | null> {
  const sb = supabase();
  if (sb) {
    const { data } = await sb.from("texts").select("*").eq("slug", slug).maybeSingle();
    if (data) return data as Text;
  }
  return SEED_TEXTS.find((t) => t.slug === slug) ?? null;
}
