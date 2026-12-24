"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getBattles, getGroup, raceSeries, real, tierName } from "@/lib/data/lib.js";
import { BASE, namesFor, useData } from "@/lib/api";
import { RaceChart } from "@/components/RaceChart";
import { Spinner } from "@/components/Spinner";
import { Skeleton, Button, Note, PlayerLink, Query, Status, Table, Title } from "@/components/ui";

function Group({ season, id }: { season: string; id: string }) {
  const { data, error } = useData(`${season}/${id}`, async (m) => {
    const g = await getGroup(BASE, m, season, id);
    return { m, g, names: g ? await namesFor(m, g.members.map((x: any) => x.tag)) : {} };
  });
  const [race, setRace] = useState<{ series?: Map<string, [number, number][]>; msg?: string }>({});
  if (!data) return <Status error={error} />;
  const { m, g, names } = data;
  if (!g) return <Note>This group is not in the data for that season.</Note>;
  const n = g.members.length, pn = g.pn ?? 0, dn = g.dn ?? 0, num = (v: number | null, d = 2) => (v === null ? "–" : v.toFixed(d));
  const show = async () => {
    setRace({ msg: "Loading…" });
    try { const b = await getBattles(BASE, m, season, id); setRace(b ? { series: raceSeries(b) } : { msg: "No battle list for this season." }); }
    catch { setRace({ msg: "Could not load the race. Try again." }); }
  };
  return (
    <>
      <Title>{tierName(g.t)} group</Title>
      <Note>Season of {g.season.date}. {g.grp}. {pn ? `Top ${pn} promoted` : "Promotion count unknown"}{dn ? `, bottom ${dn} demoted.` : "."}</Note>
      {race.series ? <RaceChart g={g} series={race.series} names={names} /> : <><Button onClick={show} disabled={race.msg === "Loading…"}>Show trophy race</Button>{race.msg === "Loading…" ? <div role="status" className="mt-3"><p className="flex items-center gap-2 text-muted"><Spinner /> Rebuilding the race…</p><Skeleton className="mt-2 h-64" /></div> : race.msg && <Note>{race.msg}</Note>}</>}
      <div className="mt-6"><Table head={["Player", "Trophies", "Avg stars", "3-star rate"]} rows={g.members.map((x: any) => {
        const three = real(x, "three_star");
        return [
          <span key="p"><span className={x.rank <= pn ? "text-sky" : x.rank > n - dn ? "text-coral" : "text-muted"}>{x.rank <= pn ? "▲" : x.rank > n - dn ? "▼" : ""} {x.rank}. </span><PlayerLink tag={x.tag} name={names[x.tag]} /></span>,
          x.trophies ?? "–", num(real(x, "avg_stars")), three === null ? "–" : `${(100 * three).toFixed(0)}%`,
        ];
      })} /></div>
    </>
  );
}
function View() { const q = useSearchParams(), season = q.get("season"), id = q.get("id"); return season && id ? <Group key={season + id} season={season} id={id} /> : <Note>Open a group from a player page.</Note>; }
export default function Page() { return <Query><View /></Query>; }
