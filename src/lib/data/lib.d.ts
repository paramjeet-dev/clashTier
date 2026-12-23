/* eslint-disable @typescript-eslint/no-explicit-any */
export function tierName(t: number): string;
export function real(o: any, k: string): number | null;
export function loadManifest(base: string): Promise<any>;
export function getPlayer(base: string, m: any, tag: string): Promise<any>;
export function getGroup(base: string, m: any, season: any, grp: string): Promise<any>;
export function getSeasonOverview(base: string, m: any, id: any): Promise<any> | null;
export function searchNames(base: string, m: any, q: string, limit?: number): Promise<any[]>;
export function getBattles(base: string, m: any, season: any, grp: string): Promise<any[] | null>;
export function raceSeries(b: any[]): Map<string, [number, number][]>;
export function getRivals(base: string, m: any, tag: string, seasons: any[]): Promise<any[]>;
export function getHours(base: string, m: any, tag: string): Promise<{ total: number[]; seasons: number }>;
export function getClan(base: string, m: any, tag: string, season?: any): Promise<any>;
