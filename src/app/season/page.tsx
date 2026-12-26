"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { Trophy } from "@/components/Trophy";
import { useSearchParams } from "next/navigation";
import { getSeasonOverview, tierName } from "@/lib/data/lib.js";
import { BASE, useData } from "@/lib/api";
import { TierBadge } from "@/components/LeagueIcon";
import { H2, href, Note, PlayerLink, Query, Status, Table, Title } from "@/components/ui";

const METRICS: Record<string, [string, (v: number) => React.ReactNode]> = {
  stars: ["Average stars", (v) => (v / 100).toFixed(2)], three: ["3-star rate", (v) => `${(v / 10).toFixed(1)}%`],
  perf: ["Stars vs expected", (v) => (v / 1000).toFixed(3)], def: ["Defense vs expected", (v) => (v / 1000).toFixed(3)], trophies: ["Trophies", (v) => <Trophy n={v} />],
};
const chip = (on: boolean) => `rounded-lg border px-3 py-2 text-sm ${on ? "border-gold text-gold" : "border-line"}`;

function Lines({ lines }: { lines?: Record<string, number[]> }) {
  if (!lines) return null;
  return (
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {([["promote", "Promotion line", "bg-leaf"], ["demote", "Drop line", "bg-coral"]] as const).map(([k, label, color]) => {
        if (!lines[k]) return null;
        const [min, q1, mid, q3, max] = lines[k], at = (v: number) => (max > min ? ((v - min) / (max - min)) * 100 : 50);
        return (
          <section key={k} className="card p-4">
            <h2 className="font-semibold uppercase">{label}</h2>
            <p className="mt-2 text-sm text-muted">Usually about</p>
            <p className="font-display text-5xl font-bold"><Trophy n={mid} /></p>
            <p className="text-sm text-muted">Middle half of groups: {q1} to {q3}</p>
            <div className="relative my-3 h-2 rounded bg-line"><div className={`absolute h-2 rounded ${color}`} style={{ left: `${at(q1)}%`, width: `${at(q3) - at(q1)}%` }} /><div className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${at(mid)}%` }} /></div>
            <p className="flex justify-between text-sm text-muted"><span>Lowest {min}</span><span>Highest {max}</span></p>
          </section>
        );
      })}
    </div>
  );
}

function View() {
  const q = useSearchParams(), id = q.get("id") ?? "", metric = METRICS[q.get("metric") ?? ""] ? q.get("metric")! : "stars";
  const { data, error } = useData(id, async (m) => {
    const seasons = [...m.seasons].sort((a: any, b: any) => b.id - a.id), chosen = id || String(seasons[0].id);
    return { seasons, chosen, ov: await getSeasonOverview(BASE, m, chosen) };
  });
  if (!data) return <Status error={error} />;
  const { seasons, chosen, ov } = data;
  if (!ov) return <Note>Season not found.</Note>;
  const tiers = Object.keys(ov.tiers), tier = tiers.includes(q.get("tier") ?? "") ? q.get("tier")! : tiers[tiers.length - 1];
  const to = (p: object) => href("/season", { id: chosen, tier, metric, ...p });
  return (
    <>
      <Title>Season of {ov.season.date}</Title>
      <Note>{ov.season.players.toLocaleString()} players in {ov.season.groups.toLocaleString()} groups.{ov.season.quality === "partial" && " Partial data."}</Note>
      <div className="my-2 flex flex-wrap gap-2">{seasons.map((s: any) => <Link key={s.id} className={chip(String(s.id) === chosen)} href={to({ id: s.id })}>{s.date}</Link>)}</div>
      <div className="my-2 flex flex-wrap gap-2">{tiers.map((t) => <Link key={t} className={chip(t === tier)} href={to({ tier: t })}><TierBadge tier={Number(t)} /> {tierName(Number(t))}</Link>)}</div>
      <div className="my-2 flex flex-wrap gap-2">{Object.entries(METRICS).map(([k, v]) => <Link key={k} className={chip(k === metric)} href={to({ metric: k })}>{v[0]}</Link>)}</div>
      <H2>{tierName(Number(tier))}: where the lines fell</H2>
      <Lines lines={ov.tiers[tier]?.lines} />
      <H2>Top players by {METRICS[metric][0].toLowerCase()}</H2>
      <Table head={["Player", METRICS[metric][0], "Group"]} rows={(ov.tiers[tier]?.top?.[metric] ?? []).map((e: any[], i: number) => [
        <span key="p">{i + 1}. <PlayerLink tag={e[0]} name={e[2] ?? undefined} /></span>, METRICS[metric][1](e[1]), <Link key="g" className="text-sky" href={href("/group", { season: chosen, id: e[3] })}>View</Link>,
      ])} />
    </>
  );
}
export default function Page() { return <Query><View /></Query>; }
