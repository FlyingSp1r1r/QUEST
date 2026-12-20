"use client";
import { Shell } from "@/components/Shell";
import { useQuest } from "@/lib/useQuest";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { state } = useQuest();
  return <Shell guide={state?.profile.role === "guide" || state?.profile.role === "admin"}>{children}</Shell>;
}
