"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getGroup, getHours, getPlayer, loadManifest, tierName } from "@/lib/data/lib.js";
import { Ladder } from "@/components/Ladder";
import { PlayerStats } from "@/components/PlayerStats";
import { Hours } from "@/components/Hours";
import { SearchBox } from "@/components/SearchBox";
import { ThisWeek } from "@/components/ThisWeek";
import { href, Skeleton, Stat, Status, TierBadge } from "@/components/ui";
import Link from "next/link";
import { movement, TAG, type Season } from "@/lib/types";
import { useLive } from "@/lib/live";
import { Trophy } from "@/components/Trophy";
interface Player { tag: string; name?: string | null; clan?: string | null; seasons: Season[] }

const BASE = process.env.NEXT_PUBLIC_DATA_BASE!;
type State = { player?: Player; hours?: number[]; error?: string };

function PlayerView() {
  const raw = (useSearchParams().get("tag") ?? "").toUpperCase(), tag = TAG.test(raw) ? raw.replace("#", "") : "";
  const live = useLive(tag);
  const [state, setState] = useState<State>({});
  useEffect(() => {
    let live = true;
    setState({});
    if (!tag) return;
    (async () => {
      const manifest = await loadManifest(BASE);
      const player = (await getPlayer(BASE, manifest, tag)) as Player;
      // group zones are only needed where the following week is missing
      await Promise.all(player.seasons.filter((s) => s.grp && s.rank && !player.seasons.some((x) => x.season === s.season + 604800)).map(async (s) => {
        const g = await getGroup(BASE, manifest, s.season, s.grp!).catch(() => null);
        if (g) { s.pn = g.pn; s.dn = g.dn; s.n = g.members.length; }
      }));
      if (live) setState({ player });
      const total = await getHours(BASE, manifest, player.tag).then((h) => h.total, () => []);
      if (live) setState({ player, hours: total });
    })().catch((e) => live && setState((s) => (s.player ? s : { error: String(e.message ?? e) })));
    return () => { live = false; };
  }, [tag]);

  if (!tag) return <SearchBox />;
  if (state.error) return <Status error={state.error} />;
  if (!state.player || state.player.tag.replace("#", "") !== tag) return <Status />;
  const { player, hours } = state;
  const seasons = [...player.seasons].sort((a, b) => a.season - b.season);
  const latest = seasons[seasons.length - 1], ranks = seasons.flatMap((s) => (s.rank ? [s.rank] : []));
  const now = live.data?.player, week = live.data?.week;
  const tier = now?.tier ?? (live.done ? latest?.tier : null), trophies = week ? week.trophies : now ? now.trophies : live.done ? latest?.trophies : null;
  const clanTag = now ? now.clanTag : player.clan;
  const header = (
    <section className="card hero flex flex-wrap items-center gap-5 p-5 sm:p-7">
      {tier ? <TierBadge tier={tier} size={96} /> : <Skeleton className="h-24 w-24" />}
      <div className="mr-auto min-w-0">
        <p className="text-sm text-gold">{tier ? tierName(tier) : "Checking live data…"}</p>
        <h1 className="break-words font-display text-4xl font-bold sm:text-5xl">{now?.name ?? player.name ?? player.tag}</h1>
        <p className="text-muted">{player.tag}{now && <> · <span role="img" aria-label={`Town Hall ${now.townHall}`} title={`Town Hall ${now.townHall}`}>🏰 {now.townHall}</span></>}{clanTag && <> · <Link className="text-sky" href={href("/clan", { tag: clanTag })}>{now?.clanName ?? clanTag}</Link></>}</p>
      </div>
      <div className="text-right">
        <p className="font-display text-5xl font-bold tabular-nums sm:text-6xl"><Trophy n={trophies} /></p>
        <p className="text-sm text-muted">{week ? `Live · rank #${week.rank} of ${week.size}` : now ? "Live · not in a group this week" : live.done && latest ? `Last saved week, ${latest.date}` : ""}</p>
      </div>
    </section>
  );
  if (!seasons.length) return <div className="space-y-4"><SearchBox />{header}<p className="text-muted">No saved seasons for this player. We keep Titan 26 to Electro 33.</p><ThisWeek live={live} tag={tag} /></div>;
  const current = now?.tier && week ? { season: week.season, tier: now.tier } : null;
  const moves = new Map(seasons.map((s) => [s.season, movement(s, seasons, current)]));
  const ups = [...moves.values()].filter((m) => m > 0).length, peakTier = Math.max(...seasons.map((s) => s.tier), tier && tier <= 33 ? tier : 0);
  return (
    <div className="space-y-4">
      <SearchBox />
      {header}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Peak tier" value={tierName(peakTier)} tone="text-gold" />
        <Stat label="Best group rank" value={ranks.length ? `#${Math.min(...ranks)}` : "–"} />
        <Stat label="Promotions" value={ups} tone="text-leaf" sub="in tracked seasons" />
        <Stat label="Seasons" value={seasons.length} sub={`since ${seasons[0].date}`} />
      </div>
      <ThisWeek live={live} tag={tag} />
      <section className="card p-4">
        <h2 className="mb-3 font-display text-2xl font-bold">Career ladder</h2>
        <Ladder seasons={seasons} moves={moves} />
        {seasons.some((s) => s.tier === 33 && (moves.get(s.season) ?? 0) > 0) && <p className="text-sm text-muted">The ▲ at the top means a promotion to Legend III. We don’t track Legend leagues yet.</p>}
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl font-bold">Season by season</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {[...seasons].reverse().map((s) => {
            const dir = moves.get(s.season) ?? 0;
            const move = dir > 0 ? (s.tier === 33 ? "▲ to Legend III" : "▲ promoted") : dir < 0 ? "▼ demoted" : "";
            const tone = dir > 0 ? "border-up" : dir < 0 ? "border-down" : "";
            const body = <><p className="flex justify-between text-xs text-muted">{s.date}<TierBadge tier={s.tier} size={28} /></p><p className="font-display text-xl font-bold">{tierName(s.tier)}</p><p className="text-sm">{s.rank ? `Rank #${s.rank}` : "–"} · <Trophy n={s.trophies} /></p><p className={`min-h-4 text-xs ${dir > 0 ? "text-up" : "text-down"}`}>{move}</p></>;
            return <li key={s.season} className={`card ${tone}`}>{s.grp ? <Link className="block p-3" href={href("/group", { season: s.season, id: s.grp })}>{body}</Link> : <div className="p-3">{body}</div>}</li>;
          })}
        </ul>
      </section>
      <PlayerStats tag={player.tag} seasons={seasons} />
      {hours ? <Hours hours={hours} /> : <Skeleton className="h-40" />}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="text-muted">Loading…</p>}><PlayerView /></Suspense>;
}
