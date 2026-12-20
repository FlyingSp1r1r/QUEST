"use client";
import { useCallback, useEffect, useState } from "react";
import { loadState, type QuestState } from "./store";

export function useQuest() {
  const [state, setState] = useState<QuestState | null>(null);
  const refresh = useCallback(async () => setState(await loadState()), []);
  useEffect(() => { refresh(); }, [refresh]);
  return { state, refresh };
}
