"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { H2, Note, PlayerLink, Table } from "./ui";

export function HeadToHead({ members, battles, names, start }: { members: any[]; battles: any[]; names: Record<string, string>; start: string }) {
  const [tag, setTag] = useState(start);
  const table = (rows: any[], key: "a" | "d") => rows.length
    ? <Table head={["Opponent", "Stars", "Destruction"]} rows={rows.map((b) => [<PlayerLink key="p" tag={b[key].replace("#", "")} name={names[b[key]]} />, <span key="s" className={b.stars === 3 ? "text-gold" : ""}>{"★".repeat(b.stars)}{"☆".repeat(3 - b.stars)}</span>, `${b.dest}%`])} />
    : <Note>No battles collected.</Note>;
  return (
    <>
      <H2>Head to head</H2>
      <select aria-label="Player" value={tag} onChange={(e) => setTag(e.target.value)} className="mb-3 h-11 max-w-full rounded-lg border border-line bg-panel px-3">
        <option value="">Choose a player</option>{members.map((m) => <option key={m.tag} value={m.tag}>{m.rank}. {names[m.tag] ?? m.tag}</option>)}
      </select>
      {tag && <div className="grid gap-4 lg:grid-cols-2">
        <div><h3 className="mb-2 font-semibold">Who they hit</h3>{table(battles.filter((b) => b.a === tag), "d")}</div>
        <div><h3 className="mb-2 font-semibold">Who hit them</h3>{table(battles.filter((b) => b.d === tag), "a")}</div>
      </div>}
    </>
  );
}
