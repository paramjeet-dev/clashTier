"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Trophy } from "@/components/Trophy";
import { useSearchParams } from "next/navigation";
import { getBattles, getGroup, raceSeries, real, tierName } from "@/lib/data/lib.js";
import { BASE, namesFor, useData } from "@/lib/api";
import { RaceChart } from "@/components/RaceChart";
import { HeadToHead } from "@/components/HeadToHead";
import { TierBadge } from "@/components/LeagueIcon";
import { Stat, Note, PlayerLink, Query, Status, Table, Title } from "@/components/ui";

function Group({ season, id, tag }: { season: string; id: string; tag: string }) {
  const { data, error } = useData(`${season}/${id}`, async (m) => {
    const g = await getGroup(BASE, m, season, id);
    return { m, g, battles: g ? await getBattles(BASE, m, season, id).catch(() => null) : null, names: g ? await namesFor(m, g.members.map((x: any) => x.tag)) : {} };
  });
  if (!data) return <Status error={error} />;
  const { g, names, battles } = data;
  if (!g) return <Note>This group is not in the data for that season.</Note>;
  const n = g.members.length, pn = g.pn ?? 0, dn = g.dn ?? 0, num = (v: number | null, d = 2) => (v === null ? "–" : v.toFixed(d));
  const level = g.dz == null ? "–" : g.dz > 1 ? "Very tough" : g.dz > 0.3 ? "Tough" : g.dz > -0.3 ? "Average" : "Gentle";
  return (
    <>
      <Title><TierBadge tier={g.t} size={48} /> {tierName(g.t)} group</Title>
      <Note>Season of {g.season.date}. {g.grp}. {pn ? `Top ${pn} promoted` : "Promotion count unknown"}{dn ? `, bottom ${dn} demoted.` : "."}</Note>
      <div className="my-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat label="Difficulty" value={level} sub={g.gd ? "A group of death" : "compared with this tier"} />
        <Stat label="Average trophies" value={<Trophy n={g.at == null ? null : Math.round(g.at)} />} />
        <Stat label="Promotion line" value={<Trophy n={pn ? g.pl : null} />} sub={pn ? `place ${pn}` : undefined} />
        <Stat label="Demotion line" value={<Trophy n={dn ? g.members[n - dn]?.trophies : null} />} sub={dn ? `place ${n - dn + 1}` : undefined} />
      </div>
      {battles ? <><RaceChart g={g} series={raceSeries(battles)} names={names} /><HeadToHead members={g.members} battles={battles} names={names} start={tag} /></> : <Note>Battle lists aren’t kept for this season.</Note>}
      <div className="mt-6"><Table head={["Player", "Trophies", "Avg stars", "3-star rate"]} rows={g.members.map((x: any) => {
        const three = real(x, "three_star");
        return [
          <span key="p"><span className={x.rank <= pn ? "text-sky" : x.rank > n - dn ? "text-coral" : "text-muted"}>{x.rank <= pn ? "▲" : x.rank > n - dn ? "▼" : ""} {x.rank}. </span><PlayerLink tag={x.tag} name={names[x.tag]} /></span>,
          <Trophy key="tr" n={x.trophies} />, num(real(x, "avg_stars")), three === null ? "–" : `${(100 * three).toFixed(0)}%`,
        ];
      })} /></div>
    </>
  );
}
function View() { const q = useSearchParams(), season = q.get("season"), id = q.get("id"); return season && id ? <Group key={season + id} season={season} id={id} tag={q.get("tag") ? `#${q.get("tag")}` : ""} /> : <Note>Open a group from a player page.</Note>; }
export default function Page() { return <Query><View /></Query>; }
