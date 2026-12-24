"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getGroup, getHours, getPlayer, loadManifest, tierName } from "@/lib/data/lib.js";
import { Ladder } from "@/components/Ladder";
import { Rivals } from "@/components/Rivals";
import { Hours } from "@/components/Hours";
import { SearchBox } from "@/components/SearchBox";
import { ThisWeek } from "@/components/ThisWeek";
import { href, Skeleton, Stat, Status, TierBadge } from "@/components/ui";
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
      await Promise.all(player.seasons.filter((s) => s.tier === 33 && s.grp && s.rank).map(async (s) => {
        s.pn = await getGroup(BASE, manifest, s.season, s.grp!).then((g) => g?.pn, () => null);
      }));
      if (live) setState({ player });
      const total = await getHours(BASE, manifest, player.tag).then((h) => h.total, () => []);
      if (live) setState({ player, hours: total });
    })().catch((e) => live && setState((s) => (s.player ? s : { error: String(e.message ?? e) })));
    return () => { live = false; };
  }, [tag]);

  if (!tag) return <SearchBox />;
  if (state.error) return <Status error={state.error} />;
  if (!state.player) return <Status />;
  const { player, hours } = state;
  const seasons = [...player.seasons].sort((a, b) => a.season - b.season);
  if (!seasons.length) return <div className="space-y-4"><SearchBox /><p className="text-muted">No saved seasons for {player.tag}. We keep Titan 26 to Electro 33.</p><ThisWeek key={player.tag} tag={player.tag} /></div>;
  const latest = seasons[seasons.length - 1], ranks = seasons.flatMap((s) => (s.rank ? [s.rank] : [])), peak = hours ? Math.max(...hours) : 0;
  const stats = [[tierName(latest.tier), "Latest tier"], [ranks.length ? `#${Math.min(...ranks)}` : "–", "Best group rank"], [String(seasons.length), "Seasons"]];

  const prev = seasons[seasons.length - 2], peakTier = Math.max(...seasons.map((s) => s.tier));
  const ups = seasons.filter((s, i) => (i && s.tier > seasons[i - 1].tier) || promotedOut(s, seasons)).length;
  return (
    <div className="space-y-4">
      <SearchBox />
      <section className="card hero flex flex-wrap items-center gap-6 p-5 sm:p-7">
        <TierBadge tier={latest.tier} size={96} />
        <div className="mr-auto min-w-0">
          <p className="text-sm text-gold">{tierName(latest.tier)}</p>
          <h1 className="break-words font-display text-4xl font-bold sm:text-5xl">{player.name ?? player.tag}</h1>
          <p className="text-muted">{player.tag}{player.clan && <> · <Link className="text-sky" href={href("/clan", { tag: player.clan })}>{player.clan}</Link></>}</p>
        </div>
        <div className="text-right"><p className="font-display text-6xl font-bold tabular-nums">{latest.trophies ?? "–"}</p><p className="text-sm text-muted">trophies, {latest.date}{latest.rank ? ` · rank #${latest.rank}` : ""}</p></div>
      </section>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Peak tier" value={tierName(peakTier)} tone="text-gold" />
        <Stat label="Best group rank" value={ranks.length ? `#${Math.min(...ranks)}` : "–"} />
        <Stat label="Promotions" value={ups} tone="text-leaf" sub="in tracked seasons" />
        <Stat label="Seasons" value={seasons.length} sub={prev ? `since ${seasons[0].date}` : undefined} />
      </div>
      <ThisWeek key={player.tag} tag={player.tag} />
      <section className="card p-4">
        <h2 className="mb-3 font-display text-2xl font-bold">Career ladder</h2>
        <Ladder seasons={seasons} />
        {seasons.some((s) => promotedOut(s, seasons)) && <p className="text-sm text-muted">The ▲ at the top means a promotion to Legend III. We don’t track Legend leagues yet.</p>}
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl font-bold">Season by season</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {[...seasons].reverse().map((s) => {
            const i = seasons.indexOf(s), before = seasons[i - 1], out = promotedOut(s, seasons);
            const dir = out || (before && s.tier > before.tier) ? 1 : before && s.tier < before.tier ? -1 : 0;
            const move = dir > 0 ? (out ? "▲ to Legend III" : "▲ moved up") : dir < 0 ? "▼ moved down" : "";
            const tone = dir > 0 ? "border-up" : dir < 0 ? "border-down" : "";
            const body = <><p className="flex justify-between text-xs text-muted">{s.date}<TierBadge tier={s.tier} size={28} /></p><p className="font-display text-xl font-bold">{tierName(s.tier)}</p><p className="text-sm">{s.rank ? `Rank #${s.rank}` : "–"} · {s.trophies ?? "–"}</p><p className={`min-h-4 text-xs ${dir > 0 ? "text-up" : "text-down"}`}>{move}</p></>;
            return <li key={s.season} className={`card ${tone}`}>{s.grp ? <Link className="block p-3" href={href("/group", { season: s.season, id: s.grp })}>{body}</Link> : <div className="p-3">{body}</div>}</li>;
          })}
        </ul>
      </section>
      {hours ? <Hours hours={hours} /> : <Skeleton className="h-40" />}
      <Rivals key={player.tag} tag={player.tag} seasons={seasons} />
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="text-muted">Loading…</p>}><PlayerView /></Suspense>;
}
