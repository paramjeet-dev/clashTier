"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { H2, Note } from "./ui";

const COLORS = ["gold", "sky", "coral", "leaf", "violet", "ink"].map((c) => `var(--color-${c})`);
export function RaceChart({ g, series, names }: { g: any; series: Map<string, [number, number][]>; names: Record<string, string> }) {
  const [pick, setPick] = useState("");
  const top: string[] = g.members.slice(0, 5).map((x: any) => x.tag), tags = pick && !top.includes(pick) ? [...top, pick] : top;
  const max = Math.max(1, g.pl ?? 0, ...g.members.map((x: any) => x.trophies ?? 0));
  const x = (min: number) => 34 + (Math.min(min, 10080) / 10080) * 560, y = (v: number) => 280 - (v / max) * 268;
  return (
    <>
      <H2>Trophy race</H2>
      <svg viewBox="0 0 600 300" className="w-full" role="img" aria-label="Trophies over the season">
        {[0, Math.round(max / 2), max].map((v) => <text key={v} x="0" y={y(v) + 4} fontSize="11" className="fill-muted">{v}</text>)}
        {[1, 2, 3, 4, 5, 6, 7].map((d) => <text key={d} x={x((d - 0.5) * 1440)} y="298" fontSize="11" textAnchor="middle" className="fill-muted">Day {d}</text>)}
        {g.pn > 0 && g.pl != null && <line x1="34" x2="594" y1={y(g.pl)} y2={y(g.pl)} strokeDasharray="6 5" className="stroke-ink" />}
        {tags.map((t, i) => {
          const pts = series.get(t) ?? [[0, 0]], [lm, lv] = pts[pts.length - 1], final = g.members.find((m: any) => m.tag === t)?.trophies;
          return (
            <g key={t} stroke={COLORS[i]} fill="none" strokeWidth={t === pick ? 4 : 2}>
              <polyline points={pts.map(([a, b]) => `${x(a)},${y(b)}`).join(" ")} />
              {final > lv && <line x1={x(lm)} y1={y(lv)} x2={x(10080)} y2={y(final)} strokeDasharray="3 3" />}
            </g>
          );
        })}
      </svg>
      <p className="flex flex-wrap gap-3 text-sm">{tags.map((t, i) => <span key={t} style={{ color: COLORS[i] }}>● {names[t] ?? t}</span>)}</p>
      <label className="mt-2 block text-sm text-muted">Highlight a player
        <select value={pick} onChange={(e) => setPick(e.target.value)} className="mt-1 block h-11 rounded-lg border border-line bg-panel px-3 text-ink">
          <option value="">Top 5 only</option>{g.members.map((m: any) => <option key={m.tag} value={m.tag}>{m.rank}. {names[m.tag] ?? m.tag}</option>)}
        </select>
      </label>
      <Note>Long dashes: promotion line. Short dashes: the gap between collected battles and the final total.</Note>
    </>
  );
}
