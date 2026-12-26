"use client";
import Link from "next/link";
import { tierName } from "@/lib/data/lib.js";
import type { Live } from "@/lib/live";
import { TierBadge } from "./LeagueIcon";
import { Trophy } from "./Trophy";
import { Skeleton, Stat } from "./ui";

const pct = (v: number) => (v > 0 && v < 0.01 ? "<1%" : v < 1 && v > 0.99 ? ">99%" : `${Math.round(v * 100)}%`);
export const Odds = ({ odds }: { odds: { promote: number; demote: number } }) => (
  <p className="mt-3">Estimated chance: <strong className="text-up">▲ promotion {pct(odds.promote)}</strong> · <strong className="text-down">▼ demotion {pct(odds.demote)}</strong></p>
);

export function ThisWeek({ live, tag }: { live: { done: boolean; data?: Live }; tag: string }) {
  if (!live.done) return <Skeleton className="h-44" />;
  const d = live.data?.week;
  if (!d) return <section className="card p-4"><h2 className="font-display text-2xl font-bold">This week</h2><p className="text-muted">{live.data ? "Not in a ranked group this week." : "Live data isn’t available right now."}</p></section>;
  const up = d.promote > 0 && d.rank <= d.promote, down = d.demote > 0 && d.rank > d.size - d.demote;
  const days = Math.max(0, Math.ceil((d.season + 604800 - live.data!.readAt / 1000) / 86400));
  return (
    <section className="card p-4">
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><TierBadge tier={d.tier} /> This week in {tierName(d.tier)}</h2>
      <p className={`mt-1 text-lg ${up ? "text-up" : down ? "text-down" : ""}`}>{up ? "▲ In the promotion zone" : down ? "▼ In the demotion zone" : "Holding position"} · #{d.rank} of {d.size} · {days} day{days === 1 ? "" : "s"} left</p>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat label="Trophies" value={<Trophy n={d.trophies} />} sub={[d.promoteLine != null && `Promotion zone starts at ${d.promoteLine}`, d.demoteLine != null && `demotion zone: ${d.demoteLine} or less`].filter(Boolean).join(" · ")} />
        <Stat label="Attacks" value={d.max ? `${d.attacks}/${d.max}` : d.attacks} sub={d.attacks ? `${(d.stars / d.attacks).toFixed(2)} stars each` : undefined} />
        <Stat label="3-star attacks" value={d.triples} />
        <Stat label="Defenses held" value={`${d.defenseWins}/${d.defenses}`} />
      </div>
      {d.odds && <Odds odds={d.odds} />}
      <Link href={{ pathname: "/week", query: { tag } }} className="mt-3 inline-block min-h-11 rounded-lg bg-accent px-4 py-2.5 font-semibold text-white">Attacks, defenses and armies →</Link>
      <p className="mt-2 text-xs text-muted">Read from the game at {new Date(live.data!.readAt).toLocaleTimeString()}. Zones are estimates from recent seasons and can change until Monday.</p>
    </section>
  );
}
