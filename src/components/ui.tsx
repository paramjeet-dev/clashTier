import Link from "next/link";
import { Suspense } from "react";

export const href = (path: string, q: Record<string, string | number>) => ({ pathname: path, query: q });
export const PlayerLink = ({ tag, name }: { tag: string; name?: string }) => <Link className="text-sky" href={href("/player", { tag })}>{name ?? tag}</Link>;
export const Title = ({ children }: { children: React.ReactNode }) => <h1 className="font-display text-4xl font-bold sm:text-5xl">{children}</h1>;
export const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-7 font-display text-2xl font-bold">{children}</h2>;
export const Note = ({ children }: { children: React.ReactNode }) => <p className="my-2 text-muted">{children}</p>;
export const Status = ({ error }: { error?: string }) => error
  ? <div className="rounded-lg border border-line bg-panel p-4"><p>This page could not be loaded. {error}</p><button className="mt-3 min-h-11 text-sky" onClick={() => location.reload()}>Try again</button></div>
  : <div role="status" aria-label="Loading" className="space-y-3 motion-safe:animate-pulse">{["h-10 w-1/2", "h-20", "h-48"].map((c) => <div key={c} className={`rounded-lg bg-panel ${c}`} />)}</div>;
export function TierBadge({ tier }: { tier: number }) {
  const color = tier <= 27 ? "text-sky" : tier <= 30 ? "text-coral" : tier <= 33 ? "text-violet" : "text-gold";
  return <svg viewBox="0 0 24 28" className={`inline-block h-6 w-5 shrink-0 align-middle ${color}`} aria-hidden="true"><path d="M12 1l11 4v9c0 7-5 11-11 13C6 25 1 21 1 14V5z" fill="none" stroke="currentColor" strokeWidth="2" /><text x="12" y="18" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{tier}</text></svg>;
}
export const Query = ({ children }: { children: React.ReactNode }) => <Suspense fallback={<Status />}>{children}</Suspense>;
export const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...p} className="mt-6 min-h-11 rounded-lg border border-line bg-panel px-4 disabled:opacity-50" />;

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto"><table className="w-full tabular-nums">
      <thead className="text-sm text-muted"><tr>{head.map((h, i) => <th key={h} className={`px-2 py-1 font-medium ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, n) => <tr key={n} className="border-t border-line">{r.map((c, i) => <td key={i} className={`whitespace-nowrap px-2 py-2 ${i ? "text-right" : ""}`}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
