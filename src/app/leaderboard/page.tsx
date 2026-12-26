"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getSeasonOverview, tierName } from "@/lib/data/lib.js";
import { BASE, useData } from "@/lib/api";
import { TierBadge } from "@/components/LeagueIcon";
import { Trophy } from "@/components/Trophy";
import { href, Note, PlayerLink, Query, Status, Table, Title } from "@/components/ui";

const METRICS: Record<string, [string, (v: number) => React.ReactNode]> = {
  trophies: ["Trophies", (v) => <Trophy n={v} />], stars: ["Average stars", (v) => (v / 100).toFixed(2)], three: ["3-star rate", (v) => `${(v / 10).toFixed(1)}%`],
  perf: ["Stars vs expected", (v) => (v / 1000).toFixed(3)], def: ["Defense vs expected", (v) => (v / 1000).toFixed(3)],
};
const chip = (on: boolean) => `rounded-lg border px-3 py-2 text-sm ${on ? "border-gold text-gold" : "border-line"}`;

function View() {
  const q = useSearchParams(), id = q.get("id") ?? "", metric = METRICS[q.get("metric") ?? ""] ? q.get("metric")! : "trophies";
  const { data, error } = useData(id, async (m) => {
    const seasons = [...m.seasons].sort((a: any, b: any) => b.id - a.id), chosen = id || String(seasons[0].id);
    return { seasons, chosen, ov: await getSeasonOverview(BASE, m, chosen) };
  });
  if (!data) return <Status error={error} />;
  const { seasons, chosen, ov } = data;
  if (!ov) return <Note>Season not found.</Note>;
  const tiers = Object.keys(ov.tiers), tier = tiers.includes(q.get("tier") ?? "") ? q.get("tier")! : tiers[tiers.length - 1];
  const to = (p: object) => href("/leaderboard", { id: chosen, tier, metric, ...p });
  const row = "my-2 flex flex-wrap gap-2";
  return (
    <>
      <Title>{tierName(Number(tier))} leaderboard</Title>
      <Note>Week of {ov.season.date}</Note>
      <div className={row}>{seasons.map((s: any) => <Link key={s.id} className={chip(String(s.id) === chosen)} href={to({ id: s.id })}>{s.date}</Link>)}</div>
      <div className={row}>{tiers.map((t) => <Link key={t} className={chip(t === tier)} href={to({ tier: t })}><TierBadge tier={Number(t)} /> {tierName(Number(t))}</Link>)}</div>
      <div className={row}>{Object.entries(METRICS).map(([k, v]) => <Link key={k} className={chip(k === metric)} href={to({ metric: k })}>{v[0]}</Link>)}</div>
      <Table head={["Player", METRICS[metric][0], "Group"]} rows={(ov.tiers[tier]?.top?.[metric] ?? []).map((e: any[], i: number) => [
        <span key="p">{i + 1}. <PlayerLink tag={e[0]} name={e[2] ?? undefined} /></span>, METRICS[metric][1](e[1]), <Link key="g" className="text-sky" href={href("/group", { season: chosen, id: e[3] })}>View</Link>,
      ])} />
    </>
  );
}
export default function Page() { return <Query><View /></Query>; }
