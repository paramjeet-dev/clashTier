"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getSeasonOverview, tierName } from "@/lib/data/lib.js";
import { BASE, useData } from "@/lib/api";
import { TierBadge } from "@/components/LeagueIcon";
import { href, Note, Query, Status, Table, Title } from "@/components/ui";

const chip = (on: boolean) => `rounded-lg border px-3 py-2 text-sm ${on ? "border-gold text-gold" : "border-line"}`;
const WINDOWS = ["4", "8", "all"];
const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

function View() {
  const q = useSearchParams(), mode = q.get("mode") === "average" ? "average" : "week";
  const span = WINDOWS.includes(q.get("span") ?? "") ? q.get("span")! : "4", id = q.get("id") ?? "";
  const { data, error } = useData(`${mode}-${span}-${id}`, async (m) => {
    const seasons = [...m.seasons].sort((a: any, b: any) => b.id - a.id);
    // Averages use finished weeks only.
    const ended = seasons.filter((s: any) => Date.now() / 1000 >= Number(s.id) + 604800);
    const chosen = id || String((ended[0] ?? seasons[0]).id);
    const picked = mode === "week" ? [{ id: chosen }] : span === "all" ? ended : ended.slice(0, Number(span));
    const all = await Promise.all(picked.map((s: any) => getSeasonOverview(BASE, m, String(s.id))));
    return { seasons, chosen, overviews: all.filter(Boolean) as any[] };
  });
  if (!data) return <Status error={error} />;
  const { seasons, chosen, overviews } = data;
  const tiers = [...new Set(overviews.flatMap((o) => Object.keys(o.tiers)))].sort((a, b) => Number(a) - Number(b));
  const to = (p: object) => href("/cutoffs", { mode, span, id: chosen, ...p });
  // lines = [lowest, lower quartile, median, upper quartile, highest]
  const cell = (tier: string, kind: "promote" | "demote") => {
    const l = overviews.map((o) => o.tiers[tier]?.lines?.[kind]).filter(Boolean) as number[][];
    if (!l.length) return { line: "No data", range: "", weeks: 0 };
    return { line: avg(l.map((x) => x[2])), range: `${avg(l.map((x) => x[1]))} to ${avg(l.map((x) => x[3]))}`, weeks: l.length };
  };
  const row = "my-2 flex flex-wrap gap-2";
  return (
    <>
      <Title>League cutoffs</Title>
      <div className={row}><Link className={chip(mode === "week")} href={to({ mode: "week" })}>By week</Link><Link className={chip(mode === "average")} href={to({ mode: "average" })}>Average</Link></div>
      <div className={row}>{mode === "week"
        ? seasons.map((s: any) => <Link key={s.id} className={chip(String(s.id) === chosen)} href={to({ id: s.id })}>{s.date}</Link>)
        : WINDOWS.map((w) => <Link key={w} className={chip(w === span)} href={to({ span: w })}>{w === "all" ? "All weeks" : `Last ${w} weeks`}</Link>)}</div>
      <Note>{mode === "week" ? "Median line across groups, with the middle half of groups." : `Mean of the weekly medians over ${overviews.length} finished weeks.`}</Note>
      <Table head={["League", "Promotion line", "Promotion range", "Drop line", "Drop range", "Weeks"]} rows={tiers.map((t) => {
        const p = cell(t, "promote"), d = cell(t, "demote");
        return [<span key="t"><TierBadge tier={Number(t)} /> {tierName(Number(t))}</span>, <span key="p" className="text-up">{p.line}</span>, p.range, <span key="d" className="text-down">{d.line}</span>, d.range, Math.max(p.weeks, d.weeks)];
      })} />
    </>
  );
}
export default function Page() { return <Query><View /></Query>; }
