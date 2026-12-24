"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { getRivals } from "@/lib/data/lib.js";
import { BASE, manifest, namesFor } from "@/lib/api";
import { Spinner } from "./Spinner";
import { Button, H2, Note, PlayerLink, Table } from "./ui";

export function Rivals({ tag, seasons }: { tag: string; seasons: any[] }) {
  const [state, set] = useState<{ busy?: boolean; list?: any[]; names?: Record<string, string>; error?: boolean }>({});
  const load = async () => {
    set({ busy: true });
    try {
      const m = await manifest(), list = await getRivals(BASE, m, tag, seasons);
      set({ list, names: await namesFor(m, list.map((r) => r.tag)) });
    } catch { set({ error: true }); }
  };
  if (!state.list) return <section className="card p-4"><h2 className="font-display text-2xl font-bold">Players you keep meeting</h2><p className="text-muted">Opponents you attacked, or who attacked you, in your ranked groups over recent seasons.</p><Button disabled={state.busy} onClick={load}>{state.busy ? <span className="flex items-center gap-2"><Spinner /> Finding rivals…</span> : "Find them"}</Button>{state.error && <Note>Could not load them. Try again.</Note>}</section>;
  return <><H2>Players you keep meeting</H2>{state.list.length
    ? <Table head={["Player", "Seasons", "Your attacks", "Their attacks"]} rows={state.list.map((r) => [<PlayerLink key="p" tag={r.tag} name={state.names?.[r.tag]} />, r.seasons, `${r.attacks} (${r.starsFor}★)`, `${r.defenses} (${r.starsAgainst}★)`])} />
    : <Note>No head-to-head battles in recent seasons.</Note>}</>;
}
