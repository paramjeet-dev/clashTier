"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { searchNames } from "@/lib/data/lib.js";
import { BASE, manifest } from "@/lib/api";
import { Spinner } from "./Spinner";
import { Note, PlayerLink, Table } from "./ui";

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState(""), [found, setFound] = useState<{ name: string; tag: string }[]>(), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim();
    setFound(undefined); setMsg("");
    if (t.startsWith("#")) return router.push(`/player?tag=${encodeURIComponent(t.slice(1).toUpperCase())}`);
    if (t.length < 2) return setMsg("Type at least 2 letters of a name, or a tag starting with #.");
    setBusy(true);
    try { setFound(await searchNames(BASE, await manifest(), t)); } catch { setMsg("Search failed. Try again."); }
    setBusy(false);
  };
  return (
    <div>
      <form className="flex gap-2 rounded-xl border-2 border-accent bg-bg p-1.5" onSubmit={submit}>
        <input aria-label="Player name or tag" placeholder="Player name or #TAG" value={q} onChange={(e) => setQ(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent px-3 text-ink placeholder:text-muted" />
        <button disabled={busy} className="flex h-11 items-center gap-2 rounded-lg bg-accent px-5 font-semibold text-white">{busy && <Spinner />}Search</button>
      </form>
      {msg && <Note>{msg}</Note>}
      {found && (found.length ? <div className="mt-3"><Table head={["Name", "Tag"]} rows={found.map((p) => [<PlayerLink key="p" tag={p.tag} name={p.name} />, p.tag])} /></div> : <Note>No name starts with that. Try the player tag.</Note>)}
    </div>
  );
}
