"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getClan, tierName } from "@/lib/data/lib.js";
import { BASE, useData } from "@/lib/api";
import { href, TierBadge, Note, PlayerLink, Query, Status, Table, Title } from "@/components/ui";

function View() {
  const q = useSearchParams(), tag = q.get("tag"), season = q.get("season") ?? undefined;
  const { data, error } = useData(`${tag}/${season}`, async (m) => ({ c: tag ? await getClan(BASE, m, tag, season) : null }));
  if (!tag) return <Note>Open a clan from a player page.</Note>;
  if (!data) return <Status error={error} />;
  const c = data.c;
  if (!c) return <Note>Clan data has not been published yet.</Note>;
  return (
    <>
      <Title>{c.name ?? c.tag}</Title>
      <Note>{c.tag}. {c.members.length} tracked players.</Note>
      <p className="my-3 flex flex-wrap gap-3">{c.seasons.map((s: any) => <Link key={s.id} className={s.id === c.season.id ? "font-semibold text-gold" : "text-sky"} href={href("/clan", { tag: c.tag, season: s.id })}>{s.date}</Link>)}</p>
      <Table head={["Player", "Tier", "Trophies", "Group"]} rows={c.members.map((x: any) => [<PlayerLink key="p" tag={x.tag} name={x.name} />, <span key="t"><TierBadge tier={x.tier} /> {tierName(x.tier)}</span>, x.trophies ?? "–", <Link key="g" className="text-sky" href={href("/group", { season: c.season.id, id: x.grp })}>View</Link>])} />
    </>
  );
}
export default function Page() { return <Query><View /></Query>; }
