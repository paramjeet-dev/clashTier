"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { getPlayer, loadManifest } from "./data/lib.js";

export const BASE = process.env.NEXT_PUBLIC_DATA_BASE!;
let cached: Promise<any> | undefined;
export const manifest = () => (cached ??= loadManifest(BASE).catch((e) => { cached = undefined; throw e; }));

export function useData<T>(key: string, load: (m: any) => Promise<T>) {
  const [state, set] = useState<{ key?: string; data?: T; error?: string }>({});
  useEffect(() => {
    let live = true;
    manifest().then(load).then((data) => live && set({ key, data }), (e) => live && set({ key, error: String(e.message ?? e) }));
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return state.key === key ? state : {};
}

export async function namesFor(m: any, tags: string[]) {
  const names: Record<string, string> = {};
  await Promise.all(tags.map(async (t) => { const p = await getPlayer(BASE, { ...m, seasons: [], history: [] }, t); if (p.name) names[t] = p.name; }));
  return names;
}
