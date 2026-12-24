import Link from "next/link";
import { Suspense } from "react";
import { Spinner } from "./Spinner";

export const href = (path: string, q: Record<string, string | number>) => ({ pathname: path, query: q });
export const PlayerLink = ({ tag, name }: { tag: string; name?: string }) => <Link className="text-sky" href={href("/player", { tag })}>{name ?? tag}</Link>;
export const Title = ({ children }: { children: React.ReactNode }) => <h1 className="font-display text-4xl font-bold sm:text-5xl">{children}</h1>;
export const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-7 font-display text-2xl font-bold">{children}</h2>;
export const Note = ({ children }: { children: React.ReactNode }) => <p className="my-2 text-muted">{children}</p>;
export const Skeleton = ({ className = "" }: { className?: string }) => <div className={`card motion-safe:animate-pulse ${className}`} />;
export const Status = ({ error }: { error?: string }) => error
  ? <ErrorCard detail={error} retry={() => location.reload()} />
  : <div role="status" className="space-y-4"><p className="flex items-center gap-2 text-muted"><Spinner /> Loading data…</p><Skeleton className="h-36" /><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div><Skeleton className="h-72" /></div>;
export function ErrorCard({ detail, retry }: { detail?: string; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <div aria-hidden="true" className="card mx-auto grid h-16 w-16 place-items-center text-3xl text-muted">!</div>
      <h1 className="mt-5 text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted">The data could not be loaded. Check your connection and try again.</p>
      <button onClick={retry} className="mt-5 min-h-11 rounded-lg bg-ink px-5 font-semibold text-bg">Try again</button>
      {detail && <p className="mt-4 break-words font-mono text-xs text-muted">{detail}</p>}
    </div>
  );
}
export const Stat = ({ label, value, sub, tone = "" }: { label: string; value: React.ReactNode; sub?: string; tone?: string }) => (
  <div className="card p-4"><p className="text-xs uppercase tracking-wide text-muted">{label}</p><p className={`mt-1 font-display text-3xl font-bold ${tone}`}>{value}</p>{sub && <p className="text-xs text-muted">{sub}</p>}</div>
);
export { TierBadge } from "./LeagueIcon";
export const Query = ({ children }: { children: React.ReactNode }) => <Suspense fallback={<Status />}>{children}</Suspense>;
export const Button = (p: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...p} className="mt-6 min-h-11 rounded-lg border border-line bg-panel px-4 disabled:opacity-50" />;

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="card overflow-x-auto p-2"><table className="w-full tabular-nums">
      <thead className="text-sm text-muted"><tr>{head.map((h, i) => <th key={h} className={`px-2 py-1 font-medium ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, n) => <tr key={n} className="border-t border-line">{r.map((c, i) => <td key={i} className={`whitespace-nowrap px-2 py-2 ${i ? "text-right" : ""}`}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
