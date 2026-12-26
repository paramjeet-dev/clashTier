"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useState } from "react";
import { real } from "@/lib/data/lib.js";
import { href, Stat } from "./ui";

export function PlayerStats({ tag, seasons }: { tag: string; seasons: any[] }) {
  const rated = seasons.filter((s) => s.pct_trophies != null).reverse(); // newest first
  const [pick, setPick] = useState(0);
  const s = rated[pick];
  if (!s) return null;
  const v = (k: string) => real(s, k) as number | null, pc = (x: number | null) => (x === null ? "–" : `${Math.round(100 * x)}%`);
  const all = rated.map((r) => r.pct_trophies), mean = all.reduce((a, b) => a + b, 0) / all.length;
  const spread = Math.sqrt(all.reduce((a, b) => a + (b - mean) ** 2, 0) / all.length);
  const perf = v("perf"), sos = s.sos_delta as number | null;
  return (
    <section className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">How you compare</h2>
        <select aria-label="Season" value={pick} onChange={(e) => setPick(Number(e.target.value))} className="h-11 rounded-lg border border-line bg-bg px-3">
          {rated.map((r, i) => <option key={r.season} value={i}>{r.date}</option>)}
        </select>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat label="Placement" value={`${s.pct_trophies}%`} sub="of your tier you outscored" />
        <Stat label="Consistency" value={rated.length < 3 ? "–" : spread < 15 ? "Steady" : spread < 28 ? "Mixed" : "Streaky"} sub={rated.length < 3 ? "needs 3 seasons" : `average ${Math.round(mean)}% over ${rated.length} seasons`} />
        <Stat label="Schedule" value={sos == null ? "–" : sos > 0 ? "Tougher" : "Easier"} sub={s.opp_trophies != null ? `opponents averaged ${s.opp_trophies} trophies` : "than a random draw"} />
        <Stat label="Stars vs expected" value={perf === null ? "–" : `${perf > 0 ? "+" : ""}${perf.toFixed(2)}`} tone={perf === null ? "" : perf >= 0 ? "text-up" : "text-down"} sub="per attack" />
        <Stat label="3-star rate" value={pc(v("three_star"))} />
        <Stat label="Average stars" value={v("avg_stars")?.toFixed(2) ?? "–"} />
        <Stat label="Defenses held" value={pc(v("def_hold"))} />
        <Stat label="Stars given up" value={v("def_conceded")?.toFixed(2) ?? "–"} sub="per defense" />
      </div>
      {s.grp && <p className="mt-3"><Link className="text-sky" href={href("/group", { season: s.season, id: s.grp, tag: tag.replace("#", "") })}>Who you hit, and who broke you that week →</Link></p>}
    </section>
  );
}
