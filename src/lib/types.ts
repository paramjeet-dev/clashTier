export interface Season { season: number; date: string; quality: string; tier: number; rank: number | null; trophies: number | null; grp?: string | null; pn?: number | null; dn?: number | null; n?: number | null }
export const WEEK = 604800;
export const TAG = /^#?[0289CGJLPQRUVY]{3,}$/;

/**
 * What a season's result led to: 1 promoted, -1 demoted, 0 stayed or unknown. It belongs to the season where it was earned.
 * The next week's tier (saved, or live) is the proof. Without it, the season's own group zones decide.
 */
export function movement(s: Season, all: Season[], live?: { season: number; tier: number } | null): number {
  const next = all.find((x) => x.season === s.season + WEEK) ?? (live?.season === s.season + WEEK ? live : null);
  if (next) return Math.sign(next.tier - s.tier);
  if (!s.rank) return 0;
  if (s.pn && s.rank <= s.pn) return 1; // for Electro 33 this is a promotion to Legend III
  if (s.dn && s.n && s.rank > s.n - s.dn) return -1;
  return 0;
}
