export interface Season { season: number; date: string; quality: string; tier: number; rank: number | null; trophies: number | null; grp?: string | null }
export interface Player { tag: string; name?: string | null; clan?: string | null; seasons: Season[] }
