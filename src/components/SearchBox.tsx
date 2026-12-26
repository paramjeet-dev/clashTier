"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TAG } from "@/lib/types";
import { Note } from "./ui";

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState(""), [bad, setBad] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim().toUpperCase();
    setBad(!TAG.test(t));
    if (TAG.test(t)) router.push(`/player?tag=${t.replace("#", "")}`);
  };
  return (
    <div>
      <form className="flex gap-2 rounded-xl border-2 border-accent bg-bg p-1.5" onSubmit={submit}>
        <input aria-label="Player tag" aria-invalid={bad} placeholder="Player tag, like #2PP" value={q} onChange={(e) => { setQ(e.target.value); setBad(false); }} className="h-11 min-w-0 flex-1 bg-transparent px-3 uppercase text-ink placeholder:normal-case placeholder:text-muted" />
        <button className="h-11 rounded-lg bg-accent px-5 font-semibold text-white">Search</button>
      </form>
      {bad && <Note>That isn’t a valid player tag. Tags use only 0 2 8 9 C G J L P Q R U V Y. Copy it from your in-game profile.</Note>}
    </div>
  );
}
