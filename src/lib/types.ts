export interface Season { season: number; date: string; quality: string; tier: number; rank: number | null; trophies: number | null; grp?: string | null }
export const WEEK = 604800;
// Electro 33 promotes its top 15 (inferred from the data) into Legend III, which is not tracked.
export const promotedOut = (s: Season, all: Season[]) => s.tier === 33 && !!s.rank && s.rank <= 15 && !all.some((n) => n.season === s.season + WEEK);
