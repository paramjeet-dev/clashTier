"use client";
import { useState } from "react";
import { tierName } from "@/lib/data/lib.js";

const ASSETS = "https://assets.clashk.ing/leagues/league-tier";
const file = (t: number) => (t >= 34 ? "legend_league_3" : `${t <= 27 ? "titan" : t <= 30 ? "dragon" : "electro"}_league_${t}`);

export function TierBadge({ tier, size = 24 }: { tier: number; size?: number }) {
  const [failed, setFailed] = useState<number>();
  if (failed === tier) return <span className="inline-grid place-items-center rounded-full border border-line align-middle text-xs" style={{ width: size, height: size }}>{tier}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${ASSETS}/${file(tier)}.png`} alt={tierName(tier)} width={size} height={size} className="inline-block shrink-0 object-contain align-middle" onError={() => setFailed(tier)} />;
}
