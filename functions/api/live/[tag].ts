// Cloudflare Pages Function: this week's ranked standing, read live through the RoyaleAPI proxy.
// Secret COC_KEY: an API key from developer.clashofclans.com that allows IP 45.79.218.79.
const API = "https://cocproxy.royaleapi.dev/v1";
// Current percentages per tier (26..33), as learned from Nov 16 on. 0 = unknown.
const PROMOTE = [35, 30, 25, 20, 20, 20, 20, 15], DEMOTE = [0, 20, 20, 20, 20, 20, 20, 15];

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": status === 200 ? "public, max-age=60" : "no-store" } });

export async function onRequestGet({ params, env, request, waitUntil }: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const tag = String(params.tag).toUpperCase().replace(/^#/, "");
  if (!/^[0289PYLQGRJCUV]{3,12}$/.test(tag)) return json({ error: "bad tag" }, 400);
  if (!env.COC_KEY) return json({ error: "not configured" }, 503);
  const cache = (caches as any).default, key = new Request(new URL(`/api/live/${tag}`, request.url)); // eslint-disable-line @typescript-eslint/no-explicit-any
  const hit = await cache.match(key);
  if (hit) return hit;
  const get = (path: string) => fetch(API + path, { headers: { authorization: `Bearer ${env.COC_KEY}` } }).catch(() => new Response(null, { status: 502 }));
  const pr = await get(`/players/%23${tag}`);
  if (!pr.ok) return json({ error: "api" }, pr.status === 404 ? 404 : 502);
  const p: any = await pr.json(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const group = p.currentLeagueGroupTag, season = Number(p.currentLeagueSeasonId), tier = Number(p.leagueTier?.id) - 105000000;
  if (!group || group === "#0" || !season) return json({ error: "not in a group" }, 404);
  const gr = await get(`/leaguegroup/${encodeURIComponent(group)}/${season}?playerTag=%23${tag}`);
  if (!gr.ok) return json({ error: "api" }, 502);
  const raw: any = await gr.json(), g = raw.leagueGroup ?? raw; // eslint-disable-line @typescript-eslint/no-explicit-any
  const members: any[] = [...(g.members ?? [])].sort((a, b) => b.leagueTrophies - a.leagueTrophies); // eslint-disable-line @typescript-eslint/no-explicit-any
  const i = members.findIndex((m) => m.playerTag === `#${tag}`), me = members[i];
  if (!me) return json({ error: "not in a group" }, 404);
  const n = members.length, places = (pct?: number) => (pct ? Math.ceil((pct * n) / 100) : 0);
  const promote = places(PROMOTE[tier - 26]), demote = places(DEMOTE[tier - 26]);
  const attacks: any[] = g.attackLogs ?? g.attackLog ?? []; // eslint-disable-line @typescript-eslint/no-explicit-any
  const res = json({
    season, tier, rank: i + 1, size: n, trophies: me.leagueTrophies, promote, demote,
    promoteLine: promote ? members[promote - 1]?.leagueTrophies : null,
    demoteLine: demote ? members[n - demote]?.leagueTrophies : null,
    attacks: attacks.length, stars: attacks.reduce((a, b) => a + (b.stars ?? 0), 0), triples: attacks.filter((a) => a.stars === 3).length,
    defenseWins: me.defenseWinCount, defenses: me.defenseWinCount + me.defenseLoseCount, readAt: Date.now(),
  });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
