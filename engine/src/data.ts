// Loaders. Source priority is patch-correctness driven:
//
//   numbers (ability damage, cooldowns, costs, item stats) -> omeda snapshot,
//     because it tracks the live game. The owned hero-abilities.json was
//     found to carry pre-1.14 values (validated against data/patches/1.14.4
//     digest: Void Breach 95-235 and the 1.14 global cooldown increase are
//     present in omeda, absent in owned). See npm run drift.
//   curated facts (attackType, damageType, names) -> owned hero-profiles.json,
//     derived from omeda text for heroes the owned data lacks.
//
// All joins are by slug.

import { reviewedImmobilization } from './immobilization.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import type { AbilityDef, BaseStats, HealEntry, HeroKit, Item, ItemStats } from './types.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function loadJson<T>(rel: string): T {
  return JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8')) as T;
}

// Name-prefix families where stacking is pointless or blocked (anti-heal
// line plus shared-passive lines carried over from the v2 engine).
const FAMILY_PREFIXES = ['Tainted', 'Ashenblade', 'Hexbound'];

// Evolved forms of evolving items: you BUY the source (Orb of Growth, Alternator,
// Catalytic Drive) and it evolves into these in-game, so they are not directly
// purchasable and must not appear as build candidates. The source is credited at
// its evolved value in effects.json. (Derived from build_paths: an Epic/Legendary
// whose single build_paths target is also Epic/Legendary — currently these three;
// crest evolutions are out of the build pool already.)
const EVOLUTION_TARGETS = new Set(['orb-of-enlightenment', 'alternata', 'cybernetic-drive']);

interface OwnedAbility {
  name: string;
  key: string;
  cooldowns?: number[];
  costs?: number[];
  damage?: { values: number[]; scaling?: number; damageType?: string }[];
}

interface OwnedProfile {
  slug: string;
  name: string;
  attackType: 'ranged' | 'melee';
  damageType: 'physical' | 'magical' | 'hybrid';
  roles?: string[];
}

interface OmedaAbility {
  key?: string;
  display_name?: string;
  game_description?: string;
  menu_description?: string;
  cooldown?: number[];
  cost?: number[];
}

interface OmedaHero {
  slug: string;
  display_name: string;
  roles?: string[];
  base_stats: Record<string, number[]>;
  abilities?: OmedaAbility[];
}

const OMEDA_KEY_MAP: Record<string, AbilityDef['key']> = {
  RMB: 'ALTERNATE', Q: 'PRIMARY', E: 'SECONDARY', R: 'ULTIMATE',
};

// Parse ability damage from text. Pattern A: "dealing 60/85/110/135/160
// <AttackDamageText>(+75%" (power ratio adjacent to a stat tag). Pattern B
// covers ults like Countess: "deals 135/185/235 (+5% ... of the target's
// maximum health) magical damage" (percent-max-health scaling; any inner
// power ratio on the percentage itself is conservatively dropped).
type ParsedDamage = { values: number[]; scaling: number; pctMaxHealth?: number;
  damageType: AbilityDef['damageType']; powerScaling?: AbilityDef['powerScaling'];
  ignoresArmor?: boolean; unmodeledScaling?: string;
  omittedTerms?: OmittedScalingTerm[]; sourcePayload?: string };

export interface OmittedScalingTerm {
  sourceTag: string;
  percentByRank: number[];
  reason: 'unsupported-stat' | 'power-dropped-with-leading-stat';
}

/** Inventory only: source tags do not establish total/bonus or self/target basis.
 * Stop at this damage payload so a following heal or conditional rider cannot
 * be reported as a missing ratio on the selected base hit. */
function omittedPayloadTerms(text: string): { sourcePayload: string; omittedTerms: OmittedScalingTerm[] } {
  const end = /\b(?:physical|magical|true)\s+damage\b/i.exec(text);
  const sourcePayload = end ? text.slice(0, end.index + end[0].length) : text;
  const omittedTerms = [...sourcePayload.matchAll(/<(\w+Text)>\(\+([\d./]+)%/g)].map(m => ({
    sourceTag: m[1]!, percentByRank: m[2]!.split('/').map(Number),
    reason: (m[1] === 'AttackDamageText' || m[1] === 'AbilityPowerText'
      ? 'power-dropped-with-leading-stat' : 'unsupported-stat') as OmittedScalingTerm['reason'],
  }));
  return { sourcePayload, omittedTerms };
}

// Restrict ratios to this payload: a subsequent heal or second hit must not
// contribute power to the first hit. Damage type is independent of scaling stat.
function taggedPayload(text: string): Pick<ParsedDamage, 'powerScaling' | 'damageType' | 'ignoresArmor'> | null {
  const end = text.match(/\b(physical|magical|true)\s+damage\b/i);
  if (!end) return null;
  const payload = text.slice(0, end.index);
  const powerScaling: NonNullable<AbilityDef['powerScaling']> = {};
  for (const m of payload.matchAll(/<(AttackDamageText|AbilityPowerText)>\(\+([\d./]+)%/g)) {
    const stat = m[1] === 'AttackDamageText' ? 'physical' : 'magical';
    powerScaling[stat] = m[2]!.split('/').map(Number);
  }
  if (!Object.keys(powerScaling).length) return null;
  return { powerScaling, damageType: end[1]!.toLowerCase() as AbilityDef['damageType'],
    ignoresArmor: /ignoring (?:any|all) physical armor/i.test(text) || undefined };
}

export function parseDamage(md: string): ParsedDamage | null {
  const a = md.match(/deal(?:ing|s)?\s+([\d][\d./]*)\s*<(AttackDamageText|AbilityPowerText)>\(\+([\d./]+)%/);
  if (a) {
    const values = a[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
    const scalingParts = a[3]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
    if (!values.length || !scalingParts.length) return null;
    return {
      values,
      scaling: scalingParts.reduce((s, n) => s + n, 0) / scalingParts.length,
      damageType: a[2] === 'AbilityPowerText' ? 'magical' : 'physical',
      ...taggedPayload(md.slice(a.index!)),
    };
  }
  const b = md.match(/deal(?:ing|s)?\s+([\d][\d./]*)\s*\(\+([\d.]+)%/);
  if (!b) return null;
  const values = b[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
  if (!values.length) return null;
  const tail = md.slice(b.index! + b[0].length, b.index! + b[0].length + 250);
  const typeMatch = tail.match(/(magical|physical)\s+damage/i);
  const damageType = typeMatch ? (typeMatch[1]!.toLowerCase() as 'physical' | 'magical') : 'physical';
  if (/maximum health/i.test(tail.slice(0, 150))) {
    return { values, scaling: 0, pctMaxHealth: Number(b[2]), damageType };
  }
  return { values, scaling: Number(b[2]), damageType };
}

// Pattern C: the clause-scoped fallback, tried ONLY where A and B both fail.
// Before this existed those abilities fell back to the frozen pre-1.14 owned
// scrape, so 15 abilities across 10 heroes silently served numbers two patches
// old (found 2026-08-28 by npm run patchcheck, via Terra's Ruthless Assault).
//
// Three gaps in A/B it closes, all read from the live text and never invented:
//   1. the damage verb is "take"/"receive"/"Deals" (capitalised), not "deals"
//   2. the scaling tag is a stat the sim cannot scale on (ArmorText, HealthText,
//      MRText — Terra scales off her own armor, Sevarog off his own health).
//      The stated damage values are still correct, so they are taken and the
//      unsupported ratio is REPORTED rather than guessed; supported power
//      ratios in the same damage payload are retained.
//   3. the base damage carries no tag at all and only a rider is tagged
//      (Kira's Dusk: 45-125 base plus a 6-14 per-stack rider)
//
// Work is clause-scoped so a heal never reads as damage: Muriel's Consecrated
// Ground restores Health in one clause and deals magical damage in another, and
// only the clause that actually says "damage" is eligible.
const POWER_TAG: Record<string, 'physical' | 'magical'> = {
  AttackDamageText: 'physical', AbilityPowerText: 'magical',
};

/** Does the number at `from` actually pay out damage, or health/mana/a shield?
 *  Reads the text that follows it with markup removed and takes whichever
 *  payload word appears first. */
function isDamagePayload(clause: string, from: number): boolean {
  // Strip markup BEFORE looking, and read to the end of the clause rather than a
  // fixed character window: the tag soup between a number and its payload word
  // runs to ~130 characters on abilities that scale on two stats (Terra's
  // Armor+MR, Yin's AD+AP), which a fixed window truncates. The clause is
  // already the bound.
  const after = clause.slice(from).replace(/<[^>]+>/g, ' ');
  const m = after.match(/\b(damage|health|mana|shield|heal|healing|barrier)\b/i);
  return !!m && m[1]!.toLowerCase() === 'damage';
}

export function parseDamageClauseScoped(md: string): ParsedDamage | null {
  const clauses = md.split(/<br>|\n|(?<=\.)\s+/).filter((c) => /damage/i.test(c));
  type Cand = ParsedDamage & { conditional?: boolean };
  const cands: Cand[] = [];
  // A conditional maximum is not the ability's damage. Terra's Wild Rush deals
  // 27-111 on a normal dash and "up to" 81-333 only inside a 1.25s charge window;
  // Kira's Dusk adds 6-14 "per stack" on top of its 45-125 base. Crediting either
  // as the baseline would overstate the kit, so they are taken only when nothing
  // unconditional is on offer.
  const CONDITIONAL = /\bup to\b|\bper stack\b|Empowered:|\bFor the first\b|\bfully charged\b/i;

  for (const clause of clauses) {
    const typeOf = (fallback: 'physical' | 'magical'): 'physical' | 'magical' => {
      const t = clause.match(/(magical|physical)\s+damage/i);
      return t ? (t[1]!.toLowerCase() as 'physical' | 'magical') : fallback;
    };

    // Tagged values: "50/80/110/140/170 <ArmorText>(+35%" or "<AbilityPowerText>(+50%"
    const tagged = /([\d][\d./]*)\s*<(\w+Text)>\(\+([\d./]+)%/g;
    let m: RegExpExecArray | null;
    while ((m = tagged.exec(clause))) {
      const values = m[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
      if (!values.length) continue;
      const tag = m[2]!;
      const power = POWER_TAG[tag];
      // The clause mentioning "damage" is not enough: Zinx's ultimate reads
      // "If the Target takes lethal damage ... they Resurrect with 500/900/1300
      // Health", which would otherwise book a 1300-damage nuke on a resurrect.
      // The number must be followed by "damage" BEFORE any health/mana/shield
      // word, with tags stripped first (the tag names carry those words).
      if (!isDamagePayload(clause, m.index! + m[0].length)) continue;
      const conditional = CONDITIONAL.test(clause.slice(0, m.index!));
      if (power) {
        const parts = m[3]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
        cands.push({ values, scaling: parts.length ? parts.reduce((s, n) => s + n, 0) / parts.length : 0, damageType: typeOf(power), conditional, ...taggedPayload(clause.slice(m.index!)) });
      } else {
        // Unsupported leading stats must not hide supported power ratios in
        // the same payload. Retain unresolved terms separately as evidence.
        const payload = omittedPayloadTerms(clause.slice(m.index!));
        const supported = taggedPayload(payload.sourcePayload);
        if (supported) payload.omittedTerms = payload.omittedTerms.filter(t => t.reason === 'unsupported-stat');
        cands.push({ values, scaling: 0, damageType: typeOf('physical'), unmodeledScaling: tag.replace(/Text$/, ''),
          conditional, ...payload, ...supported });
      }
    }

    // Untagged base damage: "dealing 45/65/85/105/125 physical damage"
    const plain = clause.match(/(?:deal(?:ing|s)?|take|takes|receive|receives|suffer|suffers)\s+([\d][\d./]*)\s*(?:physical|magical|true)?\s*damage/i);
    if (plain) {
      const values = plain[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
      if (values.length) cands.push({ values, scaling: 0, damageType: typeOf('physical'), unmodeledScaling: 'untagged-base', sourcePayload: plain[0], omittedTerms: [], conditional: CONDITIONAL.test(clause.slice(0, plain.index!)) });
    }
  }

  if (!cands.length) return null;
  // Prefer the unconditional damage; among those take the largest first rank,
  // which is pattern A's "best damage entry" convention.
  const pool = cands.some((c) => !c.conditional) ? cands.filter((c) => !c.conditional) : cands;
  return pool.reduce((best, c) => (c.values[0]! > best.values[0]! ? c : best));
}

// Bonus damage scaled on the target's CURRENT or MISSING health — the execute
// pattern (Lt. Belica's 20/25/30% missing-HP ult, Feng Mao's 6% current-HP dash).
// Max-health scaling is handled by parseDamage's pctMaxHealth; this captures the
// health-state-dependent clauses, per rank where stated.
// An ability hits multiple targets (area/cone/line/all-enemies) — feeds the
// teamfight objective so AoE kits/items are valued for multi-target damage.
const AOE_RE = /all (?:enemies|units|targets)|nearby (?:enemies|units)|in (?:a|an) (?:area|cone|line)|around (?:the )?(?:target|him|her)|area of effect|\baoe\b|enemies (?:hit|in)/i;

function parseTargetHealth(md: string): { pct: number[]; basis: 'current' | 'missing' }[] {
  const out: { pct: number[]; basis: 'current' | 'missing' }[] = [];
  const text = md.replace(/<[^>]+>/g, ' ');
  const re = /([\d.]+(?:\/[\d.]+)*)\s*%\s*(?:of\s+(?:the\s+)?(?:target'?s?|their|enemy'?s?)\s*)?(current|missing)\s*(?:health|hp)/ig;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const pct = m[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n) && n > 0);
    if (pct.length) out.push({ pct, basis: m[2]!.toLowerCase() as 'current' | 'missing' });
  }
  return out;
}

// Parse a self attack-speed steroid: a per-rank "X/Y/Z% Attack Speed" buff (e.g.
// Sparrow 25/30/35/40/45%, Murdock 15/20/25/30/35%). Returns the per-rank values
// and stated rank-dependent durations for uptime; null for unsupported grants.
export function parseSelfAttackSpeed(md: string): { perRank: number[]; durations: number[] } | null {
  // Tags such as AttackSpeedText identify scaling icons, not an AS grant.
  const text = md.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  // These need separate target/state/stack models, not a self cast-time steroid.
  if (/turret|sentry mode|steals? .*attack speed/i.test(text)) return null;
  const m = text.match(/(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)*)%\s+attack speed\b/i);
  if (!m) return null;
  const perRank = m[1]!.split('/').map(Number);
  const after = text.slice(m.index! + m[0].length);
  const before = text.slice(0, m.index);
  const values = '(\\d+(?:\\.\\d+)?(?:\\/\\d+(?:\\.\\d+)?)*)';
  // Bind the duration to this clause, never the first unrelated timer in the kit.
  const direct = after.match(new RegExp('^\\s*for\\s+' + values + '\\s*s\\b', 'i'));
  const group = after.split(/(?:[.!?](?=\s)|<br>)/)[0]?.match(new RegExp('for\\s+' + values + '\\s*s\\b', 'i'));
  const leading = before.match(new RegExp('For the next\\s+' + values + '\\s*s,[^.!?]*$', 'i'));
  const linked = before.match(new RegExp('for\\s+' + values + '\\s*s\\. During this time,[^.!?]*$', 'i'));
  const duration = direct ?? group ?? leading ?? linked;
  if (!duration) return null; // no invented four-second duration
  const durations = duration[1]!.split('/').map(Number);
  return { perRank, durations };
}

// A self-shield passive as % of max health (Steel's Cybernetic Shell: "shields
// himself for 7% of his maximum health"). Pure EHP; the only passive-slot effect
// the sim credits.
function parsePassiveSelfShield(md: string | undefined): number | undefined {
  if (!md) return undefined;
  const m = md.replace(/<[^>]+>/g, ' ').match(/shield[s]?\s+(?:himself|herself|itself|themsel\w+)?\s*for\s+(\d+(?:\.\d+)?)\s*%\s*of\s+(?:his|her|its|their)?\s*max/i);
  return m ? Number(m[1]) : undefined;
}

// Parse permanent self stat gains a leveled ability grants ("Passive: Gain
// 8/11/14/17/20 physical power"). These are always-on (uptime 1) and feed damage
// like an item stat would; the AS steroid above is handled separately.
const STAT_PHRASES: [RegExp, keyof import('./types.js').ItemStats][] = [
  [/physical power/i, 'physical_power'], [/magical power/i, 'magical_power'],
  [/physical penetration/i, 'physical_penetration'], [/magical penetration/i, 'magical_penetration'],
  [/ability haste/i, 'ability_haste'], [/lifesteal/i, 'lifesteal'], [/omnivamp/i, 'omnivamp'],
];
function parseSelfStatBuffs(md: string): { stat: keyof import('./types.js').ItemStats; perRank: number[] }[] {
  const out: { stat: keyof import('./types.js').ItemStats; perRank: number[] }[] = [];
  const re = /gain\s+(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)+|\d+)\s*%?\s*(?:bonus\s+)?(physical power|magical power|physical penetration|magical penetration|ability haste|lifesteal|omnivamp)/ig;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    const perRank = m[1]!.split('/').map(Number).filter((n) => n > 0);
    const stat = STAT_PHRASES.find(([rx]) => rx.test(m![2]!))?.[1];
    if (perRank.length && stat) out.push({ stat, perRank });
  }
  return out;
}

// Parse heal/shield output the way damage is parsed: find every
// "<values> <PowerTag>(+<ratio>%" group, classify by context (a
// restore/heal verb before it, or "Shield" right after it), and fold
// tick cadences ("every 0.5s for 3s") into per-cast totals. Only
// power-tagged amounts are encoded; HealthText-scaled shields and
// passives are skipped (conservative), never guessed.
function parseHealing(md: string): HealEntry[] {
  const out: HealEntry[] = [];
  const re = /([\d][\d./]*)\s*<(AttackDamageText|AbilityPowerText)>\(\+([\d./]+)%/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    const before = md.slice(Math.max(0, m.index - 60), m.index);
    const afterPlain = md
      .slice(m.index + m[0].length, m.index + m[0].length + 200)
      .replace(/<[^>]*>/g, '')
      .trimStart();
    let kind: HealEntry['kind'] | null = null;
    if (/(?:restor\w*|heal\w*)[^.]{0,30}$/i.test(before)) kind = 'heal';
    else if (/^\)?\s*shield/i.test(afterPlain)) kind = 'shield';
    else if (/^\)?\s*health\b/i.test(afterPlain) && /restor|heal|regen/i.test(before)) kind = 'heal';
    if (!kind) continue;
    const values = m[1]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
    const ratios = m[3]!.split('/').map(Number).filter((n) => !Number.isNaN(n));
    if (!values.length || !ratios.length) continue;
    const tick = afterPlain.match(/every\s+([\d.]+)s\s+(?:for|over)\s+([\d.]+)s/i);
    const ticks = tick ? Math.max(1, Math.floor(Number(tick[2]) / Number(tick[1]))) : 1;
    out.push({
      kind,
      valuesPerRank: values.map((v) => v * ticks),
      scalingPct: (ratios.reduce((s, n) => s + n, 0) / ratios.length) * ticks,
      powerType: m[2] === 'AbilityPowerText' ? 'magical' : 'physical',
    });
  }
  return out;
}

function bestOwnedDamage(ab: OwnedAbility) {
  let best: { values: number[]; scaling?: number; damageType?: string } | null = null;
  for (const d of ab.damage ?? []) {
    if (!d.values?.length) continue;
    if (!best || (d.values[d.values.length - 1] ?? 0) > (best.values[best.values.length - 1] ?? 0)) best = d;
  }
  return best;
}

export interface LoadedData {
  kits: Map<string, HeroKit>;
  items: Map<string, Item>;        // by display name
  itemsBySlug: Map<string, Item>;
  derivedProfiles: string[];       // heroes with no owned profile (derived from omeda)
  staleFallbacks: { slug: string; key: string }[]; // ability numbers taken from stale owned data
  // Current-text damage kept, scaling ratio dropped because the sim has no
  // channel for it (caster armor/health scaling) or the base carried no tag.
  unmodeledScalings: { slug: string; key: string; stat: string;
    sourceText: string; sourcePayload: string; omittedTerms: OmittedScalingTerm[] }[];
}

export function loadData(): LoadedData {
  const ownedAbilities = loadJson<Record<string, { abilities: OwnedAbility[] }>>('data/game-data/hero-abilities.json');
  const profiles = loadJson<OwnedProfile[]>('data/game-data/hero-profiles.json');
  const omedaHeroes = loadJson<OmedaHero[]>('data/catalog/heroes.json');
  const omedaItems = loadJson<{
    game_id: number | null; display_name: string; slug: string; total_price: number | null;
    rarity: string | null; slot_type: string | null; hero_class: string | null;
    stats: Record<string, number> | null;
  }[]>('data/catalog/items.json');

  // Field-recommended ability leveling order (pred.gg recommendedSkills),
  // optional. The skill order is in omeda key labels (RMB/Q/E/R), so it MUST be
  // mapped to the kit's internal keys with the SAME map the abilities use
  // (OMEDA_KEY_MAP) — using a different map silently levels the wrong ability.
  let skillOrders: Record<string, { maxOrder: { key: string }[]; sequence?: string[] }> = {};
  try { skillOrders = (loadJson<{ heroes: typeof skillOrders }>('data/aggregates/skill-orders.json')).heroes ?? {}; } catch { /* optional */ }

  const profMap = new Map(profiles.map((p) => [p.slug, p]));
  const kits = new Map<string, HeroKit>();
  const derivedProfiles: string[] = [];
  const staleFallbacks: { slug: string; key: string }[] = [];
  // Abilities whose damage values are current but whose scaling ratio the sim
  // cannot represent (scales on the caster's own armor/health, or the base is
  // untagged). Damage is understated for these, so they are reported, not hidden.
  const unmodeledScalings: LoadedData['unmodeledScalings'] = [];

  for (const om of omedaHeroes) {
    const bs = om.base_stats;
    const need = ['max_health', 'physical_armor', 'magical_armor', 'attack_speed', 'physical_power', 'attack_range', 'basic_attack_time'];
    if (need.some((k) => !bs[k]?.length)) continue;

    const omAbs = new Map<AbilityDef['key'] | 'BASIC', OmedaAbility>();
    for (const ab of om.abilities ?? []) {
      if (ab.key === 'LMB') omAbs.set('BASIC', ab);
      const key = OMEDA_KEY_MAP[ab.key ?? ''];
      if (key) omAbs.set(key, ab);
    }
    const ownedByKey = new Map((ownedAbilities[om.slug]?.abilities ?? []).map((a) => [a.key, a]));

    // Abilities: omeda numbers first, stale owned values only when the
    // current text does not parse (cooldowns/costs still come from omeda).
    const defs: AbilityDef[] = [];
    const damageTypeVotes = { physical: 0, magical: 0, true: 0 };
    for (const key of ['ALTERNATE', 'PRIMARY', 'SECONDARY', 'ULTIMATE'] as const) {
      const omAb = omAbs.get(key);
      const immobilizes = reviewedImmobilization(om.slug, omAb?.key ?? '', omAb?.menu_description ?? '');
      const owned = ownedByKey.get(key);
      const strict = omAb?.menu_description ? parseDamage(omAb.menu_description) : null;
      // Pattern C runs only where the strict patterns fail; without it these
      // abilities silently fall back to the frozen pre-1.14 owned scrape.
      const parsed = strict ?? (omAb?.menu_description ? parseDamageClauseScoped(omAb.menu_description) : null);
      const droppedScaling = !strict && parsed ? (parsed as { unmodeledScaling?: string }).unmodeledScaling : undefined;
      if (droppedScaling) unmodeledScalings.push({ slug: om.slug, key, stat: droppedScaling,
        sourceText: omAb?.menu_description ?? '', sourcePayload: parsed?.sourcePayload ?? '',
        omittedTerms: parsed?.omittedTerms ?? [] });
      const healing = omAb?.menu_description ? parseHealing(omAb.menu_description) : [];
      const asBuff = omAb?.menu_description ? parseSelfAttackSpeed(omAb.menu_description) : null;
      const targetHealth = omAb?.menu_description ? parseTargetHealth(omAb.menu_description) : [];
      const aoe = omAb?.menu_description ? AOE_RE.test(omAb.menu_description.replace(/<[^>]+>/g, ' ')) : false;
      const statBuffs = omAb?.menu_description ? parseSelfStatBuffs(omAb.menu_description) : [];
      const ownedDmg = owned ? bestOwnedDamage(owned) : null;
      const cooldowns = omAb?.cooldown?.length ? omAb.cooldown : owned?.cooldowns ?? [];
      const costs = omAb?.cost?.length ? omAb.cost : owned?.costs ?? [];
      if (parsed) {
        defs.push({
          key, immobilizes,
          name: omAb?.display_name ?? owned?.name ?? key,
          damagePerRank: parsed.values,
          aoe: aoe || undefined,
          targetHealthPct: targetHealth.length ? targetHealth : undefined,
          scalingPct: parsed.scaling,
          powerScaling: parsed.powerScaling,
          ignoresArmor: parsed.ignoresArmor,
          pctMaxHealth: parsed.pctMaxHealth,
          damageType: parsed.damageType,
          healing: healing.length ? healing : undefined,
          selfAttackSpeedPctPerRank: asBuff?.perRank,
          buffDurationSec: asBuff?.durations[0],
          buffDurationSecPerRank: asBuff?.durations,
          selfStatBuffs: statBuffs.length ? statBuffs : undefined,
          cooldowns, costs,
          maxRank: key === 'ULTIMATE' ? 3 : 5,
        });
        damageTypeVotes[parsed.damageType]++;
      } else if (ownedDmg && (!omAb?.menu_description || /damage/i.test(omAb.menu_description))) {
        // A current non-damaging ability must never inherit damage from an old
        // kit slot (Muriel's E is now Alacrity, not the old damaging bubble).
        staleFallbacks.push({ slug: om.slug, key });
        defs.push({
          key, immobilizes,
          name: owned!.name,
          damagePerRank: ownedDmg.values,
          scalingPct: ownedDmg.scaling ?? 0,
          damageType: ownedDmg.damageType === 'magical' ? 'magical' : ownedDmg.damageType === 'true' ? 'true' : 'physical',
          healing: healing.length ? healing : undefined,
          selfAttackSpeedPctPerRank: asBuff?.perRank,
          buffDurationSec: asBuff?.durations[0],
          buffDurationSecPerRank: asBuff?.durations,
          selfStatBuffs: statBuffs.length ? statBuffs : undefined,
          cooldowns, costs,
          maxRank: key === 'ULTIMATE' ? 3 : 5,
        });
      } else if (healing.length) {
        // Pure heal/shield ability (e.g. Muriel's Alacrity): no damage to
        // parse, but it is the support model's whole point.
        defs.push({
          key, immobilizes,
          name: omAb?.display_name ?? owned?.name ?? key,
          damagePerRank: [],
          scalingPct: 0,
          damageType: healing[0]!.powerType,
          healing,
          selfAttackSpeedPctPerRank: asBuff?.perRank,
          buffDurationSec: asBuff?.durations[0],
          buffDurationSecPerRank: asBuff?.durations,
          selfStatBuffs: statBuffs.length ? statBuffs : undefined,
          cooldowns, costs,
          maxRank: key === 'ULTIMATE' ? 3 : 5,
        });
      } else if (asBuff || statBuffs.length || immobilizes) {
        // Buff or immobilization ability with no damage/heal line (Sparrow/Murdock AS steroid;
        // Feng Mao/Wraith passive power gain): retained so its self-buffs feed the
        // sim, and so it is leveled in the skill order rather than dropped.
        defs.push({
          key, immobilizes,
          name: omAb?.display_name ?? owned?.name ?? key,
          damagePerRank: [],
          scalingPct: 0,
          damageType: 'physical',
          selfAttackSpeedPctPerRank: asBuff?.perRank,
          buffDurationSec: asBuff?.durations[0],
          buffDurationSecPerRank: asBuff?.durations,
          selfStatBuffs: statBuffs.length ? statBuffs : undefined,
          cooldowns, costs,
          maxRank: key === 'ULTIMATE' ? 3 : 5,
        });
      }
    }
    if (!defs.length) continue;

    // Basic attack: ratio from current text, attack type from its header.
    const basicAb = omAbs.get('BASIC');
    const basicParsed = basicAb?.menu_description?.match(/\(\+([\d.]+)%/);
    const ownedBasic = ownedByKey.get('BASIC');
    const basicScalingPct = basicParsed ? Number(basicParsed[1]) : bestOwnedDamage(ownedBasic ?? { name: '', key: 'BASIC' })?.scaling ?? 100;

    const prof = profMap.get(om.slug);
    if (!prof) derivedProfiles.push(om.slug);
    const attackType: 'ranged' | 'melee' = prof?.attackType
      ?? (/Ranged Basic/i.test(basicAb?.game_description ?? '') ? 'ranged' : 'melee');
    const damageType: HeroKit['damageType'] = prof?.damageType
      ?? (damageTypeVotes.physical && damageTypeVotes.magical ? 'hybrid'
        : damageTypeVotes.magical ? 'magical' : 'physical');

    const passive = om.abilities?.find(a => a.key?.toUpperCase() === 'PASSIVE');
    kits.set(om.slug, {
      slug: om.slug,
      name: prof?.name ?? om.display_name,
      attackType,
      damageType,
      roles: (prof?.roles ?? om.roles ?? []).map((r) => r.toLowerCase()),
      resource: bs.max_mana?.length ? 'mana' : 'other',
      basicScalingPct,
      baseStats: bs as unknown as BaseStats,
      passive: passive ? { key: 'PASSIVE', name: passive.display_name ?? 'Passive', sourceText: passive.menu_description ?? passive.game_description ?? '', source: 'catalog', modelStatus: 'source-only' } : undefined,
      abilities: defs,
      recommendedMaxOrder: skillOrders[om.slug]?.maxOrder
        ?.map((o) => OMEDA_KEY_MAP[o.key])
        .filter((k): k is AbilityDef['key'] => !!k && defs.some((d) => d.key === k)),
      // Full 18-level recommended path (the V2 ability chart): which ability gets
      // a point at each level, so the sim levels exactly as the hero is played.
      recommendedSequence: skillOrders[om.slug]?.sequence
        ?.map((k) => OMEDA_KEY_MAP[k])
        .filter((k): k is AbilityDef['key'] => !!k && defs.some((d) => d.key === k)),
      passiveSelfShieldPctMaxHealth: parsePassiveSelfShield(om.abilities?.find((a) => a.key === 'Passive')?.menu_description),
      abilitySource: defs.length && staleFallbacks.some((s) => s.slug === om.slug) ? 'mixed' : 'catalog',
    });
  }

  // Items: omeda only. Current-patch stats, direct snake_case keys.
  // Still-unmodeled keys (mana/health regeneration, magical_lifesteal)
  // are dropped; the support stats entered the model with backlog item 7.
  const items = new Map<string, Item>();
  const itemsBySlug = new Map<string, Item>();
  for (const raw of omedaItems) {
    if (!raw.display_name) continue;
    const s = raw.stats ?? {};
    const stats: ItemStats = {
      physical_power: s.physical_power ?? 0,
      magical_power: s.magical_power ?? 0,
      attack_speed: s.attack_speed ?? 0,
      critical_chance: s.critical_chance ?? 0,
      // Hybrid Penetration (1.18.2) grants that amount of BOTH penetrations.
      physical_penetration: (s.physical_penetration ?? 0) + (s.hybrid_penetration ?? 0),
      magical_penetration: (s.magical_penetration ?? 0) + (s.hybrid_penetration ?? 0),
      ability_haste: s.ability_haste ?? 0,
      health: s.max_health ?? 0,
      physical_armor: s.physical_armor ?? 0,
      magical_armor: s.magical_armor ?? 0,
      max_mana: s.max_mana ?? 0,
      lifesteal: s.lifesteal ?? 0,
      omnivamp: s.omnivamp ?? 0,
      heal_shield_increase: s.heal_shield_increase ?? 0,
      gold_per_second: s.gold_per_second ?? 0,
      tenacity: s.tenacity ?? 0,
      movement_speed: s.movement_speed ?? 0,
    };
    const item: Item = {
      slug: raw.slug,
      name: raw.display_name,
      gameId: raw.game_id,
      totalPrice: raw.total_price ?? 0,
      rarity: (raw.rarity ?? '').toUpperCase(),
      slotType: (raw.slot_type ?? '').toUpperCase(),
      stats,
      family: FAMILY_PREFIXES.find((f) => raw.display_name.startsWith(`${f} `)) ?? null,
      antiHeal: raw.display_name.startsWith('Tainted '),
      heroClass: raw.hero_class,
    };
    items.set(item.name, item);
    itemsBySlug.set(item.slug, item);
  }

  return { kits, items, itemsBySlug, derivedProfiles: derivedProfiles.sort(), staleFallbacks, unmodeledScalings };
}

export function completedItems(data: LoadedData): Item[] {
  return [...data.items.values()].filter((i) => {
    if (EVOLUTION_TARGETS.has(i.slug)) return false;  // evolved form, not directly bought
    if (!(i.rarity === 'EPIC' || i.rarity === 'LEGENDARY')) return false;
    if (!(i.slotType === 'PASSIVE' || i.slotType === 'ACTIVE')) return false;
    if (i.totalPrice <= 0) return false;
    // Statless cheap actives (Divine Potion, 250g) are inventory slots,
    // not build slots: with no stats and no curated effects they carry
    // zero sim value but used to dilute the popular-build baseline.
    const hasStats = Object.values(i.stats).some((v) => v !== 0);
    if (!hasStats && i.totalPrice < 1000) return false;
    return true;
  });
}
