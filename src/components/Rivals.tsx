"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { getRivals } from "@/lib/data/lib.js";
import { BASE, manifest, namesFor } from "@/lib/api";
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
  if (!state.list) return <><Button disabled={state.busy} onClick={load}>{state.busy ? "Loading…" : "Show rivals"}</Button>{state.error && <Note>Could not load rivals. Try again.</Note>}</>;
  return <><H2>Rivals</H2>{state.list.length
    ? <Table head={["Player", "Seasons", "Your attacks", "Their attacks"]} rows={state.list.map((r) => [<PlayerLink key="p" tag={r.tag} name={state.names?.[r.tag]} />, r.seasons, `${r.attacks} (${r.starsFor}★)`, `${r.defenses} (${r.starsAgainst}★)`])} />
    : <Note>No head-to-head battles in recent seasons.</Note>}</>;
}
