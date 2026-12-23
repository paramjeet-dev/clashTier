"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [tag, setTag] = useState("");
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-5xl font-bold leading-none">Every ranked season, kept after the game drops it</h1>
      <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = tag.trim().replace(/^#/, ""); if (t) router.push(`/player?tag=${encodeURIComponent(t)}`); }}>
        <input aria-label="Player tag" placeholder="#ABC123" value={tag} onChange={(e) => setTag(e.target.value)} className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-panel px-4" />
        <button className="h-12 rounded-lg bg-gold px-5 font-display text-lg font-bold text-bg">Search</button>
      </form>
    </div>
  );
}
