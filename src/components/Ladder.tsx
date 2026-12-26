import { tierName } from "@/lib/data/lib.js";
import { WEEK, type Season } from "@/lib/types";

/** One column per recorded week. Missing weeks become a short labelled break instead of empty space. */
export function Ladder({ seasons, moves }: { seasons: Season[]; moves: Map<number, number> }) {
  const toLegend = (s: Season) => s.tier === 33 && (moves.get(s.season) ?? 0) > 0;
  const tiers = seasons.map((s) => s.tier), out = seasons.filter(toLegend);
  const lo = Math.min(...tiers), hi = Math.max(...tiers, lo + 1, ...(out.length ? [34] : []));
  let col = 0;
  const points = seasons.map((s, i) => {
    const gap = i ? Math.round((s.season - seasons[i - 1].season) / WEEK) - 1 : 0;
    if (i) col += gap > 0 ? 2 : 1;
    return { s, gap, x: 100 + col * 52 };
  });
  const width = 100 + col * 52 + 80, y = (t: number) => 20 + ((hi - t) / (hi - lo)) * 160;
  return (
    <div className="overflow-x-auto">
      <svg width={width} height="215" role="img" aria-label="Tier in each recorded week">
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((t) => <g key={t}><line x1="80" x2={width} y1={y(t)} y2={y(t)} className="stroke-line" /><text x="0" y={y(t) + 4} fontSize="11" className="fill-muted">{tierName(t)}</text></g>)}
        {points.map(({ s, gap, x }, i) => {
          const p = points[i - 1], move = toLegend(s) ? 0 : moves.get(s.season) ?? 0;
          return (
            <g key={s.season}>
              {p && <path d={gap > 0 ? `M${p.x} ${y(p.s.tier)}L${x} ${y(s.tier)}` : `M${p.x} ${y(p.s.tier)}H${x}V${y(s.tier)}`} fill="none" strokeWidth={gap > 0 ? 1.5 : 3} strokeDasharray={gap > 0 ? "3 5" : undefined} className={gap > 0 ? "stroke-muted" : "stroke-accent"} />}
              {gap > 0 && <text x={(p.x + x) / 2} y="196" fontSize="10" textAnchor="middle" className="fill-muted">{gap} wk gap</text>}
              {move ? <text x={x} y={y(s.tier) - 9} fontSize="15" textAnchor="middle" className={move > 0 ? "fill-up" : "fill-down"}>{move > 0 ? "▲" : "▼"}</text> : null}
              <circle cx={x} cy={y(s.tier)} r="5" className="fill-accent"><title>{`${s.date}: ${tierName(s.tier)}${s.rank ? `, rank ${s.rank}` : ""}`}</title></circle>
              <text x={x} y="211" fontSize="10" textAnchor="middle" className="fill-muted">{s.date.slice(5)}</text>
              {toLegend(s) && <text x={x + 14} y={y(34) + 5} fontSize="15" className="fill-up">▲<title>Promoted to Legend III (not tracked)</title></text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
