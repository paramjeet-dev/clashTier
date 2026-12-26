"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getClan, tierName } from "@/lib/data/lib.js";
import { BASE, useData } from "@/lib/api";
import { TierBadge } from "@/components/LeagueIcon";
import { Trophy } from "@/components/Trophy";
import { H2, href, Note, PlayerLink, Query, Stat, Status, Table, Title } from "@/components/ui";

const total = (m: any[]) => m.reduce((a, x) => a + (x.trophies ?? 0), 0);

function View() {
  const q = useSearchParams(), tag = q.get("tag"), season = q.get("season") ?? undefined;
  const { data, error } = useData(`${tag}/${season}`, async (m) => ({
    c: tag ? await getClan(BASE, m, tag, season) : null,
    trend: tag ? await Promise.all((m.clans ?? []).map((s: any) => getClan(BASE, m, tag, s.id))) : [],
  }));
  if (!tag) return <Note>Open a clan from a player page.</Note>;
  if (!data) return <Status error={error} />;
  const c = data.c;
  if (!c) return <Note>Clan data has not been published yet.</Note>;
  const sum = total(c.members), rows = [...c.members].sort((a: any, b: any) => (b.trophies ?? 0) - (a.trophies ?? 0));
  const trend = data.trend.map((t: any) => ({ s: t.season, n: t.members.length, sum: total(t.members) })).sort((a: any, b: any) => b.s.id - a.s.id);
  const best = Math.max(1, ...trend.map((t: any) => t.sum));
  return (
    <>
      <Title>{c.name ?? c.tag}</Title>
      <Note>{c.tag} · members are those who were in the clan that week.</Note>
      <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Ranked players" value={c.members.length} sub={c.season.date} />
        <Stat label="Total trophies" value={<Trophy n={sum} />} />
        <Stat label="Highest tier" value={c.members.length ? tierName(Math.max(...c.members.map((x: any) => x.tier))) : "–"} />
      </div>
      <H2>Strength over time</H2>
      <div className="card space-y-2 p-4">{trend.map((t: any) => (
        <Link key={t.s.id} href={href("/clan", { tag: c.tag, season: t.s.id })} className="flex items-center gap-3">
          <span className={`w-24 shrink-0 text-sm ${t.s.id === c.season.id ? "text-gold" : "text-muted"}`}>{t.s.date}</span>
          <span className="h-3 flex-1 rounded bg-line"><span className="block h-3 rounded bg-accent" style={{ width: `${(100 * t.sum) / best}%` }} /></span>
          <span className="w-36 shrink-0 text-right text-sm"><Trophy n={t.sum} /> · {t.n}p</span>
        </Link>
      ))}</div>
      <H2>Who contributed</H2>
      <Table head={["Player", "Tier", "Trophies", "Share", "Group"]} rows={rows.map((x: any) => [
        <PlayerLink key="p" tag={x.tag.replace("#", "")} name={x.name} />,
        <span key="t"><TierBadge tier={x.tier} /> {tierName(x.tier)}</span>, <Trophy key="tr" n={x.trophies} />,
        sum ? `${((100 * (x.trophies ?? 0)) / sum).toFixed(1)}%` : "–",
        <Link key="g" className="text-sky" href={href("/group", { season: c.season.id, id: x.grp, tag: x.tag.replace("#", "") })}>View</Link>,
      ])} />
    </>
  );
}
export default function Page() { return <Query><View /></Query>; }
