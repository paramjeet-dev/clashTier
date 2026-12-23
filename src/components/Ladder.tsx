import { tierName } from "@/lib/data/lib.js";
import type { Season } from "@/lib/types";

const WEEK = 604800;
export function Ladder({ seasons }: { seasons: Season[] }) {
  const tiers = seasons.map((s) => s.tier), lo = Math.min(...tiers), hi = Math.max(Math.max(...tiers), lo + 1);
  const first = seasons[0].season, span = Math.max(WEEK, seasons[seasons.length - 1].season - first);
  const x = (s: Season) => 84 + ((s.season - first) / span) * 260, y = (t: number) => 180 - ((t - lo) / (hi - lo)) * 160;
  return (
    <svg viewBox="0 0 350 212" className="w-full" role="img" aria-label="Tier by season">
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((t) => (
        <g key={t}><line x1="72" x2="350" y1={y(t)} y2={y(t)} className="stroke-line" /><text x="0" y={y(t) + 4} fontSize="11" className="fill-muted">{tierName(t)}</text></g>
      ))}
      {/* a missed week breaks the line */}
      {seasons.slice(1).map((s, i) => s.season - seasons[i].season === WEEK && <path key={s.season} d={`M${x(seasons[i])} ${y(seasons[i].tier)}H${x(s)}V${y(s.tier)}`} fill="none" strokeWidth="4" className="stroke-gold" />)}
      {seasons.map((s) => <circle key={s.season} cx={x(s)} cy={y(s.tier)} r="4" className="fill-gold"><title>{`${s.date}: ${tierName(s.tier)}`}</title></circle>)}
      <text x="84" y="208" fontSize="11" className="fill-muted">{seasons[0].date}</text>
      <text x="344" y="208" fontSize="11" textAnchor="end" className="fill-muted">{seasons[seasons.length - 1].date}</text>
    </svg>
  );
}
