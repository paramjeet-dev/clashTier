"use client";
import { useEffect, useState } from "react";
import { tierName } from "@/lib/data/lib.js";
import { TierBadge } from "./LeagueIcon";
import { Skeleton, Stat } from "./ui";

interface Live { season: number; tier: number; rank: number; size: number; trophies: number; promote: number; demote: number; promoteLine: number | null; demoteLine: number | null; attacks: number; stars: number; triples: number; defenseWins: number; defenses: number; readAt: number }

export function ThisWeek({ tag }: { tag: string }) {
  const [state, set] = useState<{ data?: Live; msg?: string }>({});
  useEffect(() => {
    let live = true;
    fetch(`/api/live/${encodeURIComponent(tag.replace(/^#/, ""))}`)
      .then(async (r) => (r.ok ? { data: (await r.json()) as Live } : { msg: r.status === 404 && r.headers.get("content-type")?.includes("json") ? "Not in a ranked group this week." : "Live data isn’t available right now." }))
      .catch(() => ({ msg: "Live data isn’t available right now." }))
      .then((s) => live && set(s));
    return () => { live = false; };
  }, [tag]);
  const d = state.data;
  if (!d) return state.msg ? <section className="card p-4"><h2 className="font-display text-2xl font-bold">This week</h2><p className="text-muted">{state.msg}</p></section> : <Skeleton className="h-44" />;
  const up = d.promote > 0 && d.rank <= d.promote, down = d.demote > 0 && d.rank > d.size - d.demote;
  const days = Math.max(0, Math.ceil((d.season + 604800 - d.readAt / 1000) / 86400));
  return (
    <section className="card p-4">
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><TierBadge tier={d.tier} /> This week in {tierName(d.tier)}</h2>
      <p className={`mt-1 text-lg ${up ? "text-up" : down ? "text-down" : ""}`}>{up ? "▲ In the promotion zone" : down ? "▼ In the demotion zone" : "Holding position"} · #{d.rank} of {d.size} · {days} day{days === 1 ? "" : "s"} left</p>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat label="Trophies" value={d.trophies} sub={[d.promoteLine != null && `▲ line ${d.promoteLine}`, d.demoteLine != null && `▼ line ${d.demoteLine}`].filter(Boolean).join(" · ")} />
        <Stat label="Attacks" value={d.attacks} sub={d.attacks ? `${(d.stars / d.attacks).toFixed(2)} stars each` : undefined} />
        <Stat label="3-star attacks" value={d.triples} />
        <Stat label="Defenses held" value={`${d.defenseWins}/${d.defenses}`} />
      </div>
      <p className="mt-2 text-xs text-muted">Read from the game at {new Date(d.readAt).toLocaleTimeString()}. Zones are estimates from recent seasons and can change until Monday.</p>
    </section>
  );
}
