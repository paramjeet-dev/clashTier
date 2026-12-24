const at = (h: number) => new Date(Date.UTC(2026, 0, 1, h % 24)).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function Hours({ hours }: { hours: number[] }) {
  const peak = Math.max(...hours), total = hours.reduce((a, b) => a + b, 0);
  if (!peak) return null;
  const windows = hours.map((_, h) => hours[h] + hours[(h + 1) % 24] + hours[(h + 2) % 24]), best = windows.indexOf(Math.max(...windows));
  return (
    <section className="card p-4">
      <h2 className="font-display text-2xl font-bold">When you usually attack</h2>
      <p className="mt-1">Mostly between <strong className="text-gold">{at(best)} and {at(best + 3)}</strong> your time ({Math.round((100 * windows[best]) / total)}% of your attacks).</p>
      <p className="mb-3 text-sm text-muted">Ranked attacks by hour over recent weeks. A taller bar means more attacks.</p>
      <div className="flex h-24 items-end gap-0.5">{hours.map((n, h) => <div key={h} title={`${at(h)}: ${n} attacks`} className={`flex-1 rounded-sm ${(h - best + 24) % 24 < 3 ? "bg-gold" : "bg-accent"}`} style={{ height: `${Math.max(2, (n / peak) * 100)}%` }} />)}</div>
      <div className="flex justify-between text-xs text-muted">{[0, 6, 12, 18, 23].map((h) => <span key={h}>{at(h)}</span>)}</div>
    </section>
  );
}
