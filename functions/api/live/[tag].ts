// Cloudflare Pages Function: live profile and this week's ranked group, via clashofclans.js.
// Secret COC_KEY: a developer.clashofclans.com key that allows the RoyaleAPI proxy IP 45.79.218.79.
import { RestManager } from "clashofclans.js";

// Current percentages per tier (26..33), as learned from Nov 16 on. 0 = unknown.
const PROMOTE = [35, 30, 25, 20, 20, 20, 20, 15], DEMOTE = [0, 20, 20, 20, 20, 20, 20, 15];
// Monte Carlo over the battles each member has left: gains ~ N(mean, 12), never below zero.
function odds(players: { me: boolean; t: number; left: number }[], mean: number, promote: number, demote: number, runs = 600) {
  let up = 0, down = 0;
  const mine = players.find((p) => p.me)!;
  const finish = (p: { t: number; left: number }) => p.t + Math.max(0, p.left * mean + Math.sqrt(p.left) * 12 * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()));
  for (let r = 0; r < runs; r++) {
    const own = finish(mine) + Math.random() / 1e3;
    let rank = 1;
    for (const p of players) if (p !== mine && finish(p) > own) rank++;
    if (rank <= promote) up++;
    if (demote && rank > players.length - demote) down++;
  }
  return { promote: up / runs, demote: down / runs };
}
const when = (v: string) => Date.parse(String(v).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/, "$1-$2-$3T$4:$5:")) || null;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": status === 200 ? "public, max-age=60" : "no-store" } });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function onRequestGet({ params, env, request, waitUntil }: any) {
  const tag = `#${String(params.tag).toUpperCase().replace(/^#/, "")}`;
  if (!/^#[0289CGJLPQRUVY]{3,}$/.test(tag)) return json({ error: "bad tag" }, 400);
  if (!env.COC_KEY) return json({ error: "not configured" }, 503);
  const cache = (caches as any).default, cacheKey = new Request(new URL(request.url).origin + `/api/live/${tag.slice(1)}`);
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  try {
    const rest = new RestManager({ baseURL: env.COC_API ?? "https://cocproxy.royaleapi.dev/v1" });
    rest.setKeys([env.COC_KEY]);
    const pr = await rest.getPlayer(tag);
    if (pr.res.status !== 200) return json({ error: "api" }, pr.res.status === 404 ? 404 : 502);
    const p: any = pr.body, tier = p.leagueTier?.id ? p.leagueTier.id - 105000000 : null;
    const player = { name: p.name, tier, townHall: p.townHallLevel, trophies: p.trophies, clanTag: p.clan?.tag ?? null, clanName: p.clan?.name ?? null };
    const season = Number(p.currentLeagueSeasonId), group = p.currentLeagueGroupTag;
    let week = null;
    if (tier && season && group && group !== "#0") {
      const [gr, hist, log] = await Promise.all([rest.getLeagueGroup(group, season, { playerTag: tag }), rest.getLeagueHistory(tag), rest.getBattleLog(tag)]);
      if (gr.res.status === 200) {
        const g: any = gr.body, members: any[] = [...(g.members ?? [])].sort((a, b) => b.leagueTrophies - a.leagueTrophies);
        const i = members.findIndex((m) => m.playerTag === tag), me = members[i], n = members.length;
        if (me) {
          const places = (pct?: number) => (pct ? Math.ceil((pct * n) / 100) : 0);
          const promote = places(PROMOTE[tier - 26]), demote = places(DEMOTE[tier - 26]), attacks: any[] = g.attackLogs ?? [];
          const past: any[] = hist.res.status === 200 ? [...((hist.body as any).items ?? [])].sort((a, b) => b.leagueSeasonId - a.leagueSeasonId) : [];
          const max: number | null = past.find((h) => h.leagueTierId - 105000000 === tier)?.maxBattles ?? null;
          const armies = new Map<string, string>();
          if (log.res.status === 200) for (const b of (log.body as any).items ?? []) if (b.battleType === "ranked" && b.attack && b.armyShareCode) armies.set(b.opponentPlayerTag, b.armyShareCode);
          const names = new Map(members.map((m) => [m.playerTag, m.playerName]));
          const list = (rows: any[], mine: boolean) => rows.map((a) => ({ tag: a.opponentPlayerTag, name: names.get(a.opponentPlayerTag) ?? a.opponentName ?? a.opponentPlayerTag, stars: a.stars, pct: a.destructionPercentage, time: when(a.creationTime), army: mine ? armies.get(a.opponentPlayerTag) ?? null : null }));
          const used = (m: any) => [m.attackWinCount + m.attackLoseCount, m.defenseWinCount + m.defenseLoseCount];
          const battles = members.reduce((s, m) => s + used(m)[0] + used(m)[1], 0);
          const chance = max && battles ? odds(members.map((m) => ({ me: m.playerTag === tag, t: m.leagueTrophies, left: Math.max(0, max - used(m)[0]) + Math.max(0, max - used(m)[1]) })), members.reduce((s, m) => s + m.leagueTrophies, 0) / battles, promote, demote) : null;
          week = { max, odds: chance, log: list(attacks, true), defLog: list(g.defenseLogs ?? [], false), season, tier, rank: i + 1, size: n, trophies: me.leagueTrophies, promote, demote,
            promoteLine: promote ? members[promote - 1]?.leagueTrophies : null, demoteLine: demote ? members[n - demote]?.leagueTrophies : null,
            attacks: attacks.length, stars: attacks.reduce((a, b) => a + (b.stars ?? 0), 0), triples: attacks.filter((a) => a.stars === 3).length,
            defenseWins: me.defenseWinCount, defenses: me.defenseWinCount + me.defenseLoseCount };
        }
      }
    }
    const res = json({ player, week, readAt: Date.now() });
    waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  } catch (e) {
    console.error("live", e);
    return json({ error: "api" }, 502);
  }
}
