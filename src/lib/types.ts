export interface Season { season: number; date: string; quality: string; tier: number; rank: number | null; trophies: number | null; grp?: string | null; pn?: number | null }
export const WEEK = 604800;
// Electro 33 promotes into Legend III, which is not tracked. Rates are percentages of the group, so the number of places
// (pn) comes from that season's group. Without a group (older seasons) we make no claim.
export const promotedOut = (s: Season, all: Season[]) => s.tier === 33 && !!s.rank && !!s.pn && s.rank <= s.pn && !all.some((n) => n.season === s.season + WEEK);
