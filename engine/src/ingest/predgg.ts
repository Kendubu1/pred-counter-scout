// pred.gg GraphQL client (the community API behind the dev portal).
// Auth updated 2026-07-10: pred.gg replaced the old GET /auth/token exchange
// (now a hard 403 for everyone) with an OAuth2 "Applications" system. The
// machine flow is POST https://pred.gg/api/oauth2/token with HTTP Basic
// (client_id:client_secret) and grant_type=client_credentials; it returns a
// ~30-minute JWT that /gql accepts as a Bearer token. Public fields (e.g.
// versions) now work unauthenticated; match/player data requires the token.
//
// Credentials come from PREDGG_CLIENT_ID / PREDGG_CLIENT_SECRET env vars
// and are NEVER written to the repo. Without them, callers degrade
// gracefully (return null) and the pipeline stays anonymous-tier.

import { activePatchOverride } from './patch-override.js';

const BASE = 'https://pred.gg';
const UA = { 'User-Agent': 'pred-counter-scout (github.com/Kendubu1/pred-counter-scout)' };

let cachedToken: { token: string; expiresAt: number } | null = null;

export function hasCredentials(): boolean {
  return !!(process.env.PREDGG_CLIENT_ID && process.env.PREDGG_CLIENT_SECRET);
}

export async function getToken(): Promise<string | null> {
  if (!hasCredentials()) return null;
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) return cachedToken.token;
  const basic = Buffer.from(`${process.env.PREDGG_CLIENT_ID}:${process.env.PREDGG_CLIENT_SECRET}`).toString('base64');
  const res = await fetch(`${BASE}/api/oauth2/token`, {
    method: 'POST',
    headers: { ...UA, Authorization: `Basic ${basic}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error(`pred.gg token exchange failed: HTTP ${res.status}`);
  const body = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = { token: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 1800) * 1000 };
  return cachedToken.token;
}

export async function gql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const token = await getToken();
  let lastErr: Error | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 1500 * attempt));
    const res = await fetch(`${BASE}/gql`, {
      method: 'POST',
      headers: {
        ...UA,
        'content-type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status >= 500 || res.status === 429) {
      lastErr = new Error(`pred.gg gql: HTTP ${res.status}`);
      continue; // transient; back off and retry
    }
    if (!res.ok) throw new Error(`pred.gg gql: HTTP ${res.status}`);
    const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
    if (body.errors?.length) throw new Error(`pred.gg gql: ${body.errors.map((e) => e.message).join('; ')}`);
    return body.data as T;
  }
  throw lastErr ?? new Error('pred.gg gql: retries exhausted');
}

/** The current patch FAMILY on pred.gg (e.g. { ids: ["152","153"], name: "1.15" }).
 *  Used to pin build/perk statistics to the current patch; entries with a null
 *  name are unreleased/internal and skipped. Pinning only the newest named entry
 *  proved wrong on 1.15+1 day one: a fresh hotfix gets its own version id with
 *  near-zero games, zeroing every build/perk pool — so include every named
 *  version that shares the newest base "major.minor". Cached per process. */
let cachedVersion: { id: string; name: string; ids: string[] } | null = null;
export async function currentVersion(): Promise<{ id: string; name: string; ids: string[] }> {
  if (cachedVersion) return cachedVersion;
  const d = await gql<{ versions: { id: string; name: string | null }[] }>(`{ versions { id name } }`);
  const named = d.versions.filter((v) => v.name);
  const last = named[named.length - 1];
  if (!last) throw new Error('pred.gg: no named versions');
  // Release day: the new patch's version exists but is not named yet (patch-override.json).
  const o = activePatchOverride(named.map((v) => v.id));
  if (o) { cachedVersion = { id: String(o.versionId), name: o.patch, ids: [String(o.versionId)] }; return cachedVersion; }
  const base = (last.name!.match(/^\d+\.\d+/) ?? [last.name!])[0];
  const family = named.filter((v) => (v.name!.match(/^\d+\.\d+/) ?? [v.name!])[0] === base);
  cachedVersion = { id: last.id, name: base, ids: family.map((v) => v.id) };
  return cachedVersion;
}

const LANES = ['CARRY', 'MIDLANE', 'OFFLANE', 'JUNGLE', 'SUPPORT'] as const;

export interface TopPlayer {
  ranking: number;
  name: string;
  uuid: string | null;   // links to pred.gg/players/<uuid>
  points: number;
  rank: string;
  heroName: string | null;
  heroSlug: string | null;
}

/** Current ranked split: the rating with no end time (latest start wins). */
export async function currentRatingId(): Promise<string> {
  const d = await gql<{ ratings: { id: string; startTime: string; endTime: string | null }[] }>(
    '{ ratings { id startTime endTime } }',
  );
  const open = d.ratings.filter((r) => !r.endTime).sort((a, b) => b.startTime.localeCompare(a.startTime));
  if (!open.length) throw new Error('no open rating split');
  return open[0]!.id;
}

/**
 * Top ranked players per lane from the split leaderboard (favRole filter).
 * Requires credentials; returns null without them. Null player names
 * (private profiles) are skipped.
 *
 * The hero shown is the player's most-played RANKED hero IN THAT LANE
 * (heroStatistics filtered by role), not the leaderboard's favHero: favHero
 * is their most-played hero across every role, so a carry-ladder player who
 * mostly plays mid showed their mid hero (2026-11-02: #11 carry Purpleswan
 * showed Neon, 142 games mostly mid; their top carry hero is Twinblast).
 * One aliased query per lane covers all its players. favHero is the
 * fallback only when the player has no ranked games tracked in that role.
 */
export async function topPlayersPerLane(limit = 5): Promise<Record<string, TopPlayer[]> | null> {
  if (!hasCredentials()) return null;
  const ratingId = await currentRatingId();
  const out: Record<string, TopPlayer[]> = {};
  for (const lane of LANES) {
    const d = await gql<{
      leaderboardPaginated: {
        results: {
          ranking: number; points: number;
          rank: { name: string } | null;
          player: { name: string | null; uuid: string | null; favHero: { name: string; slug: string } | null } | null;
        }[];
      };
    }>(
      `{ leaderboardPaginated(ratingId: "${ratingId}", limit: ${limit + 5}, filter: { favRole: ${lane} }) {
        results { ranking points rank { name } player { name uuid favHero { name slug } } }
      } }`,
    );
    const top = d.leaderboardPaginated.results.filter((r) => r.player?.name).slice(0, limit);
    await new Promise((r) => setTimeout(r, 150));
    const laneHero = await laneMains(top.map((r) => r.player!.uuid), lane);
    out[lane.toLowerCase()] = top.map((r, i) => {
      const hero = laneHero[i] ?? r.player!.favHero ?? null;
      return {
        ranking: r.ranking,
        name: r.player!.name!,
        uuid: r.player!.uuid ?? null,
        points: Math.round(r.points),
        rank: r.rank?.name ?? '',
        heroName: hero?.name ?? null,
        heroSlug: hero?.slug ?? null,
      };
    });
    await new Promise((r) => setTimeout(r, 150));
  }
  return out;
}

/** Each player's most-played ranked hero in `lane` (null when they have
 *  none tracked there or no uuid), one aliased query for the whole list. */
async function laneMains(uuids: (string | null)[], lane: string): Promise<({ name: string; slug: string } | null)[]> {
  const parts = uuids.map((u, i) => (u
    ? `p${i}: player(by: { uuid: "${u}" }) { heroStatistics(filter: { roles: [${lane}], gameModes: [RANKED] }) { results { hero { name slug } matchesPlayed } } }`
    : ''));
  if (!parts.some(Boolean)) return uuids.map(() => null);
  type Res = { heroStatistics: { results: { hero: { name: string; slug: string }; matchesPlayed: number }[] } } | null;
  const d = await gql<Record<string, Res>>(`{ ${parts.filter(Boolean).join('\n')} }`);
  return uuids.map((_, i) => {
    const rows = d[`p${i}`]?.heroStatistics?.results ?? [];
    const best = rows.filter((r) => r.matchesPlayed > 0).sort((a, b) => b.matchesPlayed - a.matchesPlayed)[0];
    return best ? best.hero : null;
  });
}
