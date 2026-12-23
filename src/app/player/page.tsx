"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getHours, getPlayer, loadManifest, tierName } from "@/lib/data/lib.js";
import { Ladder } from "@/components/Ladder";
import { Rivals } from "@/components/Rivals";
import { href, Status, TierBadge } from "@/components/ui";
import Link from "next/link";
import { promotedOut, type Season } from "@/lib/types";
interface Player { tag: string; name?: string | null; clan?: string | null; seasons: Season[] }

const BASE = process.env.NEXT_PUBLIC_DATA_BASE!;
type State = { player?: Player; hours?: number[]; error?: string };

function PlayerView() {
  const tag = useSearchParams().get("tag") ?? "";
  const [state, setState] = useState<State>({});
  useEffect(() => {
    let live = true;
    setState({});
    if (!tag) return;
    (async () => {
      const manifest = await loadManifest(BASE);
      const player = (await getPlayer(BASE, manifest, tag)) as Player;
      if (live) setState({ player });
      const { total } = await getHours(BASE, manifest, player.tag);
      if (live) setState({ player, hours: total });
    })().catch((e) => live && setState((s) => (s.player ? s : { error: String(e.message ?? e) })));
    return () => { live = false; };
  }, [tag]);

  if (!tag) return <p className="text-muted">Search for a player tag to begin.</p>;
  if (state.error) return <Status error={state.error} />;
  if (!state.player) return <Status />;
  const { player, hours } = state;
  const seasons = [...player.seasons].sort((a, b) => a.season - b.season);
  if (!seasons.length) return <p className="text-muted">No ranked seasons found for {player.tag}. We track Titan I to Electro II.</p>;
  const latest = seasons[seasons.length - 1], ranks = seasons.flatMap((s) => (s.rank ? [s.rank] : [])), peak = hours ? Math.max(...hours) : 0;
  const stats = [[tierName(latest.tier), "Latest tier"], [ranks.length ? `#${Math.min(...ranks)}` : "–", "Best group rank"], [String(seasons.length), "Seasons"]];

  return (
    <>
      <h1 className="font-display text-5xl font-bold">{player.name ?? player.tag}</h1>
      <p className="text-muted">{player.tag}{player.clan && <> in <Link className="text-sky" href={href("/clan", { tag: player.clan })}>{player.clan}</Link></>}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section>
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg bg-line">
            {stats.map(([v, k]) => <div key={k} className="flex flex-col-reverse bg-panel p-3"><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-3xl font-bold">{v}</dd></div>)}
          </dl>
          <h2 className="mb-3 mt-6 font-display text-2xl font-bold">Career ladder</h2>
          <Ladder seasons={seasons} />
          {seasons.some((s) => promotedOut(s, seasons)) && <p className="mt-2 text-sm text-muted">Dashed line: promoted to Legend III. We don’t track Legend leagues yet.</p>}
        </section>
        <section>
          <h2 className="mb-3 font-display text-2xl font-bold">Season by season</h2>
          <table className="w-full tabular-nums">
            <thead className="text-sm text-muted"><tr><th className="text-left">Season</th><th className="text-right">Tier</th><th className="text-right">Rank</th><th className="text-right">Trophies</th></tr></thead>
            <tbody>{[...seasons].reverse().map((s) => (
              <tr key={s.season} className="border-t border-line"><td className="py-2">{s.grp ? <Link className="text-sky" href={href("/group", { season: s.season, id: s.grp })}>{s.date}</Link> : s.date}</td><td className="whitespace-nowrap py-2 text-right"><TierBadge tier={s.tier} /> {tierName(s.tier)}{promotedOut(s, seasons) && <span className="block text-xs text-gold">▲ to Legend III</span>}</td><td className="text-right">{s.rank ?? "–"}</td><td className="text-right">{s.trophies ?? "–"}</td></tr>
            ))}</tbody>
          </table>
          {peak > 0 && <>
            <h2 className="mb-3 mt-6 font-display text-2xl font-bold">Attacks by hour (UTC)</h2>
            <div className="flex h-24 items-end gap-1">{hours!.map((n, h) => <div key={h} title={`${h}:00 UTC: ${n}`} className="flex-1 rounded-sm bg-gold" style={{ height: `${Math.max(2, (n / peak) * 100)}%` }} />)}</div>
          </>}
        <Rivals key={player.tag} tag={player.tag} seasons={seasons} />
        </section>
      </div>
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="text-muted">Loading…</p>}><PlayerView /></Suspense>;
}
