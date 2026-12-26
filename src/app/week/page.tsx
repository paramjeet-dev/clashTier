"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Odds } from "@/components/ThisWeek";
import { H2, href, Note, PlayerLink, Query, Stat, Status, Table, Title } from "@/components/ui";
import { useLive, type Battle } from "@/lib/live";
import { TAG } from "@/lib/types";

function Battles({ rows, army }: { rows: Battle[]; army?: boolean }) {
  if (!rows.length) return <Note>None yet this week.</Note>;
  const sorted = [...rows].sort((a, b) => (b.time ?? 0) - (a.time ?? 0));
  return <Table head={["Opponent", "Stars", "Destruction", "When", ...(army ? ["Army"] : [])]} rows={sorted.map((b) => [
    <PlayerLink key="p" tag={b.tag.replace("#", "")} name={b.name} />, <span key="s" className="text-gold">{"★".repeat(b.stars)}{"☆".repeat(3 - b.stars)}</span>, `${b.pct}%`,
    b.time ? new Date(b.time).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }) : "–",
    ...(army ? [b.army ? <a key="a" className="text-sky" href={`https://link.clashofclans.com/en?action=CopyArmy&army=${encodeURIComponent(b.army)}`} target="_blank" rel="noreferrer">Open in game</a> : "–"] : []),
  ])} />;
}

function Week({ tag }: { tag: string }) {
  const live = useLive(tag);
  if (!live.done) return <Status />;
  const w = live.data?.week;
  if (!w) return <Note>No live week to show for #{tag}. <Link className="text-sky" href={href("/player", { tag })}>Back to the player</Link></Note>;
  const rate = (r: Battle[], f: (b: Battle) => boolean) => (r.length ? `${Math.round((100 * r.filter(f).length) / r.length)}%` : "–");
  return (
    <>
      <Link className="text-sky" href={href("/player", { tag })}>← {live.data!.player.name}</Link>
      <Title>This week</Title>
      <Note>Rank #{w.rank} of {w.size}</Note>
      {w.odds && <Odds odds={w.odds} />}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Attacks used" value={w.max ? `${w.log.length}/${w.max}` : w.log.length} />
        <Stat label="3-star rate" value={rate(w.log, (b) => b.stars === 3)} />
        <Stat label="Defenses held" value={rate(w.defLog, (b) => b.stars < 3)} sub="not 3-starred" />
      </div>
      <H2>Who you hit</H2><Battles rows={w.log} army />
      <H2>Who hit you</H2><Battles rows={w.defLog} />
      <p className="mt-3 text-sm text-muted">Army links appear only for attacks still in your in-game battle log. Odds are a simulation of the remaining battles, so treat them as a rough guide.</p>
    </>
  );
}
function View() { const t = (useSearchParams().get("tag") ?? "").toUpperCase(); return TAG.test(t) ? <Week tag={t.replace("#", "")} /> : <Note>Open this page from a player.</Note>; }
export default function Page() { return <Query><View /></Query>; }
