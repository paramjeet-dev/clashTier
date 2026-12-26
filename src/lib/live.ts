"use client";
import { useEffect, useState } from "react";

export interface Battle { tag: string; name: string; stars: number; pct: number; time: number | null; army: string | null }
export interface Week { max: number | null; odds: { promote: number; demote: number } | null; log: Battle[]; defLog: Battle[]; season: number; tier: number; rank: number; size: number; trophies: number; promote: number; demote: number; promoteLine: number | null; demoteLine: number | null; attacks: number; stars: number; triples: number; defenseWins: number; defenses: number }
export interface Live { player: { name: string; tier: number | null; townHall: number; trophies: number; clanTag: string | null; clanName: string | null }; week: Week | null; readAt: number }

/** state.done is false while loading; data is missing if live data could not be read. */
export function useLive(tag: string) {
  const [state, set] = useState<{ tag?: string; data?: Live }>({});
  useEffect(() => {
    let on = true;
    fetch(`/api/live/${tag}`).then((r) => (r.ok ? (r.json() as Promise<Live>) : undefined)).catch(() => undefined).then((data) => on && set({ tag, data }));
    return () => { on = false; };
  }, [tag]);
  return { done: state.tag === tag, data: state.tag === tag ? state.data : undefined };
}
