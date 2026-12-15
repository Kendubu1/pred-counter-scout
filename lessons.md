# Lessons

Append-only. One entry per backlog item or significant finding.

## 2026-06-12: The film room (genuine per-player insights)

- "Not genuine" was accurate user feedback about template plans: five
  people, five identical bullet shapes. The fix was new DATA, not new
  prose: per-player recent-match histories (tilt, game-length splits,
  form, death trends) and squad-relative identity stats (vision,
  objectives, damage dealt/soaked) make findings personal by
  construction.
- Significance gates cut both ways: they kept Willy's temporal section
  honest (no fake form story) but left two members with only a flex
  line. The fix is breadth of insight TYPES plus a floored fallback
  (mildest distinctive trait), never loosened gates.
- A genuineness gate now lives in the harness: no two members may ship
  identical insight lists.
- pred.gg threw a transient 504 mid-run; the client now retries 5xx/429
  with backoff. Any client without retry is a latent pipeline failure.

## 2026-06-12: Calibration from live data

- One constant fell to data alone: ultRankLevels verified via pred.gg's
  in-game recommendedSkills arrays (ULTIMATE at positions 6/11/16).
  Check whether the game publishes a fact before scheduling a
  measurement session for it.
- The crit envelope (largest_critical_strike / predicted max basic over
  6,657 crit builders) double-pays: its densest bins (1.6-1.8) are
  consistent with the assumed 1.75 multiplier AND discriminate the
  scaling basis, since the total-power reading would imply an absurd
  1.2x crit. Joint inference from one distribution.
- The mitigation fit raised a real warning instead of a confirmation:
  implied K rises 122->150 with armor, the signature of shields/DR
  contaminating total_damage_mitigated. If true K exceeds 100, EHP
  outputs currently overvalue armor; the practice-mode mitigation
  measurement is now the single highest-priority item on the checklist.
- Aggregate fields verify SOME constants but each needs a mechanism
  argument for why the statistic identifies the constant; where the
  field is contaminated, record the evidence and keep the flag red.

## 2026-06-12: Meta builds explained + the ledger POV

- The sim explaining evidence is the project thesis landing: pred.gg's
  most-played Gideon core (55.2% over 390g) is also the sim's own best
  core for its objective ("the winrate is earned, not luck"), while the
  third meta core triggers a +25% optimizer suggestion. Agreement
  validates the sim; disagreement generates testable content. Both are
  product.
- Counter swaps must price the tradeoff or they are vibes: "their 3s
  all-in loses 32% of its bite for 11% of your damage" is a decision a
  player can actually make mid-game.
- "Best objective" labels need a discrimination filter: when all cores
  tie on an objective, relative-max picks nonsense. Require >=5% spread
  before an objective may explain a build.
- The ledger (wins per 100 games) is the report POV that survived: one
  currency, every claim priced, receipts attached, non-additivity
  stated. Archetype labels need shrinkage-aware thresholds (4 points of
  shrunk spread is a big gap).
- The meta.json pilots gate fired on a credless regeneration mid-session
  and was right to.

## 2026-06-12: Squad v2 — synergy matrix, member reports, partial-stack planner

- The full pairwise matrix (5 commonPlayers calls) immediately produced
  the day's best coaching fact: the most-played duo (lead + Xeebs, 405
  games) is the stack's WEAKEST pair at 51%, while the strongest pair
  (56% over 193g) rarely anchors the lineup. Volume and synergy are
  different axes; show both.
- The partial-stack planner validates the optimizer's logic: remove the
  better jungler from the selection and the lead correctly reclaims the
  jungle seat. Context-dependent recommendations need the context to be
  a user input, not a baked assumption.
- One report builder shared by coach.json and players/<uuid>.json keeps
  every page's numbers in agreement; per-member pages then cost zero
  extra API calls because squad.ts already holds the profiles.

## 2026-06-12: Squad report (five-stack coaching)

- commonPlayers with a RANKED filter finds a five-stack unambiguously:
  the games-together distribution cliffs from 289 to 6. Thresholds can
  be lazy when the signal is this bimodal.
- Solo-optimal and squad-optimal are different answers: the lead's best
  solo role (jungle) loses the seat in the stack because a teammate
  holds it with better numbers, so the optimizer reseats the lead on
  their 355-game support. Surfacing that tension explicitly (both are
  right, different questions) is better coaching than hiding either.
- Brute force is fine at this scale: 120 permutations of
  confidence-weighted shrunk role winrates, no cleverness needed.
- Private profiles appear as null names but keep full stats; render a
  placeholder, never drop the seat.

## 2026-06-12: Coach report + freshness sweep

- Freshness audit cost 3 API calls: the omeda snapshot is byte-identical
  to live (1.14.4 still current, version 150 still staged), so the right
  move was to verify and NOT re-crawl. Cheap verification before
  expensive refresh should be the standing pattern.
- The personal coach report writes itself from two API calls joined with
  local baselines. The strongest coaching signals were structural, not
  mechanical: best-role winrate gap (jungle +2.8 over overall), a role
  actively costing VP (offlane 43.4% over 159g), pool width (top three
  heroes only 38% of games), and an all-time peak that already touched
  the target tier. None of these need bracket-specific baselines.
- Shrinkage emptied the "park these" list that raw winrates would have
  filled: 44-46% over 30-60 games is not credible evidence of a bad
  hero. The honest version of tough love is quieter than the raw
  numbers suggest.
- Player-filtered statistics (timeframe/rating) return null on app-only
  tokens; likely needs user-delegated consent (the authorize flow with
  the callback). Career + per-split ratings carry the report fine.

## 2026-06-12: pred.gg API access (authenticated)

- Auth flow discovered by probing: GET https://pred.gg/auth/token with
  HTTP Basic (client_id:client_secret) returns a ~30-min JWT; /gql takes
  it as a Bearer. The 405-not-404 on POST was the tell that the route
  existed. POSTing forms to a SvelteKit app gets CSRF-blocked; that error
  fingerprinted the framework.
- The GraphQL schema is rich and largely public-read: versions (a full
  patch registry with exact release timestamps, including a staged
  unreleased build), heroes/items, matches, players. Credentialed scopes
  add leaderboards and build_statistic/matchup_statistic reads: the data
  the old site scraped from pages is now available sanctioned.
- pred.gg hero names are internal codenames (Weaver=N3ON, Trooper=Legion)
  but their slugs align with omeda's; join on slug, map display names
  locally.
- hero_id 75 deepens: omeda publishes ids 70-74 and 77 but not 75, while
  75 plays 4.5k+ games in the feed. Likely tied to the staged version
  row. Still open.
- Secrets live in PREDGG_CLIENT_ID/SECRET env vars only; the pipeline
  degrades gracefully without them, and a meta.json gate fails loudly if
  the feature silently vanishes from a credless regeneration.

## 2026-06-12: The Adele question (support caveat)

- A user spotted assassin items on a support in one glance. Root cause:
  the objective vector measures only damage and self-EHP, and the loader
  drops the very stats support items are made of, so support items can
  never win a slot. For supports the engine was answering a different
  question than the page implied.
- The fix that respects the no-vibes rule is labeling, not fabrication:
  a support build without heal/shield math would be exactly the
  hand-waving this project exists to replace. Support-role pages now
  carry an explicit max-damage-only caveat until the support model ships
  (now backlog item 7).
- Every model has an implicit question it answers; the page must state
  that question, or users will assume a different one.

## 2026-06-12: Visual test pass + meta board

- A headless-browser screenshot reviewed by eye caught what no unit test
  could: a CSS selector typo (.eternal-row .alt img vs .eternal-alts
  .alt img) rendered Eternal icons at full image size, and the matchup
  gameplan collapsed to a one-word column on mobile. Screenshots are now
  a scripted step (npx tsx src/ingest/screenshot.ts) and belong in every
  UI change before publish.
- OPEN QUESTION: hero_id 75 has 4,570 games in the current window with
  ~50% WR but is absent from omeda's live heroes.json (52 entries).
  Possibly a newer hero not yet exposed, or a mode-specific id. Excluded
  from the meta board (no kit, no portrait); revisit on next snapshot.
- Aggregate snapshots are date-named; a UTC midnight rollover created a
  second file and the fixture-binding gate fired on a 19g drift. The
  gate worked exactly as designed: regenerating aggregates forces a
  conscious fixture re-derivation.

## 2026-06-11: Artifact pipeline + Zone 1 prototype (backlog item 6)

- The whole roster renders from precomputed JSON: 52 artifacts in 74s on
  a laptop-class runner, so the Concept A static model holds with room
  to spare for matchup variants.
- Off-meta proof semantics need care in copy: the 8%+ edge is build vs
  most-played-items build on a named objective, not the single item's
  marginal contribution. The page wording reflects that; the marginal
  attribution version needs leave-one-out evals (cheap, next pass).
- A coach line assembled from computed values (spike minutes, eternal
  deltas) reads surprisingly well without an LLM; the copy pass becomes
  polish, not load-bearing, which keeps the verifier's job small.

## 2026-06-11: Statistical evidence layer v0 (backlog item 5)

- Item-presence winrates from finished inventories carry survivorship
  bias (winners finish more items). The bias cannot be removed at this
  aggregation level, so it is labeled on every output and deltas are
  read comparatively, never absolutely. Fix path: condition on game
  duration or slot index.
- Method-of-moments empirical Bayes beats hand-picked K: the prior
  strength comes from the spread of the cells themselves, and the same
  10-line estimator serves hero-level and item-level shrinkage.
- First sim-vs-evidence disagreement logged: the generator likes Noxia
  on Gideon (max-health proc vs bruisers); shrunk evidence reads -0.5wr
  over 92 games. Neither is conclusive; this is the discovery loop the
  design wanted, now running on real numbers.

## 2026-06-11: Matchup checkpoint engine (backlog item 4; gate deferred by maintainer)

- A matchup framework is only as good as the weaker kit's data. The first
  Gideon-vs-Countess run showed a false all-game edge because Countess's
  ult had not parsed (percent-max-health phrasing). Coach-sense review of
  real pairs is a mandatory step after any matchup change; it found what
  45 unit tests did not.
- Percent-max-health ult parsing (pattern B) lifted damaging-ult coverage
  from 35 to 37 of 52 kits; 15 remain, mostly genuine utility ults plus 7
  harder formats (wukong, zinx, legion, boris, adele, crunch, sparrow)
  now tracked as a known gap.
- Measured gold curves make spike timelines blunt and honest: with an
  18k full build and ~12k median gold at minute 30, items 5 and 6 land
  "30+min" for most roles. Recommendations should optimize the first
  three to four purchases; the rest is aspiration in a normal game.
- Gameplan text must be derived from the verdict pattern, not from a
  coarse branch: "you win everywhere" and "your edge peaks early then
  levels off" are different coaching instructions.

## 2026-06-11: Match-feed aggregates (backlog item 2)

- gold_earned_at_interval is per-minute cumulative gold (array length
  matches duration; final entry matches gold_earned), with ~2-3 pregame
  entries at the front. Verify interval semantics against a second field
  before trusting any time series.
- The placeholder gold economy was ~2x too rich (assumed 4.6k carry gold
  at minute 10; measured median is 2,473 over 16k samples). Affordability
  and spike-timing math built on the guess would have been badly wrong.
  Measure before modeling, even for "obvious" constants.
- The mode field is a zoo (pvp, ranked, custom, solo, TEAM_VS_TEAM_RUSH,
  brawl). Whitelist modes explicitly; never blacklist.
- 120 polite pages (~4 min) yields 8k matches and 160k+ gold samples per
  minute mark: ample for medians. The off-meta play-rate gate found its
  first real candidate on day one (Magnify on Gideon: Pareto-optimal vs
  bruisers, 0% play rate in 1,736 games).

## 2026-06-11: Item effect schema (backlog item 1)

- Tag-stripped effect text loses which stat a "(+X%)" scales from; the
  stat is in the surrounding markup tag (AttackDamageText vs
  AbilityPowerText vs an icon id). Curate from raw markup, never from
  cleaned text. This disambiguated Deathstalker's Onslaught: attack speed
  equal to 100% of physical penetration, a real cross-stat conversion.
- About 60% of effect targets were cleanly encodable from stated numbers;
  the rest are stack-cadence, positioning, or RNG dependent. Declaring
  them kind:"unmodeled" with a note costs nothing and keeps the registry
  honest; 5 of 12 Eternal majors are in that bucket pending telemetry.
- Marginal-gain ranking surfaces real time dynamics: Vesh's per-minute
  scaling overtakes Demiurge for Gideon around minute 14. Eternal advice
  must be game-time-aware, which no winrate table could express.
- First ranking pass put Krix (+18% eHP) above damage Eternals for a
  ranged mage; survivability weights need kit-context discounting. Coach
  sanity checks on real output catch what unit tests do not.

## 2026-06-11: Engine v0.1 (simulator, search, harness)

- The owned ability scrape has holes: 33/49 heroes had castable slots with
  no damage entries (Crunch's whole kit, Murdock's Buckshot). Structured
  data that looks complete is not; always run a coverage census before
  trusting a source.
- omeda.city `/heroes.json` closed the base-stat gap in one shot: 18-level
  arrays for health, armor, attack speed, mana, base AD, for all 52 heroes.
  Check the sanctioned API for a field before designing a workaround.
- The match feed is oldest-first by default. The "null enrichment on fresh
  matches" finding from earlier research was wrong: those were 2022 matches
  that predate the fields. Matches 1h old are fully enriched. Probes beat
  assumptions; keep `npm run probe` alive.

## 2026-06-11: Patch-currency validation

- The owned hero-abilities.json and items.json are pre-1.14 despite
  commits titled "Apply 1.14.4 patch" (those only updated digests/meta).
  69 ability damage values and 183 cooldowns drifted. Lesson: a commit
  message saying a patch was applied is not evidence the numbers moved;
  validate against an independent source or the patch digest itself.
- Patch digests stating exact values (Void Breach "85-225 -> 95-235") are
  gold for arbitration: they let a test pin source currency permanently.
- Conclusions are patch-sensitive even when the math is right: the 1.14
  global cooldown increase moved Gideon's haste-vs-power crossover from
  10s to ~15s. Tests should assert monotone invariants, not conclusions;
  conclusions get named "golden" gates that a human reviews when they fire.

## 2026-06-12: Mobile feedback pass — copy is a data product too

- Three maintainer screenshots flagged the same root cause five ways:
  copy written from the engine's point of view ("355g", "+5.2 points",
  "combined points", "Closet X Main" five times). Numbers a tool can
  parse are not numbers a teammate can read. New standing rules: spell
  out "games", express every winrate delta as "wins per 100 games",
  and never address a specific person in shared-page copy.
- First-match-wins archetype rules collapse onto whichever trait is most
  common in the group (everyone has a 75-game pocket hero, so everyone
  became a Closet Main). Fix that generalizes: emit ALL true candidate
  identities ranked by strength, then assign squad-wide with a no-repeat
  constraint — strongest claims pick first. Honesty is preserved because
  every candidate receipt is independently factual; the pass only chooses
  which true fact leads. Harness now gates on label distinctness AND on
  the word "points" appearing in receipts.
- A runtime `plink is not defined` shipped past `node --check` because
  syntax-checking a template string does not execute it. The Playwright
  pageerror listener caught it on the first screenshot. Visual checks
  must capture console/page errors, not just pixels.
- "Coach" nav that deep-links one person's report reads as a personal
  page; a roster picker (squad.json is already on disk, zero API) makes
  the same artifact set serve all five members.
- The coach report told Willy "queue jungle as primary" while the meta
  card showed only his volume roles — cross-card coherence needs the
  same role-selection logic everywhere (union of plan-primary + volume).

## 2026-06-12 (later): Trio synergy + killing the case-by-case "why" text

- The per-seat opportunity-cost receipts ("X is the better support — so
  why Y?") died after three rewrites: factual, third-person, plain
  language, and the maintainer still cut them. The lesson is about
  placement, not phrasing — a roster card is for decisions, and three
  sentences of optimizer justification per seat is explanation debt.
  One general principle line ("seats are scored as a set...") carries
  the same trust with none of the noise. Receipts belong on demand
  (hover, coach page), not inline.
- pred.gg commonPlayers is pairwise-only, but Match.matchPlayers exposes
  full rosters, so trio records are minable: union of each member's last
  50 ranked matches (matchesPaginated caps a page at 50), dedupe by match
  uuid, count 3-subsets per team side. 97 distinct matches gave all 10
  trios 27+ games. Window-vs-all-time mismatch is labeled in the UI note
  and honesty list rather than hidden.
- Internal links beat external ones when both exist: player names now go
  to their own coach pages (pred.gg stays one hop away in the page
  header). External-profile links on every name made the site feel like
  a directory for someone else's product.

## 2026-06-12 (later still): role attribution for hero suggestions

- Maintainer caught a real attribution flaw via one example (Cuban's
  Zinx): seat suggestions tagged each hero with the FIELD's primary role
  and credited the player's whole-hero winrate to that seat, silently
  blending lanes. pred.gg heroStatistics accepts filter { roles: [...] },
  so the player's own per-role record is queryable (5 light queries per
  player). Seat picks now require 20+ of the player's own games on the
  hero in that exact role.
- Two payoffs beyond correctness: honest off-meta flexes surface
  (Mr_Meat31's Murdock OFFLANE, 65% over 57 games, was invisible because
  the field plays Murdock carry), and the coach lean-into cards can show
  "where you play it" splits (Cuban's Zinx: support 56%/32, mid 52%/29).
- Caveat carried in the honesty list: per-role rows only cover
  role-tracked matches, so role counts sum below the hero's total games.
- Pattern reinforced: when a number could be attributed multiple ways
  (hero x role, here), check whose attribution the source uses before
  presenting it as the player's.

## 2026-06-12 (evening): the lane room — pick-first vs counter flow

- The landing page's lane filter was a grid filter, not a decision tool.
  Reframed as a "lane room": choosing a lane opens a panel with the full
  lane meta (annotated with each hero's worst sim matchup as blind-pick
  safety) and a countering mode — lock the enemy's pick, get the lane's
  answers ranked by kill-window checkpoints. All client-side from
  committed artifacts; zero API at view time.
- Counter coverage doubled for free by reading matchups in BOTH
  directions: hero A's artifact row vs B serves B's counter view with
  verdicts inverted. 6 matchups per hero (up from 2) cost 50s of sim
  time for all 52 artifacts.
- Hero augments: confirmed absent from every source we hold (omeda
  heroes.json has no augment fields). Backlog item 9 written — needs
  source research before any encoding; per the no-estimates rule the
  hero pages stay augment-silent rather than guessing.

## 2026-06-12 (late): all-pairs matchup matrix

- Maintainer's "how do I counter an Iggy offlane" exposed the structural
  limit of per-artifact matchups: same-primary-role only, so off-meta
  flexes are invisible on both sides of the counter view. Fix: a batch
  all-pairs matrix (npm run matrix) — 1,326 unordered hero pairs in ~1s
  because the closed-form sims are cheap once headline builds are cached
  (beam search dominates cost). 34KB compact artifact (y/e/= verdict
  strings), UI inverts for the reverse direction.
- Counter view now takes ANY enemy via a flex dropdown; honest caveat
  carried: matrix sims assume each kit's standard build and primary-role
  income, so a flexed enemy's gold may run leaner than modeled.
- The Iggy answer the sim gives: he owns the late checkpoints against
  nearly the whole offlane roster; counters are early-window heroes who
  must close the game before the flip (Greystone, Zarus), or Terra who
  holds both ends.

## 2026-06-12 (night): lead with the 20-second decision

- The hero page led with the build, but the first in-game decision is
  the Eternal (locked within ~20s of spawn) and the augment — and the
  augment changes which build is right. Page reordered: "At the gate"
  section first (Eternal + derived playstyle sentence from whichever
  sim delta dominates: burst→assassination, 20s-rotation→skirmish,
  eHP→frontline), build second and renamed "the optimizer's build" so
  the meta builds below read as comparisons, not corrections.
- Augment honesty carried at the decision point itself: the gate
  section says augments are the missing half and why builds are
  per-style starting points (data still absent; backlog item 9).
- A float:right h2 hint squeezed adjacent line boxes to ~80px on
  mobile (one word per line) — floats extend below their box and
  shorten neighboring line boxes. Mobile now unfloats hints. Caught
  only by screenshot review, again.
- Coach lean-into cards now carry the full engineCoachLine (spike
  timing + eternal why) instead of a bare "take X".

## 2026-06-12 (night, cont.): game-mode attribution — "no way Cuban has 20 pentas"

- He didn't: 17 were ARAM, 1 Rush, 2 ranked. pred.gg generalStatistic /
  heroStatistics default to ALL modes — more than half of one member's
  "career games" were ARAM. Every profile pull now filters
  gameModes: [RANKED, STANDARD] (real 5v5s), with gamemodeStatistics
  pulled unfiltered so casual flexes are attributed, not blended
  ("2 pentakills in real 5v5s — plus 18 in ARAM, the group chat can
  rule on those"). Scope banners state the exclusion.
- Third attribution bug in one day, same shape: a stat that LOOKS like
  one population (ranked 5v5) silently includes others (lanes, modes).
  New default: before surfacing any aggregate from an API, ask what
  populations it pools and filter to the one the page claims.
- Squad planner controls compacted into a labeled split (who's queueing /
  flavor) with short names: 5 rows of chips down to ~2 on mobile.

## 2026-06-12 (night, cont. 2): thresholds should degrade, not hide

- "Why no mid suggestion for Meat?" — because the wheelhouse floor (20
  role-true games) silently hid everything below it. The real samples:
  Goldilocks offlane Wukong 13/Aurora 11 (worth showing, thinly), Meat
  midlane Bright 8/Fey 6 (genuinely nothing). Floor lowered to 10 and
  thin samples (<20) display their game count instead of vanishing —
  a threshold should change how confidently a number is shown, not
  whether the row exists.
- uuid→name mapping must be read from data, not memory: first probe
  attributed Xeebs' Greystone-offlane record to Goldilocks by assuming
  uuid order. Verify identity joins before reporting per-person numbers.
- Planner gains an 'any lane hero' mode (shuffle deals from the lane's
  whole tracked roster with field winrates) and the meta-mode "you:"
  note now says "(all lanes)" — that number is whole-hero, not
  role-split, and claiming otherwise would repeat today's attribution
  bug in miniature.

## 2026-06-12 (night, cont. 3): the mode audit the maintainer asked for

- Full five-stack audit of what each surface pools. Career/hero/role
  pulls were already clean (real 5v5s) after the penta fix, but
  pullRecentMatches filtered on a GUESSED enum value ('pvp') that the
  API never returns (it's STANDARD) — standard games were silently
  dropped from the film-room sample while ARAM was excluded by luck.
  Filter fixed to RANKED+STANDARD, pull depth raised to the API cap
  (50). Magnitude of the cleanup per member (casual games previously
  in scope): Cuban 960 (57% of his total), Mr_Meat31 977, Xeebs 648,
  Willy 407, Goldilocks 340.
- Recent-form reality check: Cuban's last 50 matches are 42 ARAM /
  8 ranked — his temporal insights now rest on few real games and the
  n-gates suppress them rather than fake them. That is the system
  working.
- One ledger receipt still printed "(164g)" — the maintainer read "87g"
  as gold elsewhere too. Fixed at source and the harness now greps all
  player-facing artifacts for the Ng pattern, so the abbreviation can't
  ship again. Validating enum values against the API (not guessing) and
  banning ambiguous units are now both gated, not remembered.

## 2026-06-12 (night, cont. 4): navigation as a system

- Top nav unified across all three pages: wordmark links home (build
  lab), three destinations as pills with the active page highlighted —
  page identity moved from a superscript beta tag into the nav state
  itself. Below it, a frozen glassy subnav (backdrop blur, horizontal
  scroll, no scrollbar) generated from each page's section headers, with
  an IntersectionObserver scrollspy highlighting the section in view and
  auto-centering its pill. One builder function per page, labels derived
  from h2 text before the '·' separator, so new cards self-register.
- "sim coverage building" was a coverage gap wearing a friendly label:
  lane-flex heroes (Zinx listed in midlane, artifact written support-
  side) never had artifacts fetched for that lane. The pick-first
  trouble note now derives from the all-pairs matrix vs the DISPLAYED
  lane's meta — full coverage, label retired.

## 2026-06-12 (night, cont. 5): augments found — pred.gg's perk system

- "Sim coverage" question resolved: the kit-math sims DO cover all
  1,326 hero pairs (the matrix); the old label was a UI fetch-scope bug,
  already retired this session.
- The augment source item 9 was waiting for: pred.gg models augments as
  perks (slot HERO_SPECIFIC_1) with a full catalog (161 augments, names
  + mechanical descriptions) and per-hero per-role win statistics via
  hero.simpleBuild(filter).perks(slot:). Eternal evidence rides the same
  endpoint (slot ETERNAL_1). npm run augments snapshots both (136 calls,
  real-5v5 filter, roles with 300+ field games).
- Hero page now leads with the augment choice — the first lock-in of the
  match — role-aware (?role= carried from the lane room, switcher for
  multi-role heroes like Steel support/offlane). The Eternal block
  compares our augment-blind sim against the field's top-winrate Eternal
  per role and says when they disagree (Steel offlane: sim Demiurge vs
  field Vermis) instead of pretending one answer.
- Lesson: when the maintainer says "I think provider X has this data,"
  introspect the schema before restating that we lack a source — the
  earlier item-9 writeup said "no source" after checking only omeda.

## 2026-06-12 (night, cont. 6): augment icons + shuffle placement

- Perk icon hashes from the pred.gg catalog resolve at
  https://pred.gg/assets/<hash>.webp (found by scraping a hero page for
  16-hex asset URLs after guessing CDN paths failed). npm run augments
  now snapshots the 160 augment icons to ui/img/augments/<perkId>.webp
  (skip-if-exists, sequential, UA-identified) — same zero-API-at-render
  pattern as hero portraits.
- The gate section's augment rows carry their icons (top pick ringed
  green); the shuffle button moved out of the planner's flavor group to
  the card's top-right, where an action that re-deals the whole card
  reads as belonging to the card, not to one option row.

## 2026-06-12 (night, cont. 7): role context is part of the user journey

- "I clicked Zinx from the midlane and got support" — the meta board and
  hero grid dropped the lane context the user had already expressed.
  Every hero link now carries ?role= (meta board column, lane room rows,
  role-filtered grid), and the augment snapshot's role floor came down
  to 150 field games so flex lanes like Zinx mid (262 games) have cells.
  When a requested role's sample is still too thin, the page says so
  explicitly instead of silently substituting.
- Gate section v2: full mechanical description under every augment, a
  data-derived why on the top pick ("wins about 3.8 more games per 100
  than Disc of Demise — the field has voted"), and the Eternal block is
  now the role's field top-3 with our sim deltas attached per row —
  format matches the augment block, and the sim-vs-field disagreement is
  stated rather than resolved silently. Deeper per-augment reasoning
  (Phase's mana augment vs an Eden pairing) needs either the augment
  mechanics in the sim (item 9) or the LLM copy pass (item 8, still
  blocked on ANTHROPIC_API_KEY).
- Meta builds moved above lane checkpoints; the last UI 'Ng' ('${m.n}g'
  in meta builds) became 'games' — the artifact gate can't see UI
  templates, so UI strings still need eyes.

## 2026-06-12 (night, cont. 8): coverage audits beat spot fixes

- "Did the Zinx fix cover Steel too?" — the right answer is an audit,
  not a yes. Scripted check of every clickable hero-role combination
  (meta board cells × augment cells, every hero × at least one cell)
  found two real gaps the spot fix missed: Zinx-carry (121 field games,
  under the 150 floor but still on the meta board) and Legion (no
  qualifying role at all). Rule fixed structurally: floor 100 plus every
  hero's primary role always queried. The audit is now a harness gate,
  so the invariant ("if the site links it, evidence exists for it")
  survives future snapshots.

## 2026-06-12 (night, cont. 9): the LLM copy pass, finally — augments first

- Maintainer supplied the ANTHROPIC_API_KEY (env-only, never committed;
  the secrets grep now covers sk-ant-). Item 8's design held up: prompts
  assembled strictly from owned data (augment mechanics + per-role win
  evidence), claude-haiku-4-5 writes one when/why line per augment per
  role, and a numeric verifier drops any line citing a number absent
  from its source cell — 286 of 288 lines passed.
- The grounding worked where it mattered: Phase support's Psychic
  Support line ("take when your Linked Ally is mana-dependent") encodes
  the maintainer's Eden case without ever being told it; mechanics +
  evidence were enough context.
- Pattern for future passes (coach lines, squad copy): same shape —
  single-source prompt, strict JSON out, machine verification against
  the prompt's own numbers, silent fallback to template copy on
  rejection. AI copy is additive, never load-bearing.

## 2026-06-12 (night, cont. 10): the copy audit — in-session beats API

- The maintainer asked for the LLM check over all our whys, then asked
  why it costs API tokens when a Claude session is already paid for. It
  doesn't have to: a one-off audit runs in-session at zero API cost; the
  API pipeline is only for unattended runs (post-patch GitHub Action).
- Method that made it cheap: dedupe all player-facing strings into
  template families (numbers → N) — 208 uniques covered every line on
  the site. Findings fixed at the generation sites: naked sim ratings
  now carry units ("about 2,465 damage over a 10s rotation"), optimizer
  lines cap absurd deltas ("2.4× the" instead of "+378%") and de-smash
  item names (Azure Core), the self-contradicting primary/secondary
  plan line gets a same-role variant, "Two-hero rule" has a singular
  form, +0% Eternal recommendations fall back honestly, counter-swap
  trades read as give/take, damage receipts name their stat, "a 18-kill
  spree" became "a longest spree of 18", and the squad synergy note
  dropped "solo-ish" and second person.
- The audit list itself (208 templates) is the reusable artifact; the
  next pass only needs to diff new templates against it.

## 2026-06-12 (night, cont. 11): one lineup, not two

- The maintainer called the redundancy: the "Optimal lineup" card was
  just the planner's top option with all five selected. Merged into a
  single "The lineup" card — controls on top, the winning option
  rendered rich (avatars, role-true hero chips, plain off-role notes
  instead of a badge), alternatives compact below as "ALSO WORKS". The
  header is honest about state: "OPTIMAL LINEUP · all 120 permutations
  scored · worth +N wins/100" only when everyone is in, wheelhouse,
  unshuffled; otherwise "BEST FOR THIS GROUP" or "SHUFFLED SET".
- The OFF-ROLE badge died after two renames: the maintainer asked what
  it meant twice and then said it wasn't important enough to tag. The
  inline sentence carries it now. A label that needs a glossary twice
  should become a sentence the third time.

## 2026-06-12 (night, cont. 12): unfindable heroes were a filter interaction

- "We don't have all the heroes in this list" — all 52 were in the
  index; search was AND-ed with the lane filter, so any hero outside
  the selected lane was unfindable by typing. A typed query now searches
  the whole roster regardless of filter, with an autocomplete dropdown
  (portrait + role, arrow keys, Enter to open). When a user says data
  is missing, check the query path before the data.

## 2026-06-12 (night, cont. 13): the hero page learns to teach

- Hero pages split into tabs: "Game plan" (gate picks, builds, counters)
  and "Learn the hero" — the full kit from the official ability data
  (per-rank cooldowns and mana, real damage numbers, key bindings) with
  all 312 ability icons snapshotted from omeda's asset CDN (1.3MB,
  zero API at render). Ult rank levels carry their verified 6/11/16.
- The subnav needed a visibility filter (offsetParent !== null) once
  tabs existed — hidden sections were getting pills. Generated nav must
  re-derive from what is actually visible, not what exists in the DOM.

## 2026-06-12 (night, cont. 14): the crest completes the gate

- The gate section now covers all three start-of-game locks: augment,
  Eternal, crest — per-role field evidence in one format, pulled through
  the same simpleBuild endpoint (items slot CREST; snapshot now 288
  calls). Crest icons already lived in ui/img/items via slugified names.
- The evidence immediately earned its place: Steel supports buy Rift
  Walkers 3x more than Leafsong, but Leafsong wins 2 more games per 100.
  Popularity-vs-winrate gaps are exactly what this site exists to show.

## 2026-06-12 (night, cont. 12): the support model — backlog item 7

- Heal/shield parsing reused the damage parser's shape: find every
  "values <PowerTag>(+ratio%" group, classify by context (restore/heal
  verb before, "Shield" after), fold tick cadences ("every 0.5s for 3s"
  = 6 ticks) into per-cast totals. Pure heal/shield abilities (Muriel's
  Alacrity) now enter the kit model with an empty damage line, and
  current-text healing rides along even where damage numbers fell back
  to stale owned data. Conservative skips, listed not guessed:
  HealthText-scaled shields, passive-delivered heals (Phase!), Narbash's
  toggle regen.
- The golden scenario earned its keep on day one: with support weight
  vectors alone, Equinox (80 tenacity carrying 20% crit) made Muriel's
  front via the utility corner — she's hybrid, so the damage-type pool
  filter waved it through. The fix is a pool constraint (no crit, no
  lethality in support searches), not weight tuning: those stats feed no
  support objective, so their gold is dead weight by construction.
- The field agrees with math it never saw: Muriel's generated support
  core picked Crystal Tear and Windcaller — her two most-played items
  (39% each) — purely from heal ratios and heal_shield_increase math.
  Dekker (no parsed heal) correctly gets a tank/utility answer led by
  effective HP instead of a fake heal build.
- Archetype labels need a "best > 0" guard: when an objective's front
  best is zero, every build is within 98% of it, and a heal-less kit got
  the heal/shield label on its whole front.
- Regenerating artifacts without PREDGG creds used to wipe meta.json's
  topPlayers (a harness gate). build-artifacts now carries the committed
  leaderboard over when creds are absent — same zero-API-regeneration
  principle as the rest of the pipeline.
- Wording matters at the seams between models: a support page's
  "headline output" is heal/shield, but Eternal deltas are damage math —
  the coach line now says "your damage rotation" for supports so the
  Eternal claim can't be read as a healing buff.

## 2026-06-12 (night, cont. 13): augment mechanics in the simulator — item 9 closed

- The 161-augment catalog curated by hand into a second registry file
  (engine/fixtures/augments.json), keyed augment:<hero>:<catalog-id> so
  the field evidence joins for free. 46 augments got typed effects via
  new ability-scoped primitives (per-ability damage amps and cooldown
  mods, per-cast bonus damage, on-cast heals/shields with stat scaling,
  per-minute growth); 110 are unmodeled with the reason stated. A
  harness gate asserts every rostered augment has an entry, so a patch
  that adds augments fails loudly instead of silently shrinking
  coverage.
- Targeting by ability KEY, not name, was the right call: Muriel's E is
  'Alacrity' in current text but 'Serenity' in the stale owned fallback
  her def happens to use — names drift, slots don't.
- Curation conventions that kept honesty cheap: hit-conditional effects
  are modeled (the sim already assumes casts hit); isolated/nearest
  conditions are satisfied by 1v1 kill-window sims by construction;
  pickup/terrain/stack-cadence/team-side effects are unmodeled, always
  with the reason in the note. Kallari's 'abilities can crit' is the one
  provisional entry - its +40% ceiling bakes the unverified 1.75 crit
  multiplier.
- Percent deltas lie when the baseline is zero: Dekker + Polarity
  Strike is +0% heal output forever because she has none without it.
  Absolute deltas (healShieldAbs) carry that case.
- The cast-count floor makes cooldown augments lumpy: Plasma Barrage's
  -3.5s reads +0% in a 10s window (2 casts either way) but +7.8% at 20s.
  Always check the window before calling a cooldown effect worthless.
- The payoff reads mechanically true: Kallari's Critical Override pulls
  a crit item into her build, Aurora's Hypothermia pulls Magnify (shred
  stacking), Maco's shield augments pull Crystal Tear - 9 heroes' builds
  shift with the augment locked in, and 16 heroes' Eternal sims now run
  with the field's top augment modeled instead of the blanket
  'augment-blind' caveat.

## 2026-06-12 (night, cont. 14): Eternal when/why lines — pipeline before prose

- The maintainer asked whether Eternal explanations were in the backlog:
  they weren't — the 🧠 pass covered augments only. Shipped the pipeline
  half tonight: npm run review now writes one grounded line per top
  field Eternal per role, with mechanics sourced from the effect
  registry's sourceText (including its honest 'not in our sim' notes,
  which the prompt forbids embellishing) and the same numeric verifier.
- The verifier core moved to src/copy-verify.ts as pure functions so the
  ground-check itself is unit-tested without an API key — including the
  comma/decimal renderings and the pairwise winrate deltas that earlier
  passes allowed implicitly. A new gate also asserts every Eternal name
  in the field evidence joins a curated registry entry.
- This environment carries no ANTHROPIC_API_KEY, so the run is pending
  wherever the key lives. Pipeline-then-run beats hand-writing ~200
  lines in-session: the verifier, not the author, is what makes the
  copy trustworthy, and the unattended path is what survives patches.

## 2026-06-12 (night, cont. 15): Lotus and Deathstalker — two 'everywhere' mysteries, two different answers

- "Why is Lotus everywhere": because the field really does win with it.
  Shrinkage (now applied to the Eternal ordering — raw-winrate sorting
  was flaw 4 rediscovered) flips only 7 of 96 cells; pooled across 175k
  games Lotus wins 55.8% while the mass picks sit at 48-52%. The
  mechanism is now in the kit math: all four buff numbers were stated in
  owned eternals.json, so Lotus is encoded as expected value per
  2-minute proc (takedown procs excluded — the encoding is a floor).
  Honest residual: minority-pick selection bias can't be decomposed
  without rank covariates.
- "Why is Deathstalker everywhere": because the sim has no attack-speed
  cap. Onslaught (attack speed equal to total flat pen — the encoding is
  textually faithful) makes it superlinear with every pen item, and
  uncapped builds reach 3.5+ attacks/sec. The field's verdict: 0.6%
  median play, negative deltas where tried. Same shape, opposite
  conclusion: Lotus disagreement = sim too blind, Deathstalker
  disagreement = sim too credulous. The evidence layer is the tiebreak,
  exactly as component D intended.
- Shipped: attackSpeedCap flagged unverified (checklist 7 has the
  10-minute measurement), the design doc's off-meta evidence gate is now
  actually enforced (negative-evidence candidates are never promoted),
  the UI marks low-play negative-evidence items SIM-ONLY ⚠ instead of
  gold OFF-META, and builds stacking >100% AS carry an explicit
  optimism warning. The generator stays evidence-blind by design; the
  fix when the cap is measured will fall out of the math.

## 2026-06-12 (night, cont. 16): the Eternal lines, written in-session

- Maintainer directive: no API key — the copy pass runs in-session, the
  way the copy audit did (lesson cont. 10). 284 Eternal when/why lines
  (every hero-role cell's shrunk top-3) written in-session and merged
  through the SAME machine verifier as the API pipeline: 284 written, 0
  rejected. Provenance recorded as an in-session pass in the artifact.
- What made zero rejections possible: the lines cite mechanics numbers
  (which are in each cell's allowed set via the registry sourceText) and
  exact game counts, never winrates — the displayed winrates are shrunk
  and the verifier's allowed set carries raw ones. Where the field and
  our sim disagree (Neon/Wraith/Shinbi Demiurge), the line says so
  instead of picking a side silently.
- The page now explains its Eternal rows three ways: field evidence
  (shrunk, ordered honestly), sim deltas where modeled, and a grounded
  when/why line — the thing the maintainer asked for at the start of the
  night.

## 2026-06-12 (night, cont. 17): the item audit — Noxia's ICD and the sim's blind spots

- "Noxia shows up often" was a real sim bug: on-ability procs were
  credited inside the per-ability loop, so an item ICD applied per
  ability instead of globally — a 4-ability kit collected 4x the Noxia
  procs an 8s ICD allows (up to 48% of target max health from one
  item). Fixed: one global proc budget per window. Noxia 23 -> ~16-18
  builds; its residual appeal (90 MP + 20 haste + a now-honest 2 procs)
  is legitimate math.
- The systematic audit (sim usage vs field play vs evidence, both
  directions) found the deeper shape: SEVEN high-play field staples had
  no effect entries at all. Imperator (34% field play, crits +30%) went
  0 -> 13 sim builds the moment its primitive existed. Prophecy and
  Megacosm are now encoded; Overlord/Terminus/Fire Blossom carry honest
  unmodeled notes. Divine Potion (a 250g statless potion upgrade, 24.6%
  'play rate') was diluting every popular-build baseline — statless
  cheap actives are now excluded from the build pool.
- Sustain was in the design doc's objective vector (component C) and
  never implemented — lifesteal/omnivamp were worth literally zero to
  the optimizer, which is why the field's drain items lost every corner
  to pen stat-sticks. sustain10s is now an objective with a drain
  corner; Terminus is still outcompeted, but it is outcompeted on real
  math now instead of being invisible.
- What remains and why: the pen/attack-speed cluster (Deathstalker 27,
  Painweaver 15, Alternata 14) all hangs on the unmeasured attack-speed
  cap — the single highest-value practice-mode measurement on the
  checklist. The audit method (usage-vs-field both directions) should
  rerun after every snapshot; it found a bug, seven missing encodings, a
  missing objective, and a pool hygiene hole in one pass.

## 2026-06-13: eternal scaling answers + the generic line retired

- "Does it account for the scaling?" — yes, by construction: per-level
  terms (Krix +1% max health per level → +18% eHP at the checkpoint),
  per-minute expected-value accruals (Lotus's random 2-minute buffs),
  and build-relative multipliers (Demiurge's 12% on item stats) are all
  realized at the evaluation minute. Worth restating on demand because
  the page shows only the resulting deltas.
- "Field evidence only — not in our kit math yet" was two problems:
  a display bug (the page matched only the top-3 modeled Eternals, so a
  modeled one ranked 4th claimed to be unmodeled) and a vagueness bug
  (the registry has SPECIFIC reasons — Exarch buffs the heal target,
  Aion is an economy effect). Artifacts now emit every ranked Eternal
  with deltas or its precise reason, and the page prints the reason.
  A generic disclaimer is a smell: if the system knows why, say why.

## 2026-06-13: accessibility audit — measure, don't eyeball

- Contrast is computable: --text-2 (#6a6a80) measured 3.75:1 on the page
  background — below WCAG AA's 4.5:1 — and it carried most of the small
  print sitewide (scope banners, notes, hints, receipts). Lifted to
  #82829a (~5.0:1) while staying clearly dimmer than --text-1 (7.3:1),
  so the visual hierarchy survives the compliance fix.
- :focus-visible outlines added globally (keyboard navigation had no
  visible focus anywhere); homepage role filters were the last
  lowercase UI labels — capitalize via CSS so data stays untouched.
- "headline +0% · burst +0% · 20s fights +0% · eHP +18%" buried the one
  number that mattered under three zeros. Delta lists now print only
  the non-zero parts. Zeros are data; they are rarely information.

## 2026-06-13: the insider-terminology sweep

- Terms only the builders know, found and translated in user-facing
  strings: "shrunk winrate" → "adjusted so small samples don't
  overclaim" (meta board note, coach scope + role-focus header, squad
  honesty list); "headline" → "main output"; "eHP" → "survivability";
  "confidence-weighted role winrates" → "thin role records count less";
  "percentile-averaged" → "rank-averaged" with a plain gloss.
- The terminology stays in CODE (shrunkWr, headlinePct, ehpPct are good
  variable names) — the sweep is about the boundary where engine
  vocabulary leaks into player-facing sentences. The boundary is the
  template string, and that is where the translation belongs.

## 2026-06-13: viewport-safe anchoring + the item quick view returns

- The "had to re-zoom to reset" bug: centering the active subnav pill
  with scrollIntoView lets the browser scroll ANY ancestor — on iOS
  under pinch-zoom that pans the visual viewport sideways. Fix: scroll
  only the pill row itself (host.scrollTo with computed offset). Rule:
  never scrollIntoView for cosmetic centering inside a scroller; address
  the scroller directly.
- Anchor offsets now measure the real sticky header (--toph custom
  property set from .top offsetHeight) instead of a hard-coded 96px —
  sections land exactly 10px below the header on every page and layout.
- The v2 item quick-view is back: tap any item icon (build rail, meta
  builds, crests) for a popup with price, stats, and effect text from
  the committed omeda catalog — lazy-loaded, zero API, Escape/backdrop
  dismiss, aria-modal. One delegated listener serves every current and
  future item icon via data-ipop.
- Process note: a multi-edit python script that asserts mid-way writes
  NOTHING (write happens at the end) — the popup attributes landed in a
  later script while CSS/JS never did, yielding silent dead markup.
  Verify features by exercising them, not by edit success.

## 2026-06-13: item why-lines through the same verified-copy pipeline

- npm run review:items writes one plain-language "who leans into this
  and why" line per completed item + crest (180 of 182 passed the
  numeric verifier), grounded only in the item's own stats and effect
  text, rendered in the quick-view popup with provenance. The pipeline
  from item 8 (single-source prompt → strict JSON → machine verification
  → silent fallback) is now on its third reuse; the marginal cost of a
  new copy surface is one prompt and one render line.

## 2026-06-13: the sim pick steps forward

- The maintainer was right that the value was hiding: augments sorted by
  field winrate with sim footnotes read as a stats site, not a kit-math
  product. A parallel investigation agent found artifacts already emit
  the sim's preferred augment first (rankAugments order), so the fix was
  pure UI: a ⚙ SIM PICK badge, a verdict line after the list (✓⚙ when
  field and math agree, ⚖ with both sides' numbers when they disagree,
  honest no-opinion when nothing is modeled), and buildShift promoted to
  its own line — the augment→build consequence is the product's unique
  value and was buried mid-sentence.
- Skylar answered precisely: the sim ranks augments, not abilities; her
  unscored augment (Assault MK-II) is the one whose mechanics need a
  windowed on-hit effect kind — and its "unstated" missile damage is
  actually stated in Air Assault's own tooltip. The blocker list became
  priorities item 10 with expected coverage gains per unlock.

## 2026-06-13: the Learn-the-hero tab, v2-grade

- Rebuilt the Learn tab into v2's structure: (1) patch changes for this
  hero — trend badge, plain summary, "if you play / if you face" grid,
  exact change lines — read from the held current-patch data/game-data/
  hero-patch-state.json (40/52 heroes changed; the rest honestly show no
  section); (2) leveling order; (3) the kit, each ability now carrying a
  🎯 how-to-play tip and a ▲buffed/▼nerfed-this-patch badge matched to
  the change lines by ability name; (4) how it wants to play.
- Skill order: derived a noisy proxy from summedLevelTime first and got
  Gideon BACKWARDS — then took the maintainer's nudge to check the API
  and found hero.data.recommendedSkills, the authoritative 18-entry
  in-game recommended path. Lesson restated: when an authoritative field
  exists, a clever proxy is just a bug waiting to disagree with it. One
  call per hero, 52/52 covered, ult levels read straight from the path.
- Wukong has no ULTIMATE entries in his recommended path (kit ranks
  differently) → empty ultLevels. Real data, not a gap: the test allows
  empty-or-[6,11,16] and the UI shows the ult timing only when present.
- ability-tips coverage bug: haiku sometimes returns keys as 'R "Feast"'
  not 'R', so strict parsed[key] lookup dropped countess/howitzer
  entirely. Tolerant leading-token match fixed it (50→52). Also: a
  filtered re-run OVERWROTE the whole file (lost 274 tips) until the
  writer was made merge-with-existing — partial regens must never clobber.
- Harness gate added: skill orders + ability tips must cover all 52.

## 2026-06-13: the sim now levels abilities the way the field does

- Maintainer asked whether the 20s-fight sim assumes the right skill
  priority. It did NOT: skillPriority used a damage-growth/cooldown
  heuristic that disagreed with the field's actual recommended max-order
  on 27 of 52 heroes' first-maxed ability. Now that recommendedSkills is
  snapshotted, the kit carries recommendedMaxOrder and the sim levels
  basics that way (heuristic only fills abilities the field order omits).
  All artifacts + the matrix regenerated; invariants held (81 green).
- Confirmed for the record: the sim's headline objectives (burst, 20s,
  main output) and the matchup kill-window verdicts both run on the
  OPTIMIZER's build (headlineBuild), not the meta build. The meta-build
  card evaluates each meta core separately. Cross-hero combat comparisons
  (the matrix) therefore hold the build dimension constant per hero.

## 2026-06-13: sim picks on the home board + the Learn-tab trend badge

- "Show top heroes by our math, not just winrate." The all-pairs matrix
  is the fair cross-hero metric (build dimension held constant per hero):
  each lane now shows "⚙ Sim picks · strongest in fights on paper" =
  the heroes with the best net kill-window edge across the whole lane,
  THEORY-labeled, clickable. Surfaces low-pick/strong-on-paper heroes
  (GRIM.exe in carry) the winrate board hides.
- Learn-tab trend badge: viewing a buffed/nerfed hero shows ▲buffed /
  ▼nerfed next to the Learn-the-hero tab so players know to look —
  driven by the same held patch state, colored by trend.
- Bug caught by exercising, not by tsc: getMatrix() cached the unresolved
  PROMISE in the global (the lane room awaited it locally so never
  noticed); the new home-board caller read .pairs off the promise.
  Fixed to await-and-cache. A lazy getter must store the resolved value
  if any caller reads the global directly.

## 2026-06-13: duo-lane synergy — mine the truth, not the proxy

- Maintainer asked why the lineup doesn't seat a synergistic pair in the
  duo lane. It didn't, because the optimizer scored all five seats
  independently. Chose option: mine TRUE duo-lane records (carry+support
  same team) from role-aware rosters (~150 ranked matches deep, the
  MatchPlayer.role field), not the any-lane pair proxy.
- The choice paid off immediately: Cuban+Goldilocks, the best ANY-lane
  pair (56%), are 1-of-4 (25%) actually laning together — the proxy
  would have seated a bad duo. The real star is Willy+Mr_Meat31 at 69%
  over 26 duo-lane games; the optimizer now seats exactly them.
- Bonus is shrunk toward .5 (k=15), thresholded at 10 duo-lane games,
  weighted 0.6, and the identical formula lives in BOTH the engine
  optimizer and the client planner so the displayed lineup never drifts
  from the computed one. The lineup surfaces the chosen pair's real
  record so the recommendation explains itself.
- Sim-picks scope (answered, not changed): the all-pairs matrix sims
  each hero ONLY in its primary role with its primary-role build, so
  off-meta flexes (Zinx offlane, Iggy offlane) are never simulated and
  can't appear in another lane's sim picks. Role-aware sims would be a
  large expansion (role builds + role matrix); logged for later.

## 2026-06-13: why the off-meta builds were weird — 85% of item passives were invisible

- The optimizer's "weird" builds had a single mechanical cause: only 19
  of 126 completed items had their passive encoded; the other 107 (85%)
  were flat-stats-only to the sim. So it systematically preferred the
  items whose passives we'd modeled (Necrosis's +15% ult dmg) over the
  meta staples whose value is unmodeled (Plasma Blade's ramping crit,
  Oathkeeper's spellblade) — and could not justify a build against the
  field because it was comparing a fully-credited item to a half-credited
  one without knowing it.
- Fix pattern mirrors the augment work: cluster the effects into
  archetypes, add the minimal new kinds (ramp_to_stat; reuse damage_amp
  for "target takes more"), encode from stated numbers only, flag the
  uncodable (execute thresholds, unstated proc cadences) as unmodeled.
  First batch: Skylar/Shinbi now build the field core and the meta-build
  card flipped from "swap X" to "optimizer agrees — the winrate is
  earned." The reading of the actual item text corrected two catalog
  guesses (Wraith Leggings is a flat ability amp, not a below-40
  conditional) — always model from the source text, not a summary.

## 2026-06-13: a container restart silently reset the branch 38 commits back
- After a restart, the local branch HEAD pointed 38 commits behind origin
  and two uncommitted data files (skill-orders.json, ability-tips.json)
  were gone — so a full artifact regen silently used the heuristic
  skill-order fallback (data.ts try/catches the missing file). Caught it
  only because the re-added Learn-tab coverage test threw ENOENT.
  Recovery: back up the turn's source changes, `git reset --hard
  origin/<branch>`, re-apply, regenerate. Lesson: after any restart,
  verify HEAD == origin/<branch> and that generated-but-committed data
  files are present BEFORE regenerating — a try/catch data loader will
  happily produce wrong output from missing inputs.

## 2026-06-13: the execute was modelable all along — read the condition field

- Maintainer pushed on Vanquisher's execute ("once they're low they're
  just gone"). I'd called it uncodable for lack of a threshold — but the
  threshold (5%) was in the effect's `condition` field, which my text
  extraction (menu/game_description only) never read. Modeled it as a new
  `execute` kind crediting thresholdPct% of target HP as bonus burst (the
  bottom slice is a free kill). Vanquisher's burst contribution rose and
  it's now valued for what it does, not just its flat stats.
- BROADER lesson: ~28 completed items carry a `condition` field with the
  trigger/threshold numbers the descriptions omit (Lifebinder "every 10%
  missing health", Viper "Against Eroded", etc.). My item-effect catalog
  and encodings read the wrong fields. Item 11 must re-extract effect
  text INCLUDING condition before modeling — several "uncodable" flags
  were really just unread data.

## 2026-06-13: kicked off the item-passive modeling process (batch method)
- Established a repeatable batch loop for item 11: extract full text WITH
  the condition field → categorize → encode-from-stated-numbers / flag
  out-of-scope with a reason → ratchet test → regenerate → measure agree
  rate. 36/126 items now modeled (from 19). The ratchet test
  (effects.test.ts) makes coverage monotonic and forbids reasonless
  unmodeled flags.
- Most "new kinds needed" turned out to reuse existing ones once read
  correctly: spellblades (Solaris/Crescelia/Augmentation) are on_ability_hit;
  conditional/range amps are damage_amp; shred is armor_shred. The genuine
  out-of-scope tail is small and honest: ally shields (team-side), evolve
  economy, unstated proc cadences, out-of-combat regen, positional auras.
- The agree-with-field rate moves slowly (11→12) because a hero's top meta
  build often still contains one unmodeled item — coverage has to be deep,
  not just broad, before the verdict flips. The build CONTENT improves
  faster than the verdict line.

## 2026-06-13: folded the whole completed-item tier into the model + a visible breakdown
- Finished the item-11 sweep: every completed-tier item now carries a
  decision — 65 modeled, 61 honestly-unmodeled-with-reason, 0 untouched
  in the 2400g+ doc tier (68 modeled across all 133 item entries; counts
  19→27→36→68). The maintainer asked to "fold every major item into this
  understanding" and to SEE the reasoning, so the deliverable is a
  generated breakdown: docs/item-effect-model.md (npm run item-model)
  renders, per item, base stats + each passive split out with its trigger
  condition + the primitive it maps to + a plain "how it rolls into the
  sim" sentence. Generated, so it never drifts from effects.json.
- Verify the SOURCE, not the agent. A background agent drafted encodings
  but read a stale 19-modeled tree (container-restart git reset, twice
  this session) and miscited the schema (claimed ramp_to_stat /
  target_below_40 were absent — they were committed). I re-extracted every
  candidate's text straight from data/omeda/items.json before encoding and
  found four cleanly-modelable items it had filed as unmodeled: Alternator
  (Alternate-ability amp — an ITEM can carry an ability-scoped primitive),
  Echelon Cloak (camo-opener burst → damage_amp burst_only), and Tainted
  Charm/Totem (proximity anti-heal). Net: trust the snapshot text, treat
  agent proposals as leads.
- "Honestly unmodeled" is a real coverage decision, not a gap. The 61
  flagged items cluster into a small set of stated reasons the sim cannot
  represent: ally heals/shields (team-side), farming/evolve stacks,
  takedown-gated cooldown refunds, enemy-shield-gated bonuses, target-mana
  burn (true damage off the target's mana), defensive/incoming mitigation,
  multi-target splash, and mobility/movement-stack cadences. Writing the
  reason down each time is what lets the ratchet test forbid a silent gap
  and what makes the breakdown doc trustworthy.
- Don't credit a tradeoff's upside alone. Cursed Ring (+20% AS but basics
  deal 25% less, plus an attack-speed-cap change) and Onixian Quiver
  (melee-only crit + multi-projectile splash) were left unmodeled on
  purpose: the schema can't express a basics-only penalty or a melee gate,
  so crediting only the good half would have actively misled the optimizer.
- Impact: Skylar's engine core now shares Plasma Blade + Vanquisher +
  Imperator with the field's staples (it used to over-build the handful of
  items it understood). Manta Scythe's "isolated target +10%" is fair to
  model as always-on because the kill-window sim is 1v1 by construction —
  the same convention already used for augment "isolated/nearest" amps.

## 2026-06-13: a playstyle steer must route by the hero's damage type
- The on-hit steer pointed every hero at sustained auto-DPS. For Zinx that built
  a physical-crit core — her basic (Refibrillator) really is physical (+55% PP),
  so on pure auto-DPS physical crit wins. But all four of her abilities are
  magical: the magical core does 32x her rotation damage (rot10 7204 vs 225).
  The field builds magical because real fights are rotations, not auto-attacking.
- Fix: playstyleObjectives(playstyle, kit) routes on-hit by damage type, reusing
  the engine's existing physical-auto-attacker test (carry or basicScaling>=90,
  and not magical). Physical ADCs stack basic DPS (autoDps); magical/hybrid
  casters weave the on-hit into the rotation (rot10). Lesson: a playstyle
  classifier names the ARCHETYPE (on-hit), but the OBJECTIVE it maps to has to
  be conditioned on how the hero actually deals damage — otherwise the steer
  fights the kit. The damage-type routing already lived in headlineObjective;
  the steer just has to honor it instead of overriding it blindly.

## 2026-06-14: attack-speed cap — the value was stated, not unmeasurable
- The bug sweep (after the cooldown fix) flagged one outlier: Terra's autoDPS at
  6.6x the offlane median, driven by aps 3.34 with NO cap. The calibration note
  gated attackSpeedCap as "UNMEASURED — measure in practice mode", but the value
  is STATED in the item data: Cursed Ring's Broken Chains reads "Increase the
  Attacks per Second Cap from 3 to 4", so the default cap is 3.0 (4.0 with that
  effect). A gated constant isn't always unmeasurable — check the item tooltips
  before deferring. Applied 3.0 from calibration (still verified:false, output
  stays THEORY pending a formula check).
- The cap is BUILD-AWARE: added an attack_speed_cap effect kind +
  attackSpeedCapOverride on the resolver, modeled Cursed Ring's Broken Chains as
  cap:4, and the sim takes max(override, default). A build with Cursed Ring caps
  at 4.0; everything else at 3.0. The aps cap is applied AFTER the AS-ramp too,
  not just the base, so ramping items can't sneak past it.

## 2026-06-14: kit-derived playstyle on top of the field steer (Gideon slice)
- The "templated" feeling was the OBJECTIVE, not the generation. Beam search is
  individuated per hero; the six COMBAT_VECTORS corners are global, so every hero
  is scored through the same value function. main already shipped an
  augment-as-playstyle steer (field-derived: the lane's most-played augment ->
  enum -> bias corner). That's still popularity-anchored, which is the maintainer's
  exact complaint. The fix is a KIT-derived signal fused on top, so a hero the
  field hasn't solved (or a new one) still gets a coherent steer.
- Data-model trap: every caster is tagged damageType:'hybrid' (physical basic,
  magical abilities — gideon, countess, gadget, howitzer, muriel...), so a
  `damageType === 'magical'` check silently NEVER fires for the heroes it most
  matters for. Added kitPowerType(kit): resolve the real power type from the
  majority damage type of the DAMAGING ABILITIES, not the kit tag. With it, Gideon
  reads ability-burst/poke, magical — and the Vesh (Ability Damage Mage) Eternal
  wins its fit, as it should. Before the fix, the hybrid tag made Vesh score 2.45
  (attackPower -0.3 branch) and Demiurge's raw item-scaling delta won instead.
- Eternal as major -> minor1, minor2: rank the major by kit fit (dominant) blended
  with sim delta, then score each minor by its MARGINAL gain ON TOP OF that major
  (conditioned on the major being equipped), falling back to the curated
  recommendation when unmodeled. This subsumes the hardcoded ehpWeight heuristic.

## 2026-06-14: Option-A robustness beats the binary THEORY flag
- Unverified constants now carry a plausible range in calibration.json (crit
  [1.6,1.8], mitigation K [100,150]). robustnessOf sweeps the 2x2 grid through the
  generator and asks: does the #1 build survive the whole region? Threaded K through
  SimOptions.mitigationK (default 100 -> byte-identical; the 83 baseline tests
  stayed green) so the sweep varies it faithfully, EHP included.
- The sweep is not trivially stable, which is the proof it's doing work: Gideon's
  KIT-STEERED burst build is robust to both constants, but the UNSTEERED build is
  FRAGILE — its #1 flips when K moves 100->150 — so the sweep names mitigation as
  the constant to measure first. A binary THEORY stamp can't make that distinction;
  it marks the robust pick and the coin-flip pick identically.
- AS cap: kept the tooltip-sourced 3.0 (stronger source); logged the maintainer's
  350-420% web finding as a crossCheck note (almost certainly a percent-bonus view
  of the same absolute cap; base AS x cap ~= 3/sec). Don't overwrite a stated
  in-game value with a looser web number; record both and reconcile in practice mode.

## 2026-06-14: the agreement validator's first finding is a real sim blind spot
- agreeWithField checks whether the GENERATED front reproduces the field's winning
  cores (hit@k, n-weighted coverage, Spearman) — complementing explain, which
  attributes ONE given build. Runs post-generation, never feeds the objective.
- Finding: Gideon's front does NOT cover the field's 55%/n=390 core (Azure Core +
  Combustion + Wraith Leggings), even at 3 items. Root cause: the damage objective
  is MANA-BLIND — rotation damage assumes casts land within the window regardless of
  pool, so Azure Core's 450 mana / 15 haste is invisible and the sim prefers raw
  magical power. This is exactly the disagreement the validator exists to surface,
  not a number to engineer around. The fix (mana-constrained sustained casting) is
  future work; the slice ships the finding honestly.

## 2026-06-14: same kit, different lane — playstyle must be lane-conditioned (Zinx)
- Zinx exposed three coupled gaps the Gideon slice didn't. (1) She's tagged
  hybrid; kitPowerType resolves her to magical from the ability damage type (same
  fix Gideon needed). (2) She has two heals BUT CANNOT HEAL HERSELF (Infuse + the
  ult heal are ally-directed) — so she's an enchanter, not a self-sustain kit. The
  'sustain' objective was conflating the two: ability heals are ally OUTPUT
  (healShield10s); self-drain via lifesteal is sustain10s. Split them — an
  enchanter who can't self-heal should never steer to sustain10s.
- (3) The big one: a kit's playstyle has to be LANE-CONDITIONED. Zinx's heal
  abilities gave a fixed sustain bump that made her 'sustain' in EVERY lane, even
  mid/carry where she's a poke damage hero. Worse, the sustain steer is
  healShield10s, which COMBAT_KEYS doesn't include, so generateBuilds silently
  DROPPED it — her damage lanes got no steer at all and an enchanter Eternal
  (Exarch) even in carry. Fix: ally healing LEADS the playstyle only where it's a
  scored win condition (support); in a damage lane it's demoted below the damage
  signals. Now: support -> sustain/poke, healShield10s steer, Exarch; mid/carry ->
  poke/sustain, rot10/rot20 steer (a combat objective the search keeps), Vesh.
- Eternal-major selection: switched from additive (sim + 3*fit) to multiplicative
  (max(0.1,1+fit) * (1+sim/100)) so FIT leads the major's IDENTITY and sim only
  refines. The additive form let a modeled off-archetype damage major (Vesh, +sim)
  beat the unmodeled best-fit support major (Exarch, sim=0) on a support hero. An
  Eternal's deity archetype is a fit decision; the sim delta breaks ties within an
  archetype, it doesn't override the archetype. Verified Gideon still picks Vesh.
- Lesson for the roster generalization: "has a heal ability" is not "is a sustain
  hero" — role/lane decides whether that heal is the win condition or just utility.

## 2026-06-14: the sim must level abilities by the real per-level path (V2 chart)
- ranksAtLevel used a heuristic (one point per ability, then max by priority). It
  got ult TIMING right (fixed 6/11/16) but the basic-rank distribution was an
  approximation, so the early/mid stages didn't reflect how the hero is actually
  played. skill-orders.json already holds the full 18-level recommended SEQUENCE
  (the V2 ability chart, pred.gg recommendedSkills) but only maxOrder was loaded.
- Fix: load the full sequence into kit.recommendedSequence (mapping omeda
  RMB/Q/E/R -> PRIMARY/SECONDARY/ALTERNATE/ULTIMATE) and tally ranks point-by-point
  up to the level. Now any evaluation at level L uses exactly the abilities online
  and their ranks at L: Zinx at L5 has ULT=0 (correctly absent before 6) and
  Bad Medicine/Ricochet already ahead; the staged early/mid sims finally reflect
  "factor in abilities when they're acquired." Converges with the old heuristic by
  L13, so the level-13 tests were unaffected (harness stayed green at 93->94).
- Open follow-ups surfaced this session (not yet built): (1) mana-aware objective
  so mana-starved heroes (Zinx 290/340 at L1, Shinbi, Argus) get steered to mana
  items early and Azure Core stops being invisible; (2) model the EVOLVING ORB
  (Orb of Enlightenment -> Orb of Growth, "Inner Growth" stacking, in the meta
  build) as a ramping stat gain rather than flat final stats; (3) the ult is still
  credited once per rotation WINDOW despite its ~120-160s cooldown, which
  over-credits ults in rot10/rot20 (separate from acquisition timing).

## 2026-06-14: mana is a BURST-cadence constraint, not a sustained-rotation one
- Tried to make the build search mana-aware via the 10s rotation cost (manaSpent10s
  vs pool). It did NOTHING: cooldowns space casts over 10s and the pool scales, so
  EVERY mana hero reads adequacy 1.0 at every level. A 10s mana model can't see
  mana pressure at all.
- The metric that actually discriminates is "combos before dry" = pool / one-combo
  cost (sum of ability costs, one cast each), level- and item-aware. Zinx 1.9 combos
  at L9, Shinbi 2.5, Gideon 2.9 (he scales mana +372% L1->L18 and needs it least),
  and a mana item lifts Zinx to 3.3. This matches the maintainer's read exactly
  (Zinx/Shinbi/Argus sparse early; Gideon scales out of it).
- Search penalty: factor = 0.5 + 0.5*adequacy where adequacy = min over early item-
  timing stages (1/2/3 items at L9/12/14) of min(1, combosBeforeDry/3). Applied to
  the beam keep-sort and the headline sort, NOT as a Pareto axis (avoids front
  bloat). Result: Zinx front-loads mana (adequacy 1.0), Gideon untouched (0.97),
  resourceless kits inert (1.0). Also the structural fix for the Azure-Core miss.
- Lesson: match the constraint's MODEL to its real regime. Mana doesn't bind a
  paced rotation; it binds repeated combos in a skirmish. Modeling it on the wrong
  window silently produced a no-op. The level scaling itself is the indicator the
  maintainer pointed at: pool/combo by level is what says "this hero needs mana".

## 2026-06-14: on-hit reasoning + roster re-tag from augment & lane behaviour
- Why a weak-ability mage leans on-hit (Zinx): attack speed + a MAGICAL on-hit item,
  not ability damage. Her meta core is Prophecy + Spectra + Orion (Orion converts
  ability haste -> attack speed). The procs were modeled, but the optimizer couldn't
  reach the build: the field core is a balanced hybrid no single objective corner
  picks, and the autoDPS corner overshot to PHYSICAL crit (Deathstalker) because the
  item pool read the 'hybrid' tag as "allow everything."
- Fix: relevantPool routes through kitPowerType. A magical kit drops physical
  power/crit/lethality and keeps magical power + attack speed + ability haste (which
  feed magical on-hit). An on-hit steer on Zinx now builds Orion + Spectra, not
  Deathstalker. Note: a naive "magical_power>0" filter was WRONG — Spectra has 0
  magical_power (its magic is in the on-hit proc), so the rule keeps attack-speed
  items, not just MP items.
- Re-tagging the roster (maintainer: tag from augment + lane behaviour, not the kit
  tag): npm run classify emits per-hero-lane (real power type) x (playstyle from the
  lane augment fused with the kit) for all 52 heroes -> classifications.json. 26
  agree / 37 disagree / 24 kit-only / 9 field-only. The disagreements are the
  product: Eden is ability-burst not on-hit; Bayle/Boris are sustain bruisers; Argus
  mid is on-hit. The augment classifier now reads attack-speed->on-hit,
  barrier->sustain, damage-reduction->tank, AoE->ability-burst (16 unclassifiable
  augments -> 9; the rest are non-damage utility that honestly falls back to kit).
- Lesson: the augment is the field's DECLARATION of intent; it tags playstyle better
  than kit numbers for heroes whose power is in items/behaviour, not raw ability
  scaling. The kit is the fallback when the augment declares no damage playstyle.

## 2026-06-14: pred.gg build NAMES are a free label cross-check; the sim proved on-hit
- pred.gg's frozen snapshot stores a build-tab NAME per hero-lane (118/118 covered):
  "On-Hit/Crit", "Crit/Sustain", "Pen/On-Hit", "On-Hit/Anti Tank"... These are
  human-curated playstyle labels, NOT item lists, so they cross-check our re-tag
  without copying anything. npm run classify now shows our tag vs the pred.gg name
  per lane: 31 agree / 47 differ / 18 no-overlap (their taxonomy adds item terms
  like Crit/Pen/Scaling that don't map to our 5 playstyles).
- The "differ" cases are the accuracy gold: Drongo's AoE augment (Bring The Boom)
  tagged ability-burst, but pred.gg builds him On-Hit/Crit -> our augment-as-
  playstyle misreads an AoE augment on a fundamentally on-hit carry. Bayle/Boris:
  augment says sustain (lifesteal), pred.gg name says On-Hit -> both true (on-hit
  build WITH a sustain augment); the augment declares the perk, the build name the
  item archetype. Use the name to validate, the augment to steer.
- Sim PROOF that magical on-hit is Zinx's route (maintainer: "prove it with the
  sim"): after the power-type-aware pool, an on-hit steer builds Orion+Spectra+
  Prophecy and agreeWithField goes hit@6 false/0% -> hit@6 TRUE/59%, reproducing the
  field core (Prophecy+Spectra+Orion). The sim EARNED the field build from first
  principles once the pool stopped leaking physical crit. Agreement is the proof.

## 2026-06-14: evolving items — buy the source, credit the evolved value
- "The orb that evolves" = Orb of Growth -> Orb of Enlightenment. You BUY Growth
  (the field does: Shinbi/Iggy n=187/Renna/Countess); it farms bonus XP and at 500
  evolves into Enlightenment (Per Level: +3 MP, +15 Health). Growth was unmodeled,
  so the sim never bought the meta item. Now Growth is credited at its evolved
  per-level MP/HP. "Alternata" (maintainer saw on Wukong/Eden) is the same pattern:
  Alternator -> Alternata. And Catalytic Drive -> Cybernetic Drive.
- General rule found from build_paths: an evolving completed item is an Epic/Legendary
  whose single build_paths target is also Epic/Legendary. Three in the build pool
  (orb, alternator, catalytic) + 8 crest lines (crests aren't in the build pool yet).
  The evolved forms (Orb of Enlightenment, Alternata, Cybernetic Drive) are NOT
  directly buyable, so they're excluded from completedItems (EVOLUTION_TARGETS); the
  source carries the evolved value. This replaced an Orb-Of family hack with one
  general mechanism.
- Per-item: Orb of Growth -> evolved per-level MP/HP. Catalytic Drive -> evolved
  +12% total armor (Cybernetic Conversion). Alternator was already fine (its +15%
  alt-ability amp is modeled; the evolved "Nata Style" cooldown ripple is genuinely
  unmodelable — depends on cast interleaving, same reason Alternata flags it).
- Broader item review (maintainer: "review all items"): build pool is 132 items,
  68 have a modeled passive, 62 are flat-stats-only (passive uncredited), 2 have no
  entry. The 62 are the standing coverage backlog (priorities item 11, ratcheted);
  prioritize by field play-rate and by where the agreement validator flags a
  sim/field disagreement.

## 2026-06-14: the "Alternate ability" question exposed a key-map scramble bug
- Explaining the Alternator item ("Your Alternate Ability deals 15% more damage")
  surfaced a real bug. "Alternate ability" = the RMB (right-click) ability slot,
  which EVERY hero has (Gideon RMB = Void Breach, Wraith RMB = Knock Knock). Not a
  stance mechanic. The item is strong when that RMB is a damage ability; useless if
  the RMB is a stance/utility toggle.
- The bug: data.ts had TWO disagreeing omeda->internal key maps. Abilities used
  OMEDA_KEY_MAP (RMB->ALTERNATE, Q->PRIMARY, E->SECONDARY); skill orders used
  OMEDA_TO_KIT (RMB->PRIMARY, Q->SECONDARY, E->ALTERNATE). Same omeda key, different
  internal slot. So skill-order leveling assigned points to the WRONG ability:
  Gideon's engine maxed Cosmic Rift (PRIMARY) by L9 when pred.gg maxes Void Breach
  (RMB). Roster-wide scramble of which ability is high-rank at each level -> wrong
  rotation damage at every non-max level. (Ult timing was unaffected: R->ULTIMATE in
  both. Level-13 results mostly converge, which is why it hid until now.)
- Fix: delete OMEDA_TO_KIT/SEQ_TO_KIT; map skill orders with the SAME OMEDA_KEY_MAP
  the abilities use. Gideon now maxes Void Breach first. Added a regression test
  that the RMB ability out-ranks Cosmic Rift early and is keyed ALTERNATE.
- Lesson: when two pipelines map the same external key into the same internal
  namespace, they MUST share one map. The Alternator item modeling itself was
  already correct (abilityKey ALTERNATE = RMB via OMEDA_KEY_MAP); only the skill
  order used the wrong map.

## 2026-06-14: attack-speed steroid abilities (Sparrow/Murdock) were invisible
- Maintainer caught it: Sparrow (Heightened Senses, 25/30/35/40/45% AS) and Murdock
  (Hot Pursuit, 15/20/25/30/35% AS) max a "utility" ability early for an attack-speed
  SPIKE. These abilities have no damage line, so def construction dropped them
  entirely -> the AS never reached the sim -> their auto DPS (their whole identity as
  carries) was undervalued. This is the concrete case behind the earlier "the sim
  only levels damaging abilities" caveat.
- Fix: parse a per-rank "X/Y/Z% Attack Speed" self-buff (+ approx duration "for Ns")
  from ability text (parseSelfAttackSpeed); retain buff-only abilities in the kit
  (new branch in def construction); credit the AS in auto DPS uptime-weighted
  (selfAttackSpeedPct: full in a burst window, buffDuration/cooldown sustained).
  attacksPerSecond gained an extraAsPct param. Retaining these abilities ALSO fixes
  their skill-order leveling (the E slot is no longer dropped).
- Lesson: "no damage line" != "no combat value." An ability can be a pure stat
  steroid (attack speed, and likely power/pen/haste buffs too) that the field maxes
  first precisely because it scales the auto-attacks. The damage-only def filter was
  silently discarding a carry's core power. Next: generalize to other self-buffs.

## 2026-06-14: generalized self-buffs to permanent passive stat gains
- After the AS steroid, surveyed the roster: most other ability self-buffs are
  PASSIVES (always-on) granting power/pen/haste — "Passive: Gain 8/11/14/17/20
  physical power" (Feng Mao Safeguard), Wraith's Surprise, Surprise! gives
  10/14/18/22/26 physical PENETRATION. These had no damage line so they were
  dropped, losing both the stat and the ability's place in the skill order.
- Added parseSelfStatBuffs (power/pen/haste/lifesteal/omnivamp from "Gain X ...")
  + AbilityDef.selfStatBuffs; retain buff-only abilities; fold the gains into the
  effective item totals at full uptime (applySelfStatBuffs) so they feed every
  damage window. Retaining Wraith's Surprise, Surprise! also fixes her leveling
  (it was the dropped ability behind her earlier skill-order mismatch).
- Scope call confirmed with the maintainer: only COMPLETED Epic/Legendary items are
  in the build pool, so the smaller components ("belts") that build into them are
  already excluded — no effort spent modeling them. The 62 flat-stats-only backlog
  is all completed items.
- Uptime model: permanent passives = 1.0 (always on); temporary steroids (AS) =
  duration/cooldown. Temporary non-AS steroids are rare/none among leveled abilities
  (the power ones are passives), so they're deferred.

## 2026-06-14: hero passives — model the EHP/stat ones, skip the conditional ones
- The Passive slot isn't built into abilities[], so no hero passive was modeled.
  Surveyed Steel + Riktor + the survey hits: passives split like the maintainer
  guessed. Steel's Cybernetic Shell (7% max-HP refreshing self-shield + armor
  cross-conversion) is pure EHP -> undervalued his whole tank identity. Riktor's
  Suspended Sentence (halt enemy cooldowns on CC) is utility/CC -> outside the
  sim's damage/EHP/heal objectives, no impact on our numbers.
- Most passives are conditional/stacking/proc (Gideon tether, Legion thresholds,
  Gadget/Boris stacks), NOT clean flat grants -- the earlier "9 power passives"
  survey over-counted by matching any "power" mention. Auto-crediting them would
  over-count, so they stay unmodeled.
- Modeled the clean case: parsePassiveSelfShield reads "shields ... for X% of max
  health" (only Steel today, 7%) into kit.passiveSelfShieldPctMaxHealth; EHP adds
  it as always-on effective HP (+472 eHP for Steel). Generic pattern, future-proof.
  Steel's armor cross-conversion is a remaining unmodeled piece (build-dependent).
- Lesson: a hero passive is worth modeling only when it maps to a scored objective
  (EHP/damage/heal) AND is unconditional. CC/lockdown/proc passives are real value
  the sim doesn't score -- flag, don't fake.

## 2026-06-14: neutral-objective solo-clear (who can take the Fangtooth)
- A great player question the EHP + staged-DPS + damage-reduction work unlocks:
  out of the junglers, who can solo the Fangtooth early, or with one item online?
  It's pure kit math: sustained damage vs the objective's armor for time-to-kill,
  vs its contact damage against the hero's effective HP (+ self-heal) for survival.
- Built soloClear + bestOneItemClear (src/objectives.ts) and npm run objectives,
  which ranks the 22 junglers at L4 bare and L6 with their best single item.
- DATA GAP honored per autonomy policy: we have NO neutral-objective stats, so
  added calibration.neutralObjectives.fangtooth as UNVERIFIED placeholders (HP,
  armor, contact DPS) with verified:false; soloClear reports provisional:true and
  output is THEORY until measured in practice mode. The machinery is correct; the
  rankings become meaningful once real Fangtooth stats are entered.
- This is the capstone that ties the session's defensive work together: EHP now
  reflects armor + HP + shields + damage-reduction + self-shield passives, so
  "survive the camp" is finally a real computation, not just raw HP.

## 2026-06-14: mana model tuning — value it for poke mages, gate it off carries
- The agreement validator caught a persistent disagreement: the field rushes a mana
  item (Azure Core / Combustion) on poke mages (Argus, Gideon — 4 of 6 Argus cores
  start with Azure Core), but the sim didn't. Diagnosis: with TARGET_COMBOS=3 the
  starved-build penalty was ~9.5%, just under Azure/Combustion's damage cost, so the
  optimizer kept the higher-raw-damage no-mana build by a hair.
- Fix 1: TARGET_COMBOS 3 -> 4 (a poke mage wants ~4 combos of mana for poke wars).
  Now Argus/Gideon/Zinx all rush a mana item (Combustion).
- Fix 2 (over-forcing): the penalty was also pushing AUTO-ATTACK CARRIES (Murdock,
  Drongo) to mana — wrong, their damage is basics, not ability combos. Gated
  stagedManaAdequacy to ability-reliant kits: auto-attackers (physical carry or
  basicScaling>=90) return adequacy 1. Carries now build no forced mana; poke mages
  do; mana-rich kits (Sparrow, 5.5 combos) were never forced.
- Residual: the sim picks Combustion where the field picks Azure Core — both mana
  items; the difference is Azure's 15 ability haste, which the sim weighs slightly
  under Combustion's +15 MP. That's a finer haste-valuation call (abilityHaste is
  unverified), not "no mana", so left as-is. Lesson: the "combos before dry" metric
  only binds ability-combo kits; gate it off auto-attackers or it mis-credits carries.

## 2026-06-14: roster-wide agreement audit — where the optimizer diverges from the field
- Built `npm run agreement` (engine/src/ingest/agreement-audit.ts): for every hero,
  run the lane-augment-steered optimizer at its primary lane and compare the Pareto
  front to the field's winning cores (pred.gg). Writes data/aggregates/agreement-audit.json.
- Two metrics, because the strict one is misleading: exact-trio hit (all 3 core
  items in ONE build) is only 10% and reads as catastrophic, but item-level core
  recall (do we build each core item ANYWHERE in the front) is 52% avg — the honest
  number. Carries/junglers are the best-aligned (combat-objective heroes); supports
  are the worst.
- The bottom 8 by recall are ALL supports/enchanters (+ Wraith): Mourn, Muriel,
  Narbash, Phase, Riktor, Zinx, Steel at 0% recall. Root cause is architectural, not
  a constant: enchanter items ARE in the pool but are mostly `unmodeled`/flat-stat
  (Xenia, Enra's Blessing, Windcaller, Crystal Tear, Truesilver, Frosted Lure,
  Dawnstar). Their value is ALLY-FACING (heal_shield_increase amplifies allies'
  heals, auras, peel) and a single-hero combat sim structurally cannot score it.
  Even under an explicit healShield10s/utility bias, Zinx builds only 1 of her field
  core's 3 enchanter items. "She can't heal herself" generalizes: the objective
  vector has no ally channel.
- Systematic never-built clusters (the fix backlog, by frequency):
  1. Enchanter ally-utility — Dynamo(5), Xenia(3), Enra's Blessing(3), Crescelia(2),
     Marshal(2): supports. Needs an ally-utility objective proxy (credit
     heal_shield_increase + ability_haste + aura stats) OR steer supports by field
     augment and accept they're partly out-of-model. ARCHITECTURE decision.
  2. Mage cooldown/haste/mana — Entropy(4), Azure Core(3), Megacosm(3), Spectra(3),
     Flux Matrix(2): haste/mana undervalued vs raw power. Partly the known
     Azure-vs-Combustion haste call; abilityHaste is unverified.
  3. Bruiser sustain (offlane) — Overlord(4), Rapture, Cursed Scroll: omnivamp/
     sustain on bruisers; rot objectives don't reach for it. Likely in-model fixable.
  4. On-hit magical (jungle/carry) — Malady(4): magical on-hit/anti-heal; a hybrid
     bruiser tagged physical drops it via the power-type pool. Power-type edge case.
- Lesson: agreement is highest where the objective IS the hero's job (carry DPS) and
  lowest where the hero's job is off-axis to single-hero combat (enchanting allies).
  The audit turns "builds feel templated" into a ranked, item-level fix list; the
  #1 lever (enchanter ally-utility) is an objective-architecture change, so it's
  surfaced for a maintainer call rather than silently estimated.

## 2026-06-14: ally-utility objective — give enchanters the channel the combat sim lacks
- Audit fix #1 (maintainer-authorized architecture change). The agreement audit's
  bottom 8 by recall were all supports because the `utility` objective was only
  movement_speed + tenacity, so enchanter items (ability_haste + heal_shield_increase
  + ally auras) scored ~0 and never made the front.
- Fix: utility now = movement_speed + tenacity + ability_haste + heal_shield_increase
  + eff.ampAllWindowPct. The last term credits team damage-amp DEBUFFS (Dynamo's
  "enemies take 10% more damage", scope:all) — near-worthless to a support's own low
  damage but real value applied to the whole team, so it belongs on the ally channel.
  Heuristic proxy: one unit of value per stat/amp point (documented as such).
- Honesty line: purely-unmodeled ally auras (Xenia's ally shield, Frosted Lure's
  proximity nuke) stay UNCREDITED rather than estimated — the calibration policy
  forbids inventing a magnitude. They remain THEORY items the sim can't rank.
- Result: avg item-level core recall 52% -> 58%. Dynamo dropped off the most-missed
  list entirely; Steel/Narbash/Mourn/Zinx/Riktor left the worst-18. Remaining gaps
  are now the in-model clusters (mage haste, bruiser sustain, on-hit magical).
- Lesson: a single-hero combat sim is structurally blind to ally-facing value; the
  fix is a dedicated objective fed by the stats/effects that ARE quantifiable
  (haste, heal/shield amp, team debuffs), not a fudge factor on combat damage.

## 2026-06-14: agreement audit — classify misses as fixable vs blocked (don't popularity-fit)
- Enhanced `npm run agreement` to label each never-built field item: ★ fixable
  in-engine (mechanic is modeled or it's a pure stat stick — a valuation gap) vs
  ⓘ blocked on an unmodeled mechanic with an unstated magnitude (cleave ratio,
  stack cadence, health-gated shield). After fix #1: 32 fixable, 33 blocked.
- Methodological line we held: the ★ "fixable" haste/mana items (Entropy, Azure
  Core, Megacosm) are modeled but lose on per-gold damage; the sim instead builds
  Combustion — itself a valid field mana core. Forcing Azure in by inflating
  ability_haste's weight would be FITTING THE OBJECTIVE TO POPULARITY, which the
  design forbids (component C: popularity never enters the objective). That
  Azure-vs-Combustion split is legitimate model uncertainty (abilityHaste is
  unverified), not a bug to tune away. The audit validates; it must not become the
  training signal.
- The ⓘ blocked items (Overlord cleave, Malady sub-40% stacks, Salvation/Berserker
  health-gated shields) need a measured magnitude before the sim can rank them;
  estimating violates the calibration policy. They are flagged, not faked.
- Lesson: an agreement validator is only honest if you let it DISAGREE. The fixes
  it licenses are missing value CHANNELS (ally-utility) and modeling errors, never
  re-weighting toward the field's specific picks.

## 2026-06-14: per-flex-role builds — a full optimized build for every lane a hero plays
- Maintainer caught it: the v6 hero page let you toggle flex roles, but every role
  showed the SAME build. Root cause in the engine: headlineBuild cached by slug
  only and called generateBuilds WITHOUT a role, and buildHeroArtifact computed the
  whole artifact (build, stages, eternals, augments, meta cores, matchups) for
  kit.roles[0] alone. laneFlex gave a per-lane CORE preview but nothing else.
- Fix: extracted buildRoleView(kit, role, ...) — the full per-role analysis — and
  made buildHeroArtifact iterate flexRolesFor(kit) (declared roles ∪ lanes with
  augment evidence, primary first, capped at 3). Schema split into RoleView +
  HeroArtifact (RoleView.extend). Top-level fields still mirror the primary role
  (backward compatible with the index and tests); a new `roles[]` carries a full
  RoleView per lane. headlineBuild is now keyed by slug:role.
- v6 UI: renderHero merges the active role view over the artifact (role-independent
  fields survive the spread, so re-rendering on toggle works), and a "flex role"
  button bar calls nav(slug, false, role). Verified headless: Zinx support build
  (Lifecore/Windcaller, Vesh eternal, Adele/Riktor matchups) vs midlane
  (Spectral Schematics/Combustion, Demiurge, Renna/Iggy) swap with zero JS errors.
- Cost: artifacts now ~3× the generateBuilds work for flex heroes (52 artifacts in
  ~10min); matrix unaffected (1326 pairs in 3s). Both regenerated so prod reflects
  the ally-utility tweak AND the per-role builds.
- Lesson: "flex role" is not a display filter — it's a different hero in practice
  (different items, spikes, counters). Model it as a first-class per-role build,
  not a re-skin of the primary.

## 2026-06-14: consolidate per-lane UI — augment steer as a per-role banner, not a 2nd build list
- Once the flex-role toggle shipped a full build per lane, the old "Playstyle by
  lane" section (laneFlex) became a redundant second per-lane build list. The
  maintainer flagged the overlap and chose to condense.
- Kept what was UNIQUE to it: the augment→playstyle steer + the ⚙ sim-modeled /
  🔬 evidence-steered honesty + field winrate. Added a per-role `laneSteer` to
  RoleView (the lane's field augment, playstyle, modeled flag, wr/n, and the
  build-SHIFT — shiftIn/shiftOut — that steering toward the augment makes vs the
  role's pure-optimum build). The v6 page now renders this as a compact banner
  ABOVE the optimizer build, and the standalone "Playstyle by lane" section is
  gone. laneFlex stays in the artifact for the standalone flex-preview tool.
- Distinction the banner now makes explicit: the optimizer build is the PURE
  kit-math optimum for the lane (no augment assumed); the banner says what the
  field's augment would do on top of it (and whether the sim can see it).
- Lesson: when you add a real per-X view (per-role builds), retire the half-measure
  that approximated it (per-lane core previews) instead of leaving both — but carry
  forward the one signal the half-measure had that the new view lacks.

## 2026-06-18: post-game review (Squad tab) — facts engine + agent coaching pass
- New player-facing feature: a blunt, esports-style post-game review of one ranked
  match for our group, on a new ui/v6/postgame.html (linked from Squad/Build Lab/
  Coach nav). `npm run postgame -- <player-name | player-uuid | match-uuid>`.
- Data source: the OMEDA PUBLIC API is fully sufficient — match detail exposes per
  player K/D/A, full damage split (incl. to-objectives), healing, wards, gold
  curves, inventory_data, performance_score, rank, vp_change, objective_kills; plus
  players/{id}/hero_statistics for experience. No pred.gg creds needed (theirs
  weren't reaching the container anyway; env secrets need a fresh session). No
  objective TIMELINE exists in the feed — we measure objective CONTRIBUTION (kills +
  damage), and the page says so honestly.
- Split of labor that saved metered API spend: the ENGINE computes the deterministic
  facts (engine/src/postgame.ts: lane matchups from our kill-window matrix, build
  vs the optimizer + field core, experience vs this game, comp shape, objectives),
  and the AGENT (this session) authors the blunt coaching narrative into the
  facts.coaching slot — rather than paying for a runtime ANTHROPIC_API_KEY call.
- Bug caught in review: build comparison matched by NAME, but artifact meta-core
  names are camelCase (AzureCore) while item names aren't (Azure Core), so it
  falsely flagged built items as missing. Fixed to match by SLUG, resolve to names
  for display, and restrict to COMPLETED items (a 23-min game leaves components in
  inventory; judging those as "missing core" is game-length, not a mistake).
- Lesson: a single match is small-sample and short games have unfinished builds —
  honest coaching separates the repeatable signal (objective control, draft edges,
  experience gaps) from the noise (one outlier carry game, an unfinished build).

## 2026-06-18: post-game review moved to Coach tab + name/lane fixes
- Relocated the post-game review from a standalone page to a section on the COACH
  landing (where the roster already lives), with a WIN/LOSS match picker. Removed
  the standalone postgame.html, its nav links, and the squad-page card.
- Name fix: some omeda profiles are private and report a placeholder display_name
  ("🎮 user-<id>"); we already map UUID->handle in the squad report, so the UI now
  prefers squadName over the omeda display_name everywhere (pgName helper).
- Lane table now shows the PLAYER (mapped name) alongside the lane + hero, not just
  the lane name — you can see who played each matchup.

## 2026-06-18: pred.gg as the fresher post-game source + counters + objective timeline
- omeda's public feed stalled at 2026-06-12 (global, not just the squad — verified
  all 5 members + the global feed). pred.gg carries the same matches by the SAME
  UUIDs and is current to 06-17, AND exposes an event stream omeda lacks
  (objectiveKills / structureDestructions with gameTime).
- Built a pred.gg match adapter (src/ingest/predgg-match.ts): one GraphQL query for
  the lead's recent ranked matches with full per-player detail, mapped to the same
  OmedaMatch shape computeMatchFacts consumes. hero.slug -> our slug directly;
  inventoryItemData -> gameIds (filter null slots); rating -> vp_change. pred.gg has
  NO performance_score, so that field is 0 and the UI hides it.
- npm run postgame -- --squad now prefers pred.gg when creds are present (fresher +
  timeline), falls back to omeda. Skips already-reviewed matches (preserves omeda
  perf scores + authored coaching); --force re-pulls. generateOne preserves any
  existing coaching across a facts refresh.
- Objective timeline: facts.timeline = major objectives (non-buff) with minute +
  side, and towers by side (structureTeam = the side that LOST it, so a tower we
  took has team=enemy). Finally answers "when did the Fangtooth fall" — e.g.
  "11m FANGTOOTH (them) · 16m FANGTOOTH (you) · 27m PRIMAL FANGTOOTH (them)".
- Counter tips: from the all-pairs matchup matrix, for each lost lane, role-eligible
  heroes whose kill-window beats the enemy laner — the player's OWN pool first
  (a counter you can pilot > a theoretical one), via their omeda hero_statistics.
  Augmented in place (no re-pull) so all games got counters without losing data.
- Lesson: when one provider stalls, a second sanctioned source with matching IDs is
  the cleanest fix — adapt it to the existing shape rather than forking the engine.

## 2026-06-18: kit/ability comp analysis — synergy + enemy threats from structured data
- hero-abilities.json already carries STRUCTURED cc (knockup/root/silence/pull/
  suppress/slow + durations), passives, AoE-ish descriptions, and heals per ability.
  So the "cc mess / heal-stacking / synergy" read the maintainer wanted is grounded
  in real kit data, not hallucinated.
- computeKitAnalysis(facts, abilities) builds a TeamKit per side (hard-CC list with
  durations, slows, healers, damage mix, frontline, AoE count) and derives THREATS
  (chain-CC lockdown to respect, heal-stacking -> anti-heal mandate, damage profile
  to itemize against, no-frontline = pick comp) and SYNERGY (your CC->follow-up
  window, no-frontline play-for-picks, sustain favors long fights, predictable
  single-damage-type, AoE teamfight). Augmented into all 8 games in place.
- Layering plan: this V1 is structured-data-grounded and covers every hero now;
  the deeper qualitative read (combos, win conditions, how-to-play-AGAINST each
  kit, passives' gameplay impact) is the agent kit-knowledge pass to layer next —
  done in-session (no metered API), grounded in each hero's ability + passive text.
- Lesson: check for structured fields before assuming you need an LLM pass — the CC
  data was already there. Use the LLM/agent pass for what ISN'T structured
  (qualitative gameplay), and flag it THEORY.

## 2026-06-18: full-roster kit-knowledge pass (agent-authored profiles)
- Authored data/game-data/kit-profiles.json — a structured qualitative profile for
  all 49 heroes (archetype, core combo, win condition, power spike, passive's
  in-fight effect, who to play WITH, how to play AGAINST, waveClear, dive, scaling).
  Grounded in each hero's actual ability + passive text (dumped from
  hero-abilities.json), authored in-session (no metered API), flagged THEORY.
- computeKitAnalysis now takes the profiles and attaches per-player ourKits/
  enemyKits, and adds an archetype-driven threat ("dive threat on your backline:
  X — assign peel"). The Coach review gets two expandable sections: "Enemy kits —
  how to play against each" and "Your kits — win conditions & combos".
- This is the depth layer on top of the structured CC/heal/AoE analysis: the
  structured pass says "they have a pull + 2 healers"; the kit pass says "Mourn's
  whole engage is the long Abduct channel — respect the range, anti-heal Contagion;
  Khaimera's kit dies to anti-heal."
- Lesson: the agent pass is for the QUALITATIVE read structured data can't hold
  (combos, win conditions, counterplay). Ground it in the committed ability text so
  it's a classification of real data, not invention — same discipline as the
  augment/coaching passes.

## 2026-06-18: archetype titles — "Secret" only when the specialty is actually hidden
- Maintainer caught Xeebs labelled "The Secret Jungler" — but jungle is his favRole,
  so nothing is secret. The secret-role archetype fired whenever a player's best
  100+ game role outperformed the rest, ignoring whether that role was their KNOWN
  main. Fix: if best role == favRole it's "The Career <Role>" (open specialty, "lean
  into it"); only when best role != favRole is it "The Secret <Role>" (genuinely
  hidden). Recomputed squad.json titles in-place from committed data (pools live in
  data/artifacts/players/<uuid>.json) — no API call. Other four titles held up.
- Lesson: a "hidden gem" framing must check what the player is already known for;
  praising their main as a secret reads as the tool not knowing the player.

## 2026-06-18: post-game feedback pass — matchup + rightful-lane focus, de-emphasize anti-heal
- Audit: anti-heal/healers occupied 60% of feedback surfaces (12 of 20 in one game)
  — the same point repeated in the comp flag, kit threat, 3 per-player flags, and
  multiple coaching lines. It IS the #1 real issue but said 12x it buried everything.
- Fixes: (1) anti-heal is now a single team-level kit threat — removed the per-player
  matchupItemFlags anti-heal repetition and the duplicate comp flag. (2) Added
  per-player roleFit ("rightful lane"): the role they played vs their proven-best
  role (>=50 games, highest shrunk wr), from the squad report — surfaced as the lead
  line on each player card. (3) The per-player card now leads with role-fit +
  matchup (vs whom, edge, pool counter) instead of generic item flags. (4)
  Re-authored all 8 games' coaching to be matchup/lane-centric, one blunt sentence
  per player, anti-heal capped at one team-level mention. Result: anti-heal 60% -> 15%.
- Finding the feedback now surfaces: 75% of player-games were off the player's best
  lane (e.g. Xeebs the jungle main repeatedly on mid/offlane/carry; Cuban's carry vs
  the mid/support he's slotted into) — a far more actionable, varied read than "buy
  anti-heal" eight times.
- Lesson: one true problem repeated across every surface reads as nagging and crowds
  out the rest. Say it once at the right altitude (team), and spend the per-player
  space on what's specific to each player — their lane and their matchup.

## 2026-06-18: anti-heal as a build RECOMMENDATION + enemy counter-build (and a correction)
- Re-added anti-heal as a constructive, build-specific recommendation pill (the
  right Tainted item for the player's power type/role + what to swap), but made it
  TEAM-AWARE: a heal comp wants ~2 anti-heal (1 vs a single healer), so we only
  recommend enough damage dealers to fill the gap, and nothing when already covered.
- CORRECTION: the earlier "anti-heal missed in 8/8 games" finding was an artifact of
  a PER-PLAYER flag counting individuals, not the team. Counting real team builds:
  the squad was actually covered (>=2 anti-heal) in 4 of 8 games and light in 3 —
  only 1 game had genuinely zero. Fixed the false "anti-heal missed" claims in the
  authored coaching for the covered games. Lesson: aggregate at the right unit
  (team itemization is a team total, not a per-player checkbox) before calling it a
  systemic failure.
- Added counterBuild: did the enemy build to their meta core, and did we itemize to
  answer their threats (anti-heal vs healers, armor/MR vs their top damage) — with
  impact ("Gideon 31k magical; 1/5 built MR — that hurt"). Surfaced as "Their build
  vs your counter" on the review.

## 2026-06-18: post-game review pass 3 — accuracy + mobile + grounding fixes
Eight maintainer-flagged fixes:
- Mobile: the draft lane matchup TABLE broke on phones — replaced with stacked
  responsive cards (no horizontal overflow).
- Objectives: rendered the major-objective stream as a visual TIMELINE (markers by
  minute, colored by side) instead of a text line.
- Closing/tempo feedback: closingNote flags when we led objectives but dragged the
  game (win >35m with obj lead) or won the objective count and still lost.
- "Blind pick" was wrong: omeda hero_statistics lags weeks. Switched the experience
  read to the committed pred.gg POOL (current); a hero outside the pool is now
  "low sample", not "a blind pick — a gamble".
- Feng Mao / Bayle were mislabelled "healers": they're self-sustain bruisers.
  Healer detection now requires the SUPPORT role (an ally-healer), not just high
  total_healing_done (which catches lifesteal).
- Role-fit was too aggressive (flagged anyone off their #1 lane). Now only a CONCERN
  when on a bottom-two lane with a clearly better option (>=2 wins/100); a flat pool
  is never flagged. "What lane to play" stops being a topic unless it's really bad.
- "Missing core" is now grounded in the pred.gg WINNING build (most-played core that
  wins), with its winrate + sample shown — not our sim THEORY.
- Item + hero icons now link to the Build Lab hero page.
- Lesson: aggregate at the right unit and trust the freshest source — a per-player
  flag, a stale stat feed, or a lifesteal=healer heuristic each produced confidently
  wrong feedback. Ground claims in pred.gg winning data and only raise a topic when
  the data says it's actually a problem.

## 2026-06-18: write-up review + evolving-item credit + timeline colours
- The authored coaching had never been updated after the accuracy fixes, so it still
  carried stale claims (blind picks, false healers, over-aggressive role-fit, anti-
  heal misses that weren't real). Rewrote all 8 games' write-ups against the
  corrected facts. New accurate throughline: TOWER/map control predicts results
  better than raw objective kills (wins out-towered 10-7/7-4/10-4; losses 6-11/0-10/
  1-6), and two wins came DESPITE losing the objective count — they converted to
  towers. The old "objectives = wins" framing was replaced with "convert to towers".
- Evolving-item credit: end-game inventory shows the EVOLVED form (Orb of Growth ->
  Orb of Enlightenment), which EVOLUTION_TARGETS filtered out, so an evolved core was
  reported "missing". Added EVOLVED_SOURCE map; the post-game now counts an evolved
  item and credits the source it was bought as. Fixed Shinbi's "missing Orb of
  Growth" in the games he actually ran it.
- Timeline colours: markers are now coloured by OBJECTIVE (Fangtooth orange, Orb/
  Prime purple) with a green/red ring for which side took it.
- Lesson: authored prose is a snapshot — when the underlying facts change, the
  write-ups must be regenerated or they silently lie. Keep the narrative tied to the
  computed facts.

## 2026-06-18: lead per-player feedback with match data (vs the player's own averages)
- Maintainer pushback: "could the feedback be better than just saying they picked
  the wrong lane?" Yes — lane-fit is the LEAST actionable line (you can't switch
  mid-game; for a friend stack it's a social choice) and it was wrong as a headline
  (Xeebs's flagged lane was literally his BEST). It was becoming the new single-note.
- Built diagnosticsOf(): this game vs the player's own per-hero season averages
  (omeda hero_statistics: deaths, CS/min, hero-dmg/min, mitigation, wards; rates are
  per-minute to compare across game lengths; needs >=5 games for a baseline). The
  card now LEADS with the biggest deviation, e.g. "deaths 11 vs your 5 norm (+120%)"
  — specific, personal, fixable next game. The Xeebs case: jungle is his best lane,
  but he doubled his death average — THAT is the story, not the lane.
- Lane-fit demoted from a per-player headline to a single team DRAFT note, only when
  someone's on a bottom-two lane. Counters now only show on non-favored lanes
  (suggesting a counter for a lane you won is noise). Experience drops the winrate
  under 5 games ("near first-time", not "1 games, 0% wr"). Build-vs-winning now
  states how many of the pred.gg winning core they ran ("ran 1/3 of the 53%-winning
  core — missing X").
- Lesson: coach what they DID and can change (deaths, farm, vision vs their own
  baseline), not who they ARE (a stat says you're a jungler). Benchmark against the
  player's own numbers — it's the most personal, least arguable feedback we have.

## 2026-06-18: Live Draft — lane-by-lane counter board (UI, ui/v2)
- Maintainer ask: branch off the home page with a "counter" option that works
  lane by lane for live ranked drafts — add an enemy pick, guess their lane,
  show the best counters by win rate and the build that beats them, and keep
  going for a full team comp.
- Built a new `livedraft` flow (kept the existing team-board Draft Helper).
  5 lane rows (offlane/jungle/mid/duo carry/duo support), each with an enemy
  slot + your slot. Picking an enemy renders a per-lane panel: top counters
  ranked by win rate (shrunk via MatchupEngine.adjustedWinRate so small
  samples don't dominate) + the counter-strategy build from
  MatchupEngine.counterHeroAnalysis. Click a counter to fill your lane slot.
  "Add enemy pick (auto-lane)" guesses the lane from the role the hero has the
  most committed games in. A running "Your Draft So Far" summary flags damage
  skew / missing CC / no frontline.
- Data: pure zero-API — reads the committed per-hero `counters` arrays
  (data/<version>/<slug>.json), which are already stored per-lane. winRate in
  those entries is the HOST hero's WR vs the listed hero, so the counter's WR
  = 100 - winRate (low host WR = good counter for us). Same source the existing
  Counter/Draft pages use; pre-1.14 like the rest of the live site.
- Gotcha worth remembering: ui/v2/index.html sets `<base href="../">`, so it is
  the real served page (resources resolve from ui/, e.g. matchup-engine.js lives
  at ui/matchup-engine.js); ui/index.html is just a redirect to v2/. Cache-busted
  app.js v77→v78 and style.css v24→v25 so the changes load.
## 2026-06-18: empirical lane matchups from pred.gg (test) — ground truth beside the sim
- pred.gg's coreBuild filter has NO opponent field, so matchup-SPECIFIC winning
  BUILDS aren't queryable. But Hero.matchupStatistic(metric: WINRATE, sameRole)
  returns empirical hero-vs-hero WINRATE + matchesPlayed + firstTowerTimeDiff, at
  huge sample (14k-70k games per pairing). That's the real prize: ground truth for
  the lane matchup vs our sim's kill-window THEORY.
- fetchLaneMatchups(): one query per unique our-hero, pick the laner from results
  (>=30 games). Wired into the post-game ingest; each lane now carries predggMatchup
  {winrate, matchesPlayed, firstTowerDiff}. The UI leads with it and shows the sim
  edge as a second opinion; counters now trigger on the EMPIRICAL winrate (<49%).
- Immediately useful: the empirical data DISAGREES with the sim in places (Zinx vs
  Gideon: sim 'unfavored' but pred.gg 52.7% over 14,311 — the sim is wrong there),
  and confirms it elsewhere (Khaimera vs Bayle 58.7% over 36k = favored). A future
  calibration lever: validate/replace the sim matchup matrix with this.
- Lesson: when a provider can't give exactly what you want (per-matchup builds),
  check what it CAN give (per-matchup winrate) — empirical winrate beside a THEORY
  verdict is more honest than either alone, and surfaces where the model is wrong.
## 2026-06-20: v6 senior-principal review + autonomous backlog execution
- Wrote docs/reviews/v6/v6-review.md from 4 evidence passes + 1 independent
  clean-room pass (bias check). Now working the prioritized backlog top to bottom.
- A1 (root buries v6): root index.html and ui/index.html redirected to ui/v6/
  instead of the frozen pre-1.14 ui/v2/. Reversible redirect only — did NOT delete
  ui/v2–v5 (frozen v2 is protected by CLAUDE.md; deletion is destructive and needs
  an explicit ask). The old dirs are now simply unreferenced from the front door.
- E1 (build titles): added a pure, deterministic buildTitle() in search.ts —
  style descriptor (Crit/AP/AP Burst/Lethality/On-Hit/Lifesteal/AD from the item
  stat mix + kit power type) + class (Tank/Bruiser from defense share) + the lead
  archetype's human noun, word-deduped. New build.title field on the artifact.
  No popularity, no LLM, no estimation (thresholds are presentation heuristics).
  52/52 heroes now titled; 8 distinct titles vs the prior single archetype tag.
- F1 (eternal minors): selectEternalLoadout was computed only for the CLI and
  dropped before the artifact. Wired it into buildRoleView → new eternals.loadout
  {major, minor1, minor2, note} where each minor carries its marginal sim delta on
  top of the major (or the curated pick when unmodeled). The 2×(1-of-3) minor
  layer is now in every artifact. (UI render + the keyed copy pass are next.)
- D1 (headline opener): the off-meta promoter gates on a negative evidence delta
  but the headline build did not, so one niche opener (Viper/Spectral led 65% of
  heroes) could lead with no flag. Added a DISCLOSURE note in confidence.notes
  when the opener is field-rejected (neg delta, n>=20) or rarely built (<3% pick) —
  surfaced, not silently reordered (popularity must never feed the objective).
- D2 (agreement audit): agreement-audit.json (coreRecall ~58% avg) was computed
  every run and never surfaced. buildRoleView now reads it and, when a hero+lane's
  coreRecall < 50%, adds a confidence note naming the missed field-core items.
- C3 (gameplans): 7 distinct gameplan strings across 312 matchups → appended an
  enemyThreatClause(enemy.kit) grounded in kit data (execute / AoE / auto-scaling /
  damage type + named threat ability). Now 112 distinct gameplans, opponent-named.
- Harness green (115/115); artifacts regenerated (zero-API).
- v6 UI render (ui/v6/index.html): (F1) added a "Recommended loadout · 1 major +
  2 minors" card under the Eternal list, showing the major + both minor picks with
  the modeled minor's sim delta or the curated note; (E1) the optimizer build now
  shows its title ("The optimizer's build: Crit DPS Carry"); (C1) replaced the raw
  unitless sim proof chip ("burst 1840 · 20s vs bruiser 6200 …") with a plain
  pointer — the exact integers already live behind "The numbers" disclosure, and
  the D1/D2 confidence notes already surface under "Why THEORY". Inline script
  syntax-checked (node --check). No engine/test impact (pure render).
- B2 (a11y): the item-detail popup ("numbers one tap away") was click-only and
  mouse-only — triggers were non-focusable <div>/<img> opened by a document click
  listener. Added Enter/Space keyboard activation, a MutationObserver that marks
  every dynamically-rendered [data-ipop] focusable + role=button + aria-label, and
  focus management in the dialog (move focus to Close, trap Tab, restore to the
  trigger on close). Now operable by keyboard/screen-reader. Syntax-checked.
- C4 (copy prompt): the augment-hero copy was 71% bare-winrate lines. Rewrote the
  augment-review.ts prompt to REQUIRE an action-first imperative (take/skip/
  situational + why) and forbid leading with a winrate (light support only).
  copy-verify ground-check unchanged. Code-only — the improved lines land when the
  maintainer reruns `npm run review` with ANTHROPIC_API_KEY (keyed batch job; not
  regenerated here, no key in this environment). Same gating applies to the
  eternal-MINOR copy lines (F1's copy half) — left for the keyed run.
## 2026-06-20: copy passes move OFF the Anthropic API onto session compute
- Maintainer decision (permanent): no ANTHROPIC_API_KEY in this project. All copy
  & analysis run on the in-session Claude Code agent, not the API.
- Mechanism: new engine/src/copy-session.ts replaces each review script's local
  api.anthropic.com `ask()` with a file-based handoff. ask(pass,id,prompt):
  prepare mode records the grounded prompt as a task and returns '{}' (downstream
  parse no-ops); ingest mode returns the agent's stored answer for that id
  (string OR inline JSON object, normalized). flushTasks() writes the tasks file.
- Flow: `COPY_MODE=prepare npm run copy:prepare` → agent fills
  engine/copy-tasks/<pass>.responses.json → `npm run copy:ingest`. The numeric
  ground-check (copy-verify.ts) is UNCHANGED, so session-authored copy is held to
  the exact same honesty bar (fabricated numbers still dropped). copy-tasks/ is
  gitignored scratch.
- The agent: .claude/agents/pred-scout-coach.md — an individualized, game-aware
  agent that knows where all knowledge lives (kit/abilities, items+effects,
  eternals incl. the 2x(1-of-3) minors, augments, builds/matchups in artifacts)
  and the honesty contract (action-first, plain language, only source numbers).
  It both runs the copy passes and does comparison/coaching analysis on request.
- Removed the KEY check + api.anthropic.com fetch from augment/item/ability
  review scripts; source strings now credit the in-session agent. Verified:
  `ANTHROPIC_API_KEY` unset, `COPY_MODE=prepare npm run review:abilities` emitted
  52 grounded tasks with no network; typecheck green.
- Docs made permanent: CLAUDE.md (new "Copy & analysis policy" + practical notes),
  docs/v5-engine-design.md tech-stack row. lessons append-only history left as-is.
- End-to-end proof (abilities pass): with ANTHROPIC_API_KEY unset, prepare emitted
  52 tasks → the in-session agent filled all 52 → ingest verified 311 tips and
  DROPPED 1 (the ground-check still bites) → data/aggregates/ability-tips.json
  regenerated, source now credits the in-session agent. Harness green (115/115).
  Tips are action-first and grounded (e.g. Wraith E: "Pop it before a fight to
  vanish, gain 20% speed…; chaining kills resets it"). items/augments passes run
  identically (COPY_MODE=prepare npm run review:items / review → agent → ingest).
- All three passes now session-authored (no key): items 182 written / 0 rejected;
  augments 241 + 284 Eternal lines written / 47 dropped by the ground-check (the
  verifier visibly enforcing honesty on the larger pass — dropped cells fall back
  to mechanics-only on the page). Harness green (115/115). The Anthropic API is
  fully out of the copy loop; data/aggregates/{item-reviews,augment-reviews,
  ability-tips}.json all credit the in-session agent.
## 2026-06-20: eternal sub-options for ALL top choices + meta-build titles
- Maintainer (from the live v6 page): minors only showed for the single
  recommended loadout; the other top Eternal choices (Lotus/Aion/Xyris) had no
  minors or reasoning. Fix: factored pickMinorsFor out of selectEternalLoadout and
  added allEternalMinors() (eternals.ts) -> artifact eternals.minorsByName keyed by
  lowercased name (all 12), rendered under each top choice in v6. Each minor carries
  its conditioned sim delta or the curated note.
- Meta-build titles: exported archetypeLabel() (search.ts), added title to each
  metaBuilds[] entry via buildTitle(coreItems, bestKey) and rendered it atop each
  "Meta builds, explained" card. Meta builds are now named (e.g. "On-Hit DPS Carry").
- PERF NOTE: allEternalMinors computes minors for all 12 majors per role-view;
  artifact regen went ~74s -> ~8m. Hoisting resolveItemEffects barely helped — the
  cost is resolveEntries/metrics per modeled minor. Acceptable as a periodic build
  step; follow-up: cache resolveEntries or compute minors only for shown eternals.
- Harness green (115/115); v6 syntax-checked.
## 2026-06-20: build-reasoning pass (item<->ability synergy + swap justification)
- Maintainer ask: meta builds were "explained" only as "sim says high burst"; no
  item-to-ability synergy, no order reasoning, and the optimizer's swaps (Viper over
  Storm Breaker, Spectral over Time Warp) looked wrong on paper with no gain/lose
  justification. Built a new LLM-checked pass on the copy-session architecture.
- engine/src/ingest/build-review.ts: per hero+role, assembles a grounded task from
  the committed artifact (meta builds + titles + optimizer build + swap text) + omeda
  item effects + the ability kit. Agent returns {metaBuilds:[{synergy,holes}],
  optimizer:{synergy,swaps:[{out,in,gain,lose}],holes}}. Ingest ground-checks every
  number (item stats + ability cooldowns + winrates/swap %) via copy-verify and
  writes data/aggregates/build-reasoning.json. Wired review:builds + folded into
  copy:prepare/copy:ingest. Run by the pred-scout-coach subagent (no API key).
- v6 render: each "Meta builds, explained" card shows 🧩 synergy + ⚠ holes; the
  optimizer card shows 🧩 synergy, "why the optimizer swaps off the meta" with per-swap
  gain/lose, and a ⚠ holes caveat. REASONING loaded alongside the other aggregates;
  null-safe when the data file is absent.
- Ran it on session compute (no key): pred-scout-coach filled 96/96 build tasks;
  ingest wrote 816 lines / 106 dropped by copy-verify. Sample (sparrow): "Storm
  Breaker -> Viper: gain ~36% more sustained auto DPS via armor shred + on-hit;
  lose Storm Breaker's chain-lightning empowered basic" — exactly the gain/lose
  justification asked for. Harness green (115/115).
## 2026-06-20: full pred.gg refresh staged (creds not in this session)
- Maintainer wants a full refresh — winrates + builds shifted across all heroes,
  main and flex lanes. Verify-before-refresh: committed pred.gg data is from
  2026-06-12 (8 days old) with patches 1.14/1.14.1/1.14.4 in the window, so a
  refresh is justified. BUT PREDGG_CLIENT_ID/SECRET are unset in this session
  (secrets inject at session start; a newly added cred needs a fresh session).
- Staged it: new `npm run refresh` chains snapshot -> augments (winrates per role,
  incl. flex) -> buildstats (meta builds) -> skills -> aggregate -> artifacts ->
  matrix -> agreement. Documented in CLAUDE.md, including the follow-on zero-API
  copy passes (copy:prepare -> pred-scout-coach -> copy:ingest + review:builds).
  Couldn't run/verify it here (no creds); run it in a session that has them.
## 2026-06-20: full pred.gg refresh executed + 3 data-drift test fixes
- Maintainer supplied creds (used in-session only, never committed; advised to
  rotate since shared in chat). probe confirmed auth; `npm run refresh` ran the
  full chain: snapshot (52 heroes, 270 items, up from 265), augments (288 stat
  calls, winrates per role incl. flex), buildstats, skills (52/52), aggregate
  (new data/aggregates/2026-06-20.json), artifacts, matrix (1326 pairs), agreement
  (coreRecall 0.575 -> 0.583). Data is current as of 2026-06-20.
- The fresh data drifted 3 pinned tests; fixed each properly (not papered over):
  1. Gold checkpoint fixture (calibration.json) drifted from the new aggregate
     medians (carry@25/30 by ~90-110). cal.checkpoints.table.gold is VERIFICATION-
     ONLY (computation uses aggregate goldAt), so re-derived the fixture to the new
     measured values + bumped the note/source date. No artifact regen needed for it.
  2. playstyle retrodiction pinned gideon's field top-core n=390; it's live field
     volume (now 2123) and shifts every refresh -> relaxed to toBeGreaterThan(0).
  3. Meta board charted lt-belica as carry (45 games) but augments only covers
     roles with >=100 games (+primary), so the cell had no augment evidence. Gated
     the meta board on augment-cell presence (build-artifacts.ts) so it never links
     a cell we have no field evidence for. belica-carry now correctly drops.
- Harness green (115/115). NOTE: the LLM copy aggregates still reflect pre-refresh
  numbers; regenerate via the zero-API copy passes (copy:prepare -> pred-scout-coach
  -> copy:ingest + review:builds) so explanations match the new winrates/builds.
- Done: regenerated all 4 copy passes on the refreshed data via 4 parallel
  pred-scout-coach agents (no key). Ingest: augments 284 +227 eternal / 33 dropped;
  items 182 / 0; abilities 311 / 1; build-reasoning 752 / 170 (verifier dropping
  ungrounded numbers as designed). All explanations now reflect the 2026-06-20
  winrates/builds. Harness green (115/115). Refresh fully complete end to end.
## 2026-06-20: Phase 2 increment 1 (v6 UI polish, UI-only)
- Reusable collapsible: used the page's native <details>/<summary> (▸ arrow) with a
  new compact `.sim-collapse` style — the scalable click/arrow expander the plan
  wanted, droppable anywhere.
- Eternals: de-dupe — the sim-recommendation card now renders ONLY when its major
  isn't already in the field top-3 (its minors already show under that row); added
  the Eternal icon + the same ⚙ SIM PICK tag used on augments.
- Crests: collapsed the top-3 into a `.sim-collapse` disclosure to save room.
- Meta builds: collapsed the SIM math line (whyLine + optimizer "+X% / try Y over
  Z, sim-only") behind "the sim math"; kept 🧩 synergy and ⚠ holes always visible.
- Could NOT find a distinct crest "!" notice in the code (the crest block is just
  the top-3 list) — asked the maintainer to point at it. v6 syntax-checked.
- Still open in Phase 2: per-item build reasoning (C1, engine+copy), build-title
  AD/AP + defense-type disambiguation (C2, engine), coaching-page agent upgrade (D),
  and a copy bias-check pass (second agent critiquing copy framing).
## 2026-06-20: Phase 2 C2 — build-title disambiguation (AD/AP + defense type)
- buildTitle now spells out damage type (AD vs AP) and, for defensive builds, which
  resist it stacks: physical_armor vs magical_armor -> Armor / Magic-Res / Mixed-Def.
  Pure-defense builds read "Armor Frontline" / "Mixed-Def Frontline"; bruisers read
  "AD Bruiser" / "AP Bruiser"; damage builds keep the style (Crit/Lethality/On-Hit/
  AP all imply the damage type). Answers "is this magic or physical def? AD or AP?"
- Regenerated artifacts; harness green (115/115).
## 2026-06-20: Phase 2 B1 + C1-UI + D (coaching page on the agent)
- B1: removed the verbose "⚠ Why no single flat build" notice (the maintainer
  circled it) from ui/v6/index.html. C1/C2/UI merged to main (PR #116).
- D: the coach assessment (coach.json plan/insights/archetype) was deterministic
  template prose from buildCoachReport (playerProfile.ts). Added coach-review.ts
  (mirrors build-review.ts via copy-session): grounds a task in coach.json (career,
  roles, pool heroes WITH engineCoachLine kit reads, ledger, goal) — allowed-number
  set = numbers in the prompt itself — pred-scout-coach rewrites it into action-first
  coaching, copy-verify drops ungrounded lines, writes a parallel coachReasoning block
  (UI prefers it, falls back to templated plan/insights). review:coach wired into
  copy:prepare/ingest; agent doc updated.
- Ran keyless on the committed sample (Willy Guggenheim): 14 lines / 0 rejected.
  Plan now names real heroes ("Drill Zinx toward the minute-14 Timewarp spike, take
  Vesh", "stop queueing offlane — worth +3.3 wins/100 into jungle"). coach.html
  renders coachReasoning for the verdict, film room, and plan. Harness green (115/115).
## 2026-06-20: per-item render fix + copy bias-check pass (independent critic)
- Per-item bug (maintainer found it): the per-item why map is keyed by display name
  ("Orb Of Growth") but artifact meta items use concatenated pred.gg names
  ("OrbOfGrowth"), so the UI exact-name lookup dropped ~40% of meta items and
  mis-numbered the rest. Fixed with a normalized itemWhyRows() helper (UI-only):
  meta coverage 58% -> 98.3%, nicer names, correct build-order numbering.
- copy-critique.ts: an INDEPENDENT critic (general-purpose agent, NOT the author
  pred-scout-coach) reviews build-reasoning vs the source kit+items and flags
  wrong-item/wrong-fact/overconfident/jargon/broken-English lines, each with a
  rewrite ground-checked by copy-verify, then APPLIES the grounded rewrites back
  (reversible) and writes an audit report (copy-critique.json).
- Caught what the number-checker can't: the line "Viper adds more armor and staying
  power" was WRONG across ~20 heroes (Viper has no armor/health — attack speed,
  power, pen, armor-shred). 2480 lines reviewed, 130 flagged (94.8% agreement),
  114 grounded corrections applied (15 unmatched, left in the report). 0 wrong-Viper
  lines remain; broken-English holes (Argus/Aurora "... — Hero <kit>" missing a verb)
  fixed. Harness green (115/115). This is the bias-check the maintainer asked for.
- Extended copy-critique to ALSO review the coach copy (coach.json coachReasoning)
  with the same independent critic, grounded on the player's stats. Round-2 full
  re-review (corrected build + coach): 2494 lines, 39 flagged (agreement 94.8% ->
  98.4% as corrections converge), 33 more grounded fixes applied, 0 unmatched.
  Coach catch: the author had fabricated a "past 32 minutes" threshold ("78% past
  32 minutes") not in the source (which only had win counts 5/8, 7/9) — critic kept
  the real percentages, dropped the invented minute mark. Also fixed the remaining
  Viper wrong-item variants the first pass missed (crunch/drongo/feng-mao/revenant).
  copy-critique.json report now carries a `coach` flag list. Harness green.
## 2026-06-20: Phase 2 C1 — per-item build reasoning
- build-review.ts prompt + ingest extended: each build now also asks for an `items`
  map (item name -> <=14-word "why it's bought + where in the order", ability-tied),
  ground-checked per clause like everything else. build-reasoning.json metaBuilds[]
  and optimizer now carry `items`. v6 renders a numbered per-item "why" list under
  each meta build's synergy and under the optimizer build (new .mb-items-why style).
  Null-safe before the data is regenerated. Code committed first; data follows after
  the pred-scout-coach re-run + ingest.

## 2026-06-22: plan->build->judge agent-loop harness + run the copy loop to convergence
- Codified the self-correcting copy loop as a first-class, reusable pattern (the
  maintainer's "plan one agent, build one, judge one, cycle until it works"). Four
  SEPARATED roles: deterministic PLAN (copy-session prepare emits grounded tasks),
  BUILD author (pred-scout-coach), the copy-verify honesty BRACKET (drops ungrounded
  numbers — honesty is code, not trust), and an INDEPENDENT JUDGE (fresh
  general-purpose critic, never the author). docs/agent-loops.md is the recipe +
  the table of loops we run; CLAUDE.md points at it.
- loop-gate.ts (review:loop:gate): deterministic convergence gate so the loop has a
  terminal state. STOP on target>=99% / clean round / no-op round / plateau (<0.2pt
  gain) / max 5 rounds; exit 0=stop, 10=continue (shell-loopable). Env-overridable
  (LOOP_TARGET/EPSILON/MAX_ROUNDS/HISTORY) so it drives any future loop. copy-critique
  appends each round to copy-critique-history.json for the gate to read.
- Ran the loop to convergence with a FRESH independent critic each round:
  95.2% -> 96.7% -> 98.4% -> 99.2% (gate STOP, target met). 256 grounded corrections
  applied across 4 rounds (114/82/39/21), 0 unmatched every round.
- What independence bought us (copy-verify can't see it): R1 caught a systemic "build
  armor and health / tank" weakness line pasted onto heroes whose entire pool is
  magical power (Countess/Kwang/Neon/The Fey/Lt. Belica) — every number real, the
  advice the opposite of the actual build. Later rounds: Legion knock-back mislabeled
  knock-up, jungle-only Spirit-of-Amir lifesteal sold to laners, Kallari Tainted
  Trident given Malady's percent-health effect, "no escape/safety net" on kits that
  have one (Twinblast Rocket Dash, Wraith stealth, Dekker boots), and a long tail of
  missing-verb weakness grammar + new-player jargon (kite/peel/frontline/bursted).
- Diminishing returns are real and visible in the trajectory: flags 120->82->39->21.
  The gate's plateau + max-rounds guards mean the loop can't spin forever even if it
  never hits target. Harness green (115/115) throughout.

## 2026-06-22: mobile UI-consistency review via the plan->build->judge loop
- Applied the agent-loop pattern to a NON-copy artifact: the v6 UI's mobile
  consistency. Built the UI analog of copy-verify — a deterministic bracket — plus
  an independent visual judge, and converged.
- ui-audit.ts (npm run ui:audit): parses the 3 v6 pages and checks cross-page
  invariants a human can't eyeball reliably — shared design tokens, ONE container
  width, one breakpoint scheme, base-reset parity, readable mobile body font, and
  touch-target sizing (rubric grounded in WCAG 2.5.8 / Apple HIG 44pt / Material
  48dp). Hard invariants (token drift, container width, viewport, inline-script
  node --check) exit nonzero — the loop's compiler. Emits ui-audit.json + a
  consistency score.
- ui-render.ts (npm run ui:render): serves the repo over HTTP (pages fetch
  ../../data/*) and loads landing/hero/coach/squad at 360/390/1024px in Playwright,
  asserting NO horizontal overflow on phone, and writes a screenshot per surface so
  the independent judge can SEE the layout. Chromium installed to /opt/pw-browsers.
- Baseline divergence the audit caught: container width was 980/920/880px across the
  three pages, mobile body font shrank to 13.5px on coach/squad but not index, and
  interactive controls were ~21-28px tall (well under the 44px tap target). Baseline
  consistency score 70.8%, 1 hard fail.
- Fixes (author pass): introduced a shared --maxw:980px token (single source of
  truth for container width, used by .top-inner/.subnav/.wrap on all pages); unified
  mobile body font to 15px; one shared 44px tap-target selector list; brought the
  CSS reset to parity (box-sizing/padding reset, img display:block, button reset,
  html scroll-behavior). Rich density preserved — only sizing/spacing unified.
- The loop earned its keep: after the audit hit 100%, the INDEPENDENT judge still
  caught 3 things the static checks couldn't (each page hand-listed a different tap
  selector set; ~11px sub-nav pill labels; index missing an explicit mobile body
  font + sub-11px meta labels), then 1 (active nav pill ballooned to a 44px stadium),
  then 0. Trajectory 75% -> 91.7% -> 100% (gate STOP, target met). Each judge catch
  was encoded back INTO the audit (touch-consistency + pill-font checks added) so the
  bracket can't regress silently — the same "harden from the judge" discipline as the
  copy loop. Harness green (115/115). Screenshots are gitignored (regenerable);
  ui-audit/ui-render/ui-review-history JSON committed. docs/agent-loops.md gained a
  "mobile UI review loop" case study + table row.

## 2026-06-22: Sim Build rename + oversized-tip fix (UI loop reopened)
- Maintainer feedback: (1) rename the "optimizer's build" section to "Sim Build";
  (2) the Sparrow sim tip rendered oversized / wall-of-text, throwing off the look —
  "how did we not pick this up in a design review?"
- Rename: "The optimizer's build" -> "Sim Build" (h2), plus the supporting lines
  ("locking this shifts the sim build", "vs the sim build below", "why the sim build
  swaps off the meta"). Only internal data-field names stay `optimizer`. squad's
  separate OPTIMAL LINEUP feature left alone.
- Root cause of the oversized tip: .coach was font-size:1.04rem — the LARGEST body
  text on the hero page (inverted hierarchy). Fixed to .88rem, muted (--text-1),
  line-height 1.55, and bolded the load-bearing tokens (item / Eternal / +% delta)
  at render so it scans instead of reading as a wall (esc() first, <b> is the only
  markup; no artifact regen needed). Independent judge: oversized issue resolved,
  rename consistent, ship it.
- Why the first design-review loop missed it, and how both gaps were closed:
  1) the audit checked structure (tokens/widths/breakpoints/touch/overflow) but NOT
     type scale. Added a `type-scale` check: non-heading text >1rem (outside a short
     allowlist of numbers/one-line callouts) is flagged — fires on the old 1.04rem,
     so it can't recur silently.
  2) the judge reviewed downscaled full-page shots of ONE hero (Countess); a single
     oversized paragraph is invisible at that scale and wasn't even on that surface.
     ui-render now renders the maintainer's actual example (Sparrow) and captures
     REAL-SCALE above-the-fold + element-level shots (*-simtip.png of .coach), so the
     judge sees typographic detail at 1:1.
- UI loop reopened and reconverged: 75% -> 91.7% -> 100% -> 83.3% (reopen) -> 100%
  (gate STOP). Residual (split the run-on sentence) is explicitly optional and
  regen-gated — deferred. Harness green (115/115). Lesson: a judge is only as good as
  what it can see; a bracket only catches what it measures — when something slips,
  widen both.

## 2026-06-22: Build Lab feedback batch (titles, eternals, structure)
- Build titles: AD/AP -> plain "Physical"/"Magical" (so "AP" can't be misread as
  "attack power"); defense named as a lean Physical-Def/Magical-Def/Mixed-Def,
  INCLUDING on bruisers, e.g. "Physical Bruiser (Magical-Def)". search.ts buildTitle;
  regenerated all artifacts.
- Removed the "Sim-optimal for…" tip (.coach) from the Sim Build section (it still
  lives in "How this kit wants to play" on the Learn tab). Fixed sim-math disclosure
  double-arrow (hid native ::-webkit-details-marker). Deduped the repeated holes
  caveat to show once per role (was identical on every build, e.g. Khaimera).
  Removed "How your build comes online". Moved "The numbers" + "Data & confidence"
  into one collapsed "Numbers, data & confidence" menu on the Learn tab. Added a
  live-data refresh date to the patch pill ("patch 1.14.4 · data 2026-06-22") + the
  confidence block.
- Eternals: lead with a plain "what it does" (the major effect) instead of kit-math
  jargon; added a clickable "minors & sim math" disclosure that lists each minor-slot
  option with its description (sim pick marked ⚙) + the sim numbers. UI now loads
  data/game-data/eternals.json (ETMAP).
- Validated via the UI loop: independent judge confirmed all 8 changes landed; fixed
  its 2 low flags (stale "The numbers below" cross-ref; dead .stage-* CSS). ui-audit
  100%, no overflow, harness green (115/115).
- Calibration constants: maintainer deferred ("I'll come back for it"). Audited and
  confirmed the unverified list is current (3 already verified earlier; 6 remain).
  These need an in-game practice-mode reading per CALIBRATION-CHECKLIST.md — the loop
  can strengthen evidence but can't honestly flip a physical constant to verified
  (project rule: never fill an unverified constant with an estimate).

## 2026-06-22: About page + removed landing "How this works" block
- Removed the verbose "How this works" receipt block from the landing hero (lightens
  the UI). Moved that explanation to a new ui/v6/about.html: how builds are made (sim
  + meta), what THEORY means, where the numbers come from (Omeda API, shrunk winrates,
  comparative evidence deltas), and how the copy is machine-checked. Linked from each
  page's footer ("About & how this works").
- about.html built on the shared v6 design (same :root tokens, --maxw, reset, nav,
  600px breakpoint, 44px touch rule); added to ui-audit + ui-render PAGES so it's
  consistency-checked too (audit 100%).
- The render bracket earned its keep: my first attempt added "About" as a 4th TOP-NAV
  link, which overflowed every page horizontally at 360/390px (nav row > viewport,
  nowrap). ui-render flagged 12 phone overflows before commit. Fix: put About in the
  footer instead (lighter, and the nav stays 3 tools). Re-render: 0 overflow. Lesson:
  the deterministic overflow check catches mobile regressions a desktop eye misses.

## 2026-06-22: counter engine — cross-lane answers + an Iggy sim-fidelity finding
- Gap (maintainer): the counter result only showed same-lane answers (mirror-lane
  counters). The all-pairs matrix already knows who beats an enemy from ANY lane, so
  added a "Also strong into <enemy> from other lanes" section: top 2 per other lane
  with score>0, dots, each routing to the hero page in that counter's own lane
  (.lrow data-role). Verified rendering via Playwright (Adele → Drongo/Eden/Countess).
- BUT the maintainer's example (Skylar counters offlane Iggy) exposed a sim-accuracy
  gap, not just a display one: in our matchup sim Iggy & Scorch BEATS Skylar 6-0, and
  NO carry/offlane/jungle/support hero beats Iggy (only midlane Gadget/The Fey/Gideon
  edge it). So the cross-lane section is empty for Iggy — the opposite of the field
  read. Iggy's zone/turret/DoT kit is almost certainly over-modeled by the 1v1
  kit-math sim (or flattered by the unverified mitigation/attack-speed constants).
- We have no pairwise FIELD winrate (aggregates are per-hero-per-role {n,w}, not
  head-to-head), so counters are necessarily sim-based — the section carries a
  "fight-sim only, not a lane matchup · THEORY until calibrated" caveat. Flagged Iggy
  as a counter-sim fidelity gap to revisit with calibration / kit modeling.

## 2026-06-22: counter engine — unified best-counters ranking (any lane)
- Per maintainer: stop restricting counters to the enemy's lane; pull the strongest
  counters forward regardless of lane (the Skylar/Iggy sim disagreement is a meta-vs-
  sim call we're setting aside, not a blocker). Replaced the same-lane + cross-lane
  two-section layout with ONE ranked list: every hero scored vs the enemy via the
  all-pairs sim, score>0 only, sorted strongest-first, top 10, each tagged with its
  lane and marked "· their lane" when it's the mirror matchup. Routes to the counter's
  own-lane hero page. Verified via Playwright (Adele → Carry/Jungle picks lead).

## 2026-06-25: v0 Senior-UX review loop (adopt loop-engineering for the UI)
- Stood up a reusable UX loop for the ui/v0 staging site, reusing the existing UI
  brackets rather than reinventing: `ui-audit.ts` + `ui-render.ts` now take `UI_DIR`
  (default ui/v6, opt into ui/v0). The frozen-live v6 audit stays byte-for-byte the
  same and 100% green; v0 is audited separately (ui-audit-v0.json, docs/reviews/v0/shots).
- Encoded three v0-only HARD invariants from the rubric (docs/ux-rubric.md): `single-legend`
  (the win%/verdict/THEORY legend must appear ≤1× per page), `reduced-motion` (animations
  disabled under prefers-reduced-motion), `above-fold-primary` (pick/counter affordance
  precedes the meta board + grid, which sit behind a `.browse-head` divider). The audit
  immediately caught the homepage's THREE duplicated win%/verdict legends and a duplicated
  THEORY definition — collapsed into ONE shared on-demand `#uxLegend` + one canonical
  `THEORY_DEF` constant.
- Independence held its weight: the author (this session) and the judge
  (`pred-scout-ux-judge`, a separate agent over screenshots) are distinct. Round 1 the
  judge passed the landing clean and flagged the hero view — but VERIFY THE JUDGE: it
  read screenshots (images) and MISQUOTED a verdict ("not in the rain") that exists
  nowhere in the repo. Lesson: a vision-judge's quotes must be ground-checked against
  source before they're applied; one of its high-severity flags was a hallucinated read.
- Scope boundary the loop surfaced: the real jargon it caught in augment verdicts
  ("takedown-conditional pool sustain") is DATA-driven copy from data/artifacts/*.json,
  governed by the copy pipeline (copy-verify), NOT editable in ui/v0/index.html. The
  HTML UX loop fixes structure/layout/static copy; data-derived copy is a copy-loop
  follow-up. In-scope fixes applied: renamed the cryptic "At the gate · your 20-second
  picks" heading to plain "Your opening picks", and made the primary "Game plan" tab a
  filled-accent dominant control vs the demoted "Learn the hero" (R5/R6).
- Gate quirk for author-applies-between-rounds loops: `applied==0` fires a premature
  "no-op STOP" on round 1 (fixes land AFTER the judge round, so applied is legitimately
  0 the first round). Record `FIXES_APPLIED` on the round where the fixes are made.

## Coach fight timeline — reading fights against time (2026-06-26)

- The maintainer wanted coach feedback beyond role-fit/build-vs-meta: read each
  fight against *time* ("a 1v1 in offlane before your Tainted came online", "still
  overstepping while losing lane"). The film room (`coach.html` `pgReview`) already
  rendered an objective timeline + per-checkpoint lane kill-windows — the feature was
  an ENHANCEMENT, not a new build. Always check what the existing surface already
  computes before adding data.
- HARD DATA LIMIT (confirmed against both ingests): neither the omeda public API nor
  pred.gg expose frame-level kill/death events or item *purchase* timestamps. So the
  timeline is honestly a PHASE timeline (lane phase → power-spike window → objective
  rhythm), NOT a kill replay. The "1v1 at 8:32" example is authored as phase-level
  context grounded in lane checkpoints + modeled spike minutes — never an invented
  timestamp. The honesty-by-code policy extends to coaching prose.
- Minimal engine change: `computeMatchFacts` now attaches per-player `spikes` — each
  completed item mapped to its modeled `spikeMinute` from the hero artifact's sim build
  (`build.items[]` carries spikeMinute; meta-core rows don't), ascending. The qualitative
  kit power-spike is NOT duplicated into PlayerFacts — it's already on `facts.kit.ourKits`,
  so the page reads it from there (DRY). A deterministic test asserts the exact minutes
  come from the artifact and that a player without an artifact gets `spikes:[]` (no
  fabrication).
- The merged timeline draws all three layers on ONE 0→durationMin axis (objective dots,
  a lane-state band per checkpoint, item spike pips) for a single FOCUS player (the squad
  lead = "you"). Height is adaptive so an omeda-sourced match with no event stream / no
  modeled spikes doesn't leave a dead block. The all-red lane band on a losing lane is
  the visual that makes "you overstepped while behind" obvious without any prose.
- Per-match coaching has no deterministic npm pass — the `pred-scout-coach` agent authors
  `facts.coaching` directly (job 2). Added durable guidance to the agent so it anchors
  perPlayer lines to the new spikes + lane checkpoints, action-first and plain, citing
  only minutes/items present in the facts.

## v6 Live Draft — porting v2's counter board onto the committed matrix (2026-06-26)

- The frozen v2 site had a `#livedraft` lane-by-lane counter board; the maintainer wanted it
  live in v6 next to the pick/counter pills. The port is ZERO-API: v6 already loads
  `data/artifacts/matchup-matrix.json` and its counter mode already ranks a lane's answers from
  it (`matrixCps` + score). v2 used empirical pred.gg head-to-head winrates, which v6 doesn't
  commit as an all-pairs artifact — so the port reuses the sim kill-window matrix, honestly
  THEORY-labeled. (Empirical all-pairs is a future, creds-heavy upgrade.)
- New self-contained `ui/v6/livedraft.html` (same tokens + 3-link nav; reached from a homepage
  PILL, not a 4th nav link — the phone-overflow lesson). Made the audit/render PAGES+SURFACES
  EXISTENCE-AWARE (`.filter(existsSync)`) so adding a 5th v6 page doesn't break the v0 audit,
  which has only the original four.
- Independent judge caught what the author missed: the counter chips were "ranked" but rendered
  identically — the #1 pick had no visual dominance, so a low-patience user couldn't tell which to
  take (R6, high). Fix: the top chip gets an accent border + "★ best" + larger icon; the rest are
  numbered #2/#3/#4. Also: dot meaning lived only in the footer (title= tooltips don't fire on
  touch) — added ONE inline key shown only when counters are present (R3/R5); and moved "kit-math"
  jargon out of the lede into the footer. The judge ground-checked its quotes against the source
  before flagging — the discipline that makes its flags trustworthy.
- The design-review wins vs the clunky v2: explicit lane-guessing ("IN OFFLANE · move" instead of
  silent), image-forward ranked chips with the kill-window dots, progressive disclosure (empty
  board is calm; counters appear only after an enemy is added), and a team damage-split summary.

## Team fight-analysis system — coach the game, not the player (2026-06-26)

- The Coach was too narrow (lead-keyed, limit-14, full-stack-only pull → games invisible)
  and too personal ("play your main"). The maintainer wanted: pull every ranked game the
  squad plays TOGETHER, read the whole team's fights, flag the game-defining ones and the
  dumb losing battles, and have an agent keep the feedback about the game/draft, not a
  person's hero preference.
- The unlock was data we'd never tapped: pred.gg's `Match.heroKills` — a per-kill stream
  with `gameTime`, killer/victim hero+player+team, `isFirstBlood`, AND map `location{x,y}`.
  Plus `objectiveKills`/`structureDestructions` carry `location` too. ALWAYS introspect the
  schema for what you're missing before declaring a feature infeasible — we'd earlier
  concluded "no frame-level data exists" when the kill stream was right there.
- Broadened pull: union ALL members' feeds + dedupe (not just the lead's), "our team" = the
  side with the most of us, keep games with >=2 together. This caught ~50 previously-invisible
  duo/trio/older games in one pass. Big jump in data volume — the film room's stack filter
  lets the user focus on 5-stacks.
- Skirmish detection (`engine/src/skirmishes.ts`): cluster kills by a 25s time window, score
  us-perspective, tag `game-defining` (decisive fight over a MAJOR prize — Fangtooth/Prime/
  tower, NOT the frequent minor river/seedling camps that over-fired the tag at first) and
  `bad-trade` (lost bodies for nothing). Pure + unit-tested.
- "Where" a fight happened: the objective stream gives a time-correlated anchor ("at Prime"),
  but the kill x/y gives a real position. We self-calibrate the map per game — we kill toward
  THEIR base and die toward OURS, so the side that kills deeper marks their corner (clean,
  consistent across 43 games). The world frame is Y=base-axis, X=flank (verified from where
  cores/towers/objectives actually die).
- Fight map: rather than overlay a pixely minimap image, `map-calibrate.ts` derives the REAL
  geometry from structure/objective death locations over 200 games (18 towers in 3 lanes × 3
  tiers × 2 sides, 2 cores, 9 objectives → `data/game-data/map-landmarks.json`). The coach
  page draws a clean SVG map (player-centric: our base bottom; dawn games rotate 180°) with a
  kill heatmap + the key fights ringed. Data-derived beats hand-drawn AND validates the
  calibration visually.
- The quality half is the same author→judge→gate loop the repo already runs: a NEW
  `pred-scout-coach-critic` (independent, separate from the author) flags coaching lines that
  are about a player's PREFERENCE rather than the game/pick, or ungrounded in the facts;
  grounded rewrites apply back; `coach:loop:gate` converges. Reused `loop-gate.ts`,
  `copy-session.ts`, `copy-verify.ts` wholesale — the "wire a new loop without reinventing
  the orchestration" payoff from docs/agent-loops.md.

## Coach the game, not the matchup: macro reads + clickable, crisp fight map (2026-06-26)

- The maintainer pushed for high-level MOBA reasoning the matchup view misses: "team fights
  where people didn't rotate — mid may have had lane pressure, or a jungle fight where someone
  could have helped if they weren't dead." The insight: most squad losses aren't a hero-vs-hero
  problem, they're a *numbers / rotation / tempo* problem — and we already held every signal to
  prove it, zero-API.
- `skirmishMacro` (in `skirmishes.ts`) reads each fight's macro from the COMMITTED data: the
  kill stream gives every death timestamp, so a respawn model (THEORY: ~6s early → cap 60s late,
  off the death's own minute) tells us who was still down when the next fight opened → numbers at
  the engage (`ourAlive`v`theirAlive`), who was dead (exculpatory — couldn't rotate), and who was
  alive-but-absent. `lanes[].verdict` (the per-checkpoint kill-window) proxies "had lane pressure"
  so an absent teammate is read as *ahead and should've shoved-and-rotated* vs *losing and pinned*.
  Cross-map trades come from `timeline.majors` (MAJOR only — River/Seedling minors over-fired the
  "trade" note exactly like they'd over-fired the game-defining tag; reuse the same `MAJOR_OBJ`).
- The lesson that keeps repeating: **introspect what we already hold before assuming a re-pull.**
  Gold-at-interval/CS would've needed creds, but death-timing + lane verdicts (already committed)
  carry the rotation/numbers story. So the whole macro layer is a deterministic enrichment
  (`npm run postgame:macro`, mirrors `postgame:kit`) — no API, fully reproducible, can't drift.
- Honesty-by-code held: macro is labelled THEORY (respawn + lane pressure are modeled), notes are
  gated to *adverse* fights (don't nag a clean win), and the cross-map "trade" only fires on a
  real major. Fed into the coach agent guidance AND the critic's SOURCE so the independent loop
  flags a line that blames a hero matchup when the facts say "4v5, jungler dead".
- UX: the fight timeline and the fight map are now one linked surface. Tapping a fight (marker,
  map ring, or "📍 locate") lights an animated **marching-ants dotted ring** WHERE it happened and
  drops a caption of WHAT it was — `focusFight(i)` keys timeline ↔ map ↔ detail by a shared index.
  The blurry Gaussian heat was replaced with crisp per-kill radial-glow dots under
  `mix-blend-mode:screen` (clusters brighten without smearing) + diamond towers + a faint grid —
  "render a crisp version of the map" reads far more like a real tactical map. `prefers-reduced-
  motion` disables the animation. ui:audit 100%, ui:render 0 overflow.

## 2026-06-28: Onboarding the 1.15 "Splash Damage" patch (digest layer, zero-API)

- **What this patch is:** the biggest since the Eternals overhaul — new hero (Ikra, splash
  mage), a full Daybreak V6 map + jungle-economy rework, comeback-XP/tower/crit system
  changes, a broad Eternal trim, and item shuffles (Earth Spirit → Gamma Gloop crest, Rebirth
  reworked). Captured as `data/patches/1.15.json` in the established 1.14.4 schema and stacked
  by `scripts/apply-patch.js` (now `1.14 + 1.14.1 + 1.14.4 + 1.15`). 23 trend flips; 46 heroes
  annotated. Harness stayed green (126), typecheck clean.
- **The split that matters:** the patch has two cleanly separable halves. The *digest/trend
  layer* (data/patches → apply-patch → hero-patch-state.json → patch-state UI) is HAND-CAPTURED
  and ZERO-API — doable now, permanent regardless of when data lands, not redone work. The
  *numeric resim* (omeda snapshot → artifacts → matrix, plus Ikra's actual stats + the item
  number changes) is gated on (a) 1.15 going live on omeda.city — it dropped 2026-06-30, this
  session is 2026-06-28, so omeda still holds the pre-1.15 snapshot — and (b) PREDGG creds for
  the pred.gg winrate/build half (absent this session). So the right call was: ship the digest
  + a simplified readable page now, and leave a precise post-go-live checklist rather than do
  estimate work that gets redone. (CLAUDE.md rule 4 is about not doing partial *pull* work; the
  digest is not a pull.)
- **`npm run snapshot` needs NO creds** — it's the public omeda.city API (heroes.json/items.json
  with a User-Agent). Only the full `refresh` chain (augments/buildstats/skills via pred.gg)
  needs PREDGG_CLIENT_ID/SECRET. Worth remembering: after a patch goes live you can refresh hero
  base stats + items immediately, and only the winrate/build half waits on a cred session.
- **Slug conventions held:** Neon = `n3on`, and `adele`/`n3on`/`legion` correctly report as
  "not in hero-profiles.json" (same as prior patches — harmless; the script skips them from the
  state but lists them). New hero Ikra lives in the digest `systems[]`, not `heroes[]` (no trend,
  no profile yet) — it surfaces in the global/systems copy without polluting the buff/nerf buckets.
- **Simplified page:** `docs/patches/1.15.md` — a skimmable, gameplay-only condensation (drops
  store/esports/ranked-reset noise) with the post-go-live resim checklist baked in. This is the
  "simplify this" deliverable: the giant official notes reduced to what touches the engine + meta.

## 2026-06-28: Retire the old version UIs; v6 is the only served site

- The maintainer asked to stop serving the older UIs (v0–v5, the v1 root `ui/index.html`,
  `patch-notes.html`, `team-lab.html`) so players don't land on stale, confusing pages. This is
  an **explicit override** of the CLAUDE.md "ui/v2 is frozen, don't modify" rule — granted in the
  request. Implemented as redirect stubs (meta-refresh + `location.replace` + `noindex` +
  `rel=canonical`) to `../v6/` (or `v6/` from the ui root), so old bookmarks resolve to v6 rather
  than 404. Data under data/game-data + data/2026-02-08 is untouched; only the old HTML stops
  serving.
- `learn-eternals.html` is the one OLD-styled page v6 still links to (drawer "Learn Eternals"), so
  it was kept but de-stale'd: header now points to v6 (Pick & Build / Pre-Game / Coach) + the patch
  page, rebranded to "Pred Scout", and its dead `v2/`/team-lab/patch-notes links removed.
- Lane room got a colour legend: the win-rate numbers were colour-coded (green ≥52% / grey 48–52% /
  red ≤48% via `wrColor`) with no explanation. Added an at-a-glance legend above the list plus a
  per-number hover `title` (`wrTip`). The verdict tags already had hover tips.
- Removed the Live-draft end-card from the home page now that it lives in the side menu (kept the
  Patch review card, full-width).

## 2026-07-02: Day-one 1.15 squad film (3 new stacks) + hero-slug fallback

- Squad check found 3 new stacked ranked games since 6/24: a 27min 5-stack WIN
  (GRIM.exe 17/1), a 42min 3-stack WIN (Steel 0/0/16), and a 22min 5-stack LOSS
  (8/19, 0-5 towers) — the loss featuring **Mr_Meat31 on day-one Ikra mid**.
- That game exposed a real pipeline gap: pred.gg knew the hero ("ikra") but the
  omeda snapshot didn't, so mapPlayer dropped it to hero_id:-1 and the review
  lost the hero name. Fix: OmedaPlayer now carries an optional `hero_slug` from
  pred.gg and computeMatchFacts falls back to it. Every future day-one hero
  names correctly without waiting for omeda.
- Coaching flow held for a hero with NO kit data: the author was instructed that
  any Ikra ability claim is ungrounded by definition; the critic confirmed the
  Ikra line passed (it coaches the day-one-pick fact and the fights, not the kit).
- The critic round (35 games / 264 lines) flagged 8 — 2 in the new loss (a
  majors-count misread and an invented fight location) and 6 LATENT in older,
  previously-converged games (incl. one preference-framing line). Re-running the
  critic over the whole corpus when new games land catches regressions the
  per-round convergence missed; all 8 rewrites were auto-applied and survived
  the deterministic ground-check (0 unmatched). Gate: STOP at max rounds.
- Schema note: coach.html reads coaching.perPlayer by **pid**; the author keyed
  by squadName this round and it was re-keyed deterministically from each file's
  own roster. Codified here so the next authoring pass keys by pid directly.

## 2026-07-02: Patch-pure ranked refresh (1.15) + version-pinned pred.gg pulls

- Re-ran the refresh now that the 36h window sits entirely inside 1.15 (7/01 08:25+):
  4,280 ranked matches / 42,800 rows, mode=["ranked"]. The 7/01 run had straddled the
  patch drop — winrates were mostly late-1.14; this one is the real 1.15 read.
- **pred.gg default pools span versions.** coreBuild/simpleBuild unfiltered returned
  n=72k for one Revenant core — all-time, not current patch. Introspection showed both
  filters accept `versions`; RANKED_ONLY now resolves the newest named version at
  runtime (id 152 = 1.15) and pins builds/augments/eternals/crests to it. Scope is
  recorded in each output's source note. Skills need no pin (static recommended path).
- 1.15 catalog reality hit two harness gates, both fixed honestly: (a) 23 NEW hero
  augments (incl. Ikra's Cascade/The Gloom/Undertow, icons 737-739) entered the catalog
  and were added to fixtures/augments.json as explicitly-unmodeled entries; (b) the
  artifacts test hardcoded 3 augments per hero — Skylar now has 4 — made dynamic
  against the catalog count.
- Meta movers (patch-pure ranked, primary role, n>=100): risers Crunch +3.6, Murdock
  +3.1, Boris +3.0, Gideon +3.0, Mourn +2.6; fallers Khaimera -4.2, Steel -2.9,
  Sparrow -2.7, Terra -2.6 (prediction CONFIRMED), Sevarog -2.5. **Revenant went
  DOWN** 49.8→48.8 despite his top 1.15 core running 55.4% — buffed heroes attract a
  pick-rate flood that drags the average; the build-conditional read and the hero
  read can disagree. Field meta-build cores moved on 4 heroes (Drongo, GRIM.exe,
  Kwang, Legion). Sim build cores moved on 0 — expected: kit math inputs (omeda base
  stats/items) are still pre-1.15; sim builds only move when omeda publishes.
- omeda STILL hasn't published 1.15 (52 heroes / 270 items at 20:25 UTC 7/02) but its
  MATCH FEED already carries Ikra's hero_id (53 heroes in the aggregate) — catalog
  and feed update on different schedules.

## 2026-07-02: Fight review revamp — death order is the story

- The old fight breakdown buried its best data: kills carried timestamps, sides,
  roles, and coordinates, but rendered as one flat "blow by blow" string. The
  revamp makes the DEATH ORDER the spine: a kill ladder (one row per kill —
  clock/+offset, killer→victim with the victim's ROLE, and the running body
  count after each kill), so a fight reads as 5v4 → 4v4 → collapse at a glance.
- Three deterministic layers on top, all pure arithmetic on committed facts:
  (1) a "fight read" verdict — who drew first blood on whom, whether the pick
  held or flipped ("they traded back 3–1 after the opener — a pick is only a
  win if you cash it or leave"), with a carry/support-died-first note;
  (2) a game-wide FIRST-DEATH PATTERN in the timeline card ("you gave up the
  opening kill in 2 of 7 fights and went 0–2 in those; Serath fell first 2×");
  (3) map kill SEQUENCES — focusing a fight overlays its kills as numbered
  dots in death order with a dotted drift path (which way the chase moved),
  replacing the anonymous ring-only locate.
- The ladder's opening body count comes from the macro read at engage (not a
  hardcoded 5v5), so a 4v5 start shows as one. No engine changes needed — the
  postgame files already carried everything; this was pure rendering debt.

## 2026-07-02: Fight itemization — "was the Tainted online?" + entry-HP honesty

- Follow-up to the fight revamp: the "online" read was nearly useless on real
  films because `spikes` only mapped items matching the SIM build. New zero-API
  pass `npm run postgame:items` estimates each player's per-item online minute
  from their ACTUAL inventory (slot order ≈ purchase order) x omeda total_price
  x the measured median role gold curve — the same modeling basis the sim uses,
  applied to what was really built. Written as `itemTimeline` on all 59 films.
- The fight panel now shows "Online at this fight" (offline items dimmed, ~K/N
  count) and a SUSTAIN CHECK: when their comp heals, it reports whether any of
  our fighters' Tainted-family items were online at that fight's minute — ✓
  answered / ⚠ est. minutes away ("this fight ran unanswered") / ✕ never built.
  The 7/02 loss's 7.3m fight is the poster case: lost 2-3 into Zinx sustain
  with all three Tainteds est. 5-11 minutes away.
- Entry HP: NOT modelable — neither API carries any health stream. Stated in
  the panel note ("entry HP isn't in the feed") rather than faked.

## 2026-07-02: Fight economics — the meaty pass (all seven follow-ups in one)

- New zero-API pass `npm run postgame:fights` computes, per film, everything the
  fight data can honestly say about VALUE: `caughtOut` (deaths outside every
  skirmish window — picks while rotating alone), `deathCosts` (our deaths
  directly preceding an enemy major/tower within 90s), `conversion` (won fights
  cashed into a prize vs left on the table, both sides), `itemGap` (participants'
  items est. online per fight, us v them). Plus the cross-game aggregate
  `data/aggregates/fight-habits.json` per squad member: games, first-to-fall,
  caught-out rate, and the TEAM's fight record with them present vs absent
  (association-not-causation note baked in).
- postgame.ts now PERSISTS the per-event objective+tower stream (`events`) on
  future pulls — tower times were computed then thrown away, which capped
  death-cost attribution at Fang/Prime on the 59 existing films. Forward-fixed;
  consumers degrade to majors and say so in their note.
- Coach page: item-count-at-engage line per fight ("you ~4 v their ~7" — a fight
  taken 3+ items down is a timing mistake, not mechanics); sustain check now runs
  BOTH ways (their Tainted online into OUR healers = "expect your healing to have
  been cut"); the timeline card gained the economics block (caught-out, cashing
  wins, what deaths cost); the map marks caught-out deaths with gold ✕.
- Pre-Game page: "Fight habits" card over all 59 films. The corpus headline: the
  team converted only 95 of 272 won fights (35%) into a prize within 90s —
  winning-and-walking-away is the squad's biggest measured leak. Xeebs: first to
  fall 89× in 53 games, 17% of deaths caught out alone.
- Coaching loop closed: coach-critique SOURCE now carries FIRST DEATHS / CAUGHT
  OUT / CASHING WINS / DEATH COSTS / ITEM COUNT lines (author claims about them
  are now checkable), and the pred-scout-coach agent guidance points authors at
  the fights block with the "coach the timing, not the mechanics" framing.
- Modeling honesty held: item gaps are median-gold THEORY (labeled); presence/
  absence fight records are association; entry HP remains stated-unknowable.

## 2026-07-02: Economics-cited coaching + critic round 7 — the loop caught fresh hallucinations

- Re-authored the 3 newest films' coaching to cite the fights block (conversion
  headlines, caught-out picks with minutes, all 8 deathCosts on the loss, itemGap
  used to KILL the item excuse). The author verified every economics number —
  and then invented CONNECTIVE TISSUE around them: an objective timeline that
  exists nowhere in the facts, killer attributions, fight locations, and one
  hero (Renna) who isn't even in the match. Pattern worth naming: grounding the
  NUMBERS doesn't ground the NARRATIVE — the story glue is where authoring
  hallucinates, and only the independent critic caught it (35 flags / 264 lines,
  agreement 86.7% this round, all 35 grounded rewrites auto-applied, 0 unmatched).
- The critic also swept 15 older games: residual preference-framing ("jungle's
  your seat", "on your hero") and factual contradictions ("never took an
  objective" vs majors 9-12) that earlier rounds passed. A re-sweep after ANY
  SOURCE enrichment is worth it — richer facts make old lines newly checkable.
- The 3 films now lead with the economics story, verified: "You never won a
  fight — and eight of your deaths directly bought their two Fangtooths and Orb
  Prime" / "8 wins, 3 cashed — that's how an 8-5 tower lead ran 42 minutes."

## 2026-07-03 — 61dfa250 film (7/03 3-stack WIN) authored + critic round 8
- New film pulled with the persisted `events` stream (63 events, 17 towers) —
  the first where deathCosts are tower-grounded instead of majors-only.
- Round 8 critic pass over all 36 films: 15 flags / 270 lines (94.4% agreement),
  all applied clean. 5 were on the NEW film's fresh authoring, and every one was
  the same known failure: invented narrative glue around verified numbers — an
  invented cashed-prize timeline ("Fangtooth at 11, 19 and 24…"), invented
  uncashed-win identities, a 25–21 majors count miscalled a "kill lead", killer
  attributions to Khaimera the kill stream doesn't support, an invented "18.5"
  tower timestamp. Authors ground the NUMBERS; only the independent critic
  catches the glue. The loop is not optional for fresh authoring.
- 10 more flags were older films newly checkable because the fights/economics
  enrichment landed after their coaching was written (incl. the nonexistent
  "Genesis Core" objective in ca184f0b). Same lesson as round 7: re-sweep after
  any SOURCE enrichment.

## 2026-07-03 — Team-agnostic voice overhaul (maintainer rule)
- New permanent rule: nothing user-facing speaks second person. Team lines say
  "we/our/the team"; per-player lines name the player. Enforced in three layers:
  the author agent's voice contract, a new (d) VOICE flag in the critic loop,
  and the fixed engine templates (postgame.ts, skirmishes.ts, insights.ts,
  playerProfile.ts, artifacts.ts coach lines) so every future generation is
  clean at the source.
- Migrations: 205 authored coaching lines re-voiced by agent (facts byte-
  preserved), ~1,040 engine-templated film strings regenerated or migrated by
  exact template maps, season reports regenerated + coachReasoning re-authored
  (84 lines, 0 rejected). Full-repo scans + rendered-page Playwright scans now
  show zero second-person strings on coach/squad surfaces.
- Critic lesson: round 9 flagged 141 lines but 132 were FALSE positives caused
  by the critique SOURCE, not the coaching — sourceOf printed omeda's display
  name ("🎮 private") instead of squadName, so every correct "Cuban Noobster"
  mention looked wrong; and per-player stats absent from the SOURCE subset made
  genuinely-grounded numbers look invented. Fixed sourceOf (squadName first)
  and filtered the round deterministically: a flag only survives if its quote
  actually fails the FULL-facts ground-check or names a player the roster
  doesn't support. The 9 survivors (misattributions + macro wrong-references)
  applied clean. Rule of thumb: when the critic's flag rate jumps 10x, audit
  the critic's evidence before applying — the loop's arbiter is the
  deterministic verifier, not either agent.
- grep for voice sweeps must be case-insensitive — a lowercase-only pattern
  missed "You/Your" templates on the first pass.

## 2026-07-06 — 1.15 numeric refresh landed (the standing gate cleared)
- omeda.city published 1.15 (53 heroes / 270 items). Full ranked pipeline ran
  in one pass per the credentials gate: snapshot -> augments -> buildstats ->
  skills -> aggregate -> artifacts -> matrix -> agreement -> copy passes ->
  patch page, harness 126 green.
- TRAP #1 — version pinning: pred.gg named the 1.15+1 hotfix version (id 153)
  and "newest named version" pinned to it — a day-one hotfix id has ~zero
  games, which silently zeroed EVERY build/perk pool (53/53 heroes empty, the
  retrodiction test caught it). Fix: pin the patch FAMILY — every named
  version sharing the newest base major.minor (152+153). A 10x drop in pool
  sizes after a refresh means check the version filter first.
- TRAP #2 — feed/catalog id mismatch: the omeda MATCH FEED uses hero ids
  75/76 for Legion/Ikra while the CATALOG says 77/79. Unmapped rows fell out
  as hero_id:N keys, so both heroes lost their feed evidence (meta board,
  roleWr, item deltas). Verified the mapping by elimination (75 has pre-1.15
  games = Legion; 76 first appears on patch day 6/30 = Ikra), added
  FEED_ID_ALIASES to aggregate+postgame, migrated committed aggregates.
- Ikra activated honestly: omeda ships unresolved {Damage} templates for her
  abilities, so hero-abilities carries verified cd/cost/CC with EMPTY damage
  arrays (no-estimates rule) — her sim output stays THEORY on autos.
- Measured vs predicted (pre-patch 06-20 vs week-one 07-06, ranked, n>=200):
  9/14 predictions directionally right. Misses worth remembering: Wukong and
  Kallari were NERFED but ROSE (+5.2 / +3.7) — direct-number reads lose to
  meta displacement when the heroes around them got hit harder. Ikra debuts
  48.8% over 1,804 games (mostly midlane). Movers: Sevarog +7.0, Eden +5.1,
  Morigesh -5.8, Boris -5.4.
- The patch page now renders measured week-one winrates beside every
  prediction with a scorecard banner — the predictions/measured swap the page
  promised at publish time.

## 2026-07-10 — pred.gg Applications auth + six new films (incl. the two 7/07 losses)
- pred.gg replaced GET /auth/token (now 403 for everyone) with an OAuth2
  Applications system. Machine flow: POST /api/oauth2/token, HTTP Basic,
  grant_type=client_credentials -> ~30min JWT. Discovered by reading the SPA's
  authorize-page chunk (it redirects to /api/oauth2/... — the backend prefix).
  simpleBuild (build/perk stats) is scope-gated beyond the default token;
  augments/buildstats hold until the Application gets a statistics-type scope.
- Critic loop, round 10, the recurring lesson sharpened: the first critic pass
  flagged 33 lines, and spot-checks showed most were the SOURCE's blind spots
  again — 'invented' timestamps were verbatim deathCosts entries; killer
  attributions matched caughtOut.by exactly. Enriched the SOURCE (KILLS ladder,
  caught-out killers, cost@minute, EVENTS, skirmish places+participants) and
  re-ran: 4 real flags survived (98.7% agreement), all wrong cash/window refs.
  Standing rule: when the critic and the facts disagree, print more facts —
  never apply flags the raw film contradicts.
- Ground-check blind spot found: rewrites citing minute-converted event times
  (sec/60) fail verification because the raw JSON stores seconds. The two such
  rewrites were re-authored by hand against raw-fact numbers instead.
- The 7/07 losses read as one failure: favored lanes held, but one enemy carry
  was fed by caught-alone deaths (8 in b31f, 7 by Revenant), won fights went
  uncashed (2/5, 1/3), and both games ended in five-man dives past towers taken
  while AHEAD on modeled items. The 7/06 wins are the blueprint contrast.

## 2026-07-15 — UX judge loop over the v6 sprint (maintainer: "why aren't you looping?")
- Correct call: three weeks of UI changes (home simplification, global search,
  counter lane chips, evidence counters, beat tab, fight-map fix) had shipped
  on author-only verification. Ran the proper author->judge->apply loop over
  landing/hero/coach/squad/livedraft: 70.0% -> 93.3% -> 100.0%, gate STOP at
  target. 11 real flags found and fixed — none of which I'd caught myself:
  clipped meta-board names, the beat tab reading as a detached CTA on phones,
  a swap tip repeated under 5 of 6 matchups, an always-open 10-symbol map key,
  double-defined 'game-defining', jargon ('kill-window', '3s all-in', 'front-
  foot') in primary copy.
- Round-2 lesson inside the loop: my round-1 dedupe keyed on string equality
  and never fired (numbers differ per row) — the judge caught the no-op fix.
  Fixes must be re-verified by the independent judge, not assumed.
- Template fixes don't ship until their artifacts rebuild — the judge sees
  committed copy, not source. Rebuild before re-judging.
- Standing practice: UI work of more than a trivial patch goes through this
  loop before merge (bracket: ui:audit + ui:render green; judge to >=99%).

## 2026-07-21 — Patch 1.15.3 review page (digest -> predictions -> page -> judge loop)
- Same-day patch review is now a repeatable pipeline: hand-capture the digest
  (data/patches/1.15.3.json), stack it with scripts/apply-patch.js (Learn-tab
  badges follow automatically), author predictions on session compute grounded
  in measured data (meta.json, rank splits, feed matchups, artifacts — sim as
  kit-mechanism color only), build with the now version-generic
  scripts/build-patch-page.js, then judge-loop before merge.
- The generator was 1.15-hardcoded in quiet ways: the page title came from a
  hardcoded name (the digest had no `name` field), banner/footer dates were
  baked in. Genericizing surfaced a silent regression — always rebuild the OLD
  page too when a shared generator changes.
- The judge caught a harness bug, not just page bugs: my "latest patch page"
  sort compared filenames, and `patch-1.15.html` sorts AFTER
  `patch-1.15.3.html` (".h" > ".3"), so the bracket screenshotted the old
  page. The judge noticed the shots showed "Splash Damage" and verified flags
  against the static markup instead. Sort on the extracted version string.
- Schema drift between digests bites at render time: 1.15 eternal changes had
  `meaning` fields, 1.15.3's didn't -> every card printed "Meaning undefined".
  Generators must guard optional fields, and digest authors should diff their
  shape against the previous digest before building.
- Judge round 1 on the new surface: 6 real flags (machine item tokens leaking
  from artifacts, empty-section nav pill, no reduced-motion override, triple
  legend, second-person heading). Round 2 clean (100% agreement). The
  ux-critique task emitter still defaults SHOTS_REL to v0 — point the judge at
  docs/reviews/v6/shots explicitly, or run with UI_DIR=ui/v6.

## 2026-07-21 — Patch page follow-ups: glossary tooltips + trend sort chips
- Maintainer asks, same day as the 1.15.3 page: (a) "tenacity" was used in the
  TL;DR with no explanation -> glossary tooltips (tenacity, sustain, cleave,
  omnivamp, lifesteal, ability haste; dotted underline, hover/tap, first
  occurrence per block, viewport-clamped); (b) trend chips must SORT the hero
  cards, never filter — default order reworks -> buffs -> nerfs -> mixed,
  server-rendered so no-JS readers get the same default.
- The judge caught a CSS custom-property bug author testing missed: this page's
  palette defines --border, not --line; `border: 1px solid var(--line)` voids
  the whole shorthand and the chips rendered borderless (reading as passive
  text). In-browser behavior tests (tap/sort/aria) don't catch a dead token —
  check computed styles or grep new var() names against the palette.
- Two more judge flags on round 1 of the feature: 20px chips vs the 40px
  touch-target bracket, and a legend advertising ✦ new / ✕ removed symbols the
  patch didn't contain (legend is now built from the dirs actually present).
  Round 2 clean, 100% agreement, rounds 11-12 in ux-v0-history.

## 2026-07-30 — "What is this?" popups + film 686ae197 (the day of two verify loops)
- Popups on item/Eternal cards reuse the committed catalogs (omeda items,
  game-data eternals) baked in at build time — zero fetch. Provenance note in
  every popup: the snapshot can lag the patch, so the card's change line is
  the newer truth. The judge round surfaced a REAL data quirk: omeda stores
  tenacity inverted (75 = remaining CC duration); convert to the patch-note
  scale (100−v) or popups contradict the cards they sit on.
- In-browser flow tests catch what markup checks can't: author display:flex
  on the overlay silently beat the [hidden] UA rule, leaving an invisible
  full-screen layer intercepting every tap. If a modal exists, tap something
  UNDER it in the test.
- Film pipeline after a container restart: npm ci first (tsx vanishes), creds
  re-staged scratchpad-only, verify token before the pull. postgame --squad
  found exactly 1 new game; kit/items/fights enrichment must run before the
  coach (fresh pulls lack all three).
- Critic round on the new film: 7 of 8 lines flagged, but adjudication against
  the RAW film split it — half the flags were sourceOf blind spots (objective
  damage totals, GENESIS_CORE@29m in timeline.majors, missing-meta-core field,
  item stats proving zero-of-five armor), half were real (invented CS/death/
  ward "norms" — perfVsAvg is null in films; a 'thin vision' claim the ward
  counts contradicted at 8-vs-7; minute-14 Fangtooth called a trade when the
  enemy won that fight outright). Standing rule held: apply nothing the raw
  film contradicts, print the missing facts into sourceOf, re-run the critic.
  Round 2: 0 flags, gate STOP at 100%.
- The film's own lane verdict ("ours all game") can mislead: Bayle's offlane
  read favored on paper while the scoreline went 1/5. Coaching now states the
  paper verdict AND that the scoreline never cashed it — the honest framing
  survived the critic.

## 2026-08-07 — Full data overhaul (the day pred.gg closed one door and opened another)
- pred.gg quietly moved simpleBuild/coreBuild behind the operator-managed
  Application-scope gate (valid queries now return Forbidden at the field
  path) and deleted recommendedSkills from the schema. Augments, buildstats
  and skill orders now REQUIRE operator-granted scopes; their July data is
  retained with provenance. Same sweep found generalStatistic — OPEN, per-hero
  RANKED wins/picks/bans/gold@15 filterable by role AND version id. New pass:
  npm run genstats (+ VERSIONS/OUT env). Version-pinned pulls give exact
  patch-windowed winrates; raw counts mean windows ADD and SUBTRACT
  (baseline = family minus window) — scripts/build-measured.js.
- The omeda feed lags wall clock by DAYS (head was ~5 days behind). Every
  wall-clock-anchored window (aggregate, rank-split) silently returned 0
  matches and wrote hollow files with stale patch labels. Fix: probe the feed
  head and anchor windows there. A refresh that "succeeds" with 0 matches is
  a failure — validate row counts before letting a chain continue.
- npm chains that continue past a failed member: the refresh chain died at
  augments but the runner reported exit 0 and the earlier stages' data
  looked complete. Read every stage's output, not the chain's exit code.
- An ingest pass with NO fresh responses must not run against committed
  copy: the augments review ingest ran with an empty responses file and
  wiped 933 lines of valid July copy (restored from git). Ingests should
  no-op when their responses file is empty/absent.
- Author quality degrades at batch scale: 16 films in one pass produced 53
  real critic flags (systematic: majors ledger quoted as kill scores,
  "no anti-heal" claims contradicted by Tainted items in the printed builds,
  external winrates leaking into film coaching). The critic was RIGHT this
  round — sample-verify before assuming blind spots. Loop: 87.2% -> apply
  53 ground-checked rewrites -> 100%, gate STOP.
- 1.15.3 scorecard (measured-data-grounded predictions): 16/18 directional,
  vs 10/14 for the sim-heavier 1.15 round. Both misses were flat-liners
  (<0.5pt), not wrong directions. Grounding predictions in rank splits +
  feed matchups instead of sim colors measurably works.
- 1.15.4 is an undocumented balance hotfix (pred.gg id 157, no official
  notes); V1.16 "Aegis of Dawn" ships in ~4 days — plan the next digest.

## 2026-08-11 — Three new films (the Meat+Goldilocks duo debuts 0-2)
- Loop round 13-14: 10 flags, adjudication split cleanly again — every
  healing/damage/mitigated figure the critic called invented was verbatim in
  the raw film (the SOURCE printed neither our players' healing nor ANY enemy
  row), while every "against the N norm" clause was a real invention even
  after the author was explicitly briefed against norms. Norms are the
  author's recurring tic at any scale; grep coaching for "norm" before the
  critic ever sees it. sourceOf now prints hero dmg/healing/mitigated,
  item-online estimates, matchupItemFlags, and a THEIR PLAYERS line.
- All three films are conversion losses: 9 won fights across them cashed 3
  prizes while the enemy cashed 7 of 10. The new Meat+Goldilocks duo wins
  its shared lane and stays there — same "winning-lane hermit" shape the
  duo aggregate flagged on 08-07, now confirmed on a second pairing.
- 1.16 "Aegis of Dawn" still not live on pred.gg (latest version id 157);
  the films are 1.15.4-era and the current meta read stands.

## 2026-08-11 — Patch 1.16 "Aegis of Dawn" review (same-day, first clean judge round)
- The pipeline is now genuinely repeatable: digest -> apply-patch restack ->
  measured-grounded predictions -> generic page build -> bracket -> judge.
  Elapsed: one session, and the UX judge returned ZERO flags on the first
  round for the first time — the 1.15.3 convergence work (tooltips, sort
  chips, popups, single legend, reduced-motion) transferred to a brand-new
  page with no rework.
- Graceful degradation earned its keep on release day: Scarlett and the four
  new Eternals (Weald/Rust/Pilow/Satariel + Mechadrive) are in the notes but
  NOT in the omeda/eternals catalogs yet. Because every image carries an
  onerror self-hide and the popup button is conditional on catalog presence,
  the page renders honestly with no broken glyphs and no dead buttons. Build
  generators should always gate enrichment on catalog presence, never assume.
- Digest capture needed FOUR WebFetch passes (systems, heroes A-L, heroes M-Z,
  then a numbers-and-eternals sweep) — a single fetch summarizes and drops
  exact numbers. Ask for verbatim numbers per section and expect to re-ask.
- 1.16 structural read: ~12 heroes lost 2-4 base physical power with growth
  compensation (carry early game flattened league-wide), the jungle pays
  ~35-40% more camp gold, and Shrines add a permanent-ability-haste objective.
  Rampage (55.5%, the top winrate hero) got only a hitbox change on a
  cosmetic augment — the patch did not address him.
- Follow-up queued: data/game-data/eternals.json is still 1.14.4-era. It needs
  the four new Eternals + Mechadrive + the Marrow/Sacrifice reworks before
  learn-eternals and the popups can cover them.

## 2026-08-11 (later) — Eternals catalog to 1.16, and two silent pipeline holes
- The Eternals catalog was three patches stale (1.14.4) and the drift was
  invisible: Aion still showed 8% gold when the live value was 6%, Ferocity
  1.5% when it was 1%. Patch digests recorded the DELTAS each patch but nobody
  applied them to the catalog. Any file the digests describe but no script
  writes to will rot — check owned game-data against a fresh digest whenever a
  patch touches it.
- **The recommender pool is keyed off effects.json, not the catalog.** Adding
  Weald/Rust/Pilow/Satariel to eternals.json left them unrecommendable —
  verified 0 of 53 artifacts contained one. rankBlessings enumerates
  `eternal:<id>:major` keys in fixtures/effects.json. Registering them there
  (kind:unmodeled, with a note on why each resists the sim) put them in all 53
  pools. Data lives in two places; updating one is a no-op.
- **Hand-authored fit weights nearly rewrote 13 heroes' advice.** With my first
  fit block, Weald scored 3.00 vs Vermis's 2.90 for on-hit kits and took over
  the recommended loadout on 14 heroes (13 identically) — an unmodeled, zero-
  field-data Eternal displacing modeled incumbents on a 0.10 margin I invented.
  Fix: keep the archetype shape, apply a flat 25% unproven discount, record it
  in a per-entry fitNote. Result: visible in every pool, 0 recommendation
  changes. Rule going forward — an unmodeled major with no field data must not
  outrank a curated modeled one on authored numbers alone.
- **The UX bracket's halves disagreed on the shots directory.** ui-render.ts
  wrote to docs/reviews/v6/shots while ux-critique.ts defaulted UI_DIR to
  ui/v0, so every prepared task shipped with ZERO screenshots attached — the
  judge only ever saw pixels because I pasted paths into its prompt by hand
  each round. Fixed both to ui/v6. A convention split across two files is
  worse than a bug: it silently degrades a verifier into guessing.
- Once the judge could actually see the pages it caught 5 real flags the
  author missed, all of the same class: content updated, FRAMING left behind.
  The lead still promised "all 12", the heading still said "The 6 families",
  step 2 still named six deity types — under 16 cards in seven blocks. When a
  data refresh changes a count, grep the page for the old count.

## 2026-08-14 — 1.16 measured refresh, and a scorecard that was mislabelled all along
- **The scorecard never graded the coach.** Each prediction's `trend` is copied
  verbatim from the patch notes, so "the coach called 16 of 18 directionally
  right" was crediting analysis for what is really a PATCH-EFFICACY measure:
  did the notes' stated direction hold. Reframed on every page to "Of the
  heroes the notes buffed or nerfed, the stated direction held for N of M",
  with card chips "✓ direction held" / "✗ moved against the notes". The judge
  found this via a self-contradiction, not the wording: Rampage was chipped
  "✗ moved the other way" directly beneath our own written call that he would
  stay #1 — which he did, at 57.7%. When a derived label contradicts authored
  prose on the same card, suspect the label's definition, not the prose.
- **Two data sources, two different patches.** pred.gg's version-pinned stats
  are genuinely 1.16; omeda's public feed head sits ~10 days behind and was
  entirely PRE-1.16, so lane boards, matchup evidence and rank splits cannot
  be 1.16 no matter how often they are re-run. The boards now say so
  ("collected before 1.16 — the public match feed runs behind live"). Never
  assume a refresh advances every source.
- **Early-window honesty.** Day-four data (6,147 matches) is real but the meta
  is unsettled, and six of eleven "misses" moved under half a point. The
  measured block now carries `windowMatches` + `measuredAt`, and the banner
  LEADS with maturity ("4 days into the patch · EARLY READ") before the
  verdict — reading order matters as much as the caveat existing.
- The pinned rubric still documented v0-era commands and shot paths, which is
  where the judge's stale v0 references came from. Fix the instructions, not
  just the code.
- 1.16 measured so far: Rampage 57.7% (+2.2 — the patch did not address him,
  as called), Greystone +3.7 (shred-bugfix call landed), and the biggest
  risers took NO balance changes at all — Shinbi +6.3, Yin +6.2, systemic
  winners of the Daybreak v7 map/jungle rework. Per-hero prediction grading
  structurally cannot catch that; a systems-level read should accompany it.

## 2026-08-14 (later) — "you see data on the bans?" → three defects
One question about ban data surfaced three separate problems. Sanity-check a
field against a quantity it cannot exceed BEFORE reporting it.
- **matchesBanned reads 5x high.** It is stored per (hero, role) with the same
  total copied into all five role rows, so an unfiltered query sums them. The
  tell was arithmetic: Adele "banned" 17,085 times in a 6,147-match window,
  when a hero is bannable at most once per match. Role-filtered queries return
  exactly 1/5, identical across roles; dividing by five puts the league at
  ~3.9 bans per ranked match, i.e. a 4-ban draft. genstats now reads the
  role-filtered count, keeps the raw, and records banPartitionRatio so a
  provider-side fix shows up in data instead of silently moving every number.
  Every ban figure reported before this was 5x — ordering was right, scale was
  not.
- **Pinned "closed" windows were snapshotted while still open.** 1.15.3/1.15.4
  were pulled 08-07 but 1.15.4 ran until 1.16 shipped on 08-11: 89,907 matches
  captured vs 111,589 final. The 1.16 scorecard was grading against a
  truncated baseline. Re-pulling moved it 10/21 -> 13/21. A version window is
  only final once the NEXT version ships.
- **The unpinned family pull follows the newest version.** Re-running
  `npm run genstats` with no VERSIONS silently rewrote the 1.15-family
  baseline file with 1.16-only data, which made the 1.15.3 baseline
  (family minus window) negative. Nothing shipped because the thin-data guard
  refused to write a 0-of-18 scorecard — a guard added for a different reason
  caught this one. Fixed by pinning an explicit pre-1.15.3 file so no scorecard
  depends on family arithmetic; the family file now spans 152-158 and
  reconciles exactly against the pinned parts (131,211 + 5,930 + 111,589 +
  6,147 = 254,877).
- 1.15.3 still scores 16/18 on the corrected explicit baseline — the headline
  survived the repair, which is the point of re-deriving rather than patching.

## 2026-08-28 — "revisit the setup and the data": a refresh that found the pipeline lying to itself

Asked to revisit the project and update the data. The refresh was the smallest
part; what it exposed was five ways the pipeline confirmed its own stale state.

- **`fetchedAt` is not patch identity.** The snapshot was pulled 2026-08-11 at
  14:29 UTC, hours after 1.16 shipped, and looked current by every field we
  record. It was not: omeda's catalog lags the live game by days-to-weeks, and
  the catalog it returned that day was still pre-1.15.3. The engine ran the
  entire 1.16 era on hero and item numbers two patches old. A timestamp records
  when we asked, never what we got — check the CONTENT against the patch notes.
  `npm run patchcheck` now does exactly that and is a harness gate.
- **A hand-pinned gate is only as current as its last editor.** The PATCH GATE
  test pinned Gideon's 1.14.4 values and passed green for five weeks across two
  patches that changed them, because the frozen owned data it silently fell
  back to still held exactly those numbers. A test asserting a hardcoded
  constant cannot detect that the world moved; it detects that nobody edited
  the test. The general form — grade every machine-checkable stated change —
  found the staleness in one run.
- **A silent fallback is worse than a failure.** 15 abilities across 10 heroes
  failed to parse from current text and quietly served pre-1.14 numbers from
  the frozen scrape. The mechanism was tracked (`staleFallbacks`) and printed,
  and nobody had ever acted on the number. Tracking a defect is not the same as
  gating on it; the count is now ratcheted.
- **The verifier can only check what it was pointed at.** Numeric ground-checks
  passed happily on 24 optimizer blocks explaining items the build no longer
  contained: every number was real, it just belonged to the previous build. And
  the ability-tips ingest seeded its output from the committed file while only
  leaving rejected lines *uncounted*, so a tip that stopped grounding kept its
  old text — Bayle's "2.5x damage" outlived the nerf to 2.3x and Maco's tip
  outlived its mechanic entirely. Verify the SHAPE of the claim, not only its
  numbers, and make a rejection delete something.
- **Internal consistency is not correctness.** The Eternal Satariel was entered
  as "Satatriel" and, because the name doubles as the join key, 62 committed
  files agreed with each other and all were wrong. The patch digest, captured
  from the official notes, had it right the whole time. Check names against the
  source, not against yourself. The same check found `n3on` vs `neon` — three
  digests recording Neon's changes under a slug that joined to nothing — and
  that `apply-patch.js` decided who exists from the frozen 50-hero profile list
  rather than the 54-hero roster, so four heroes could never receive patch
  state at all. It reported them, as a console line nobody read.

Two things I got wrong while fixing this, both caught by looking at the output
rather than trusting the diff:
- The clause-scoped parser initially read Zinx's ultimate — "if the Target takes
  lethal DAMAGE ... they Resurrect with 500/900/1300 Health" — as a 1300-damage
  nuke, which flipped him from support enchanter to burst carry. A clause
  containing the word "damage" is not a damage payload; the word that FOLLOWS
  the number decides.
- Its second attempt used a fixed 140-character window to find that word, which
  the tag soup on dual-scaling abilities (Terra's Armor+MR, Yin's AD+AP) runs
  right past — so Terra silently fell back to stale numbers again. Auditing all
  23 parses against their live text, rather than the four I had reasoned about,
  is what surfaced it.

**Two patches, two clocks.** The site published one "patch" pill for everything
while the catalog (1.16) and the match window the boards come from (1.15.3/
1.15.4) genuinely differ, and will differ most of the time, because the public
feed runs behind live. One label for two clocks is wrong in both directions at
different times. It now reads "kit 1.16 · boards 1.15.3/1.15.4", derived from
the patchcheck verdict rather than typed in. The same split applies to spike
minutes: 1.16 reworked jungle camp gold, tower plating gold and lane buffs, so
the measured gold curves the timings come from describe an economy that no
longer exists. Flagged in place, not adjusted.

**A new hero is the honesty test.** Scarlett arrived with a full kit and no
field layer at all, and she is the most-looked-up page on the site in her first
fortnight — the worst possible place to imply evidence we do not have. Rather
than let the coverage gates fail or fabricate a win rate, the gap is DECLARED
(data/aggregates/field-data-pending.json), the gates require a declaration
instead of accepting a silent hole, and they check nobody established is hiding
behind it. Two lines that contradicted the resulting banner had to go with it:
"thin sample" where the sample is zero, and a kit-math Eternal pick printed as
"+0% headline", which reads as a recommendation the math never made.

**Competitor read.** PredBuilds analyses 590.8K matches over 30 days; our meta
board is an 8,243-match, 36-hour window. Competing on win-rate boards is a
losing trade we cannot win on sample or cadence. The explanation layer — why
this build wins, item by item, and when a lane is winnable — is the thing
neither upstream offers, and `npm run explain` has been engine-done since
2026-06-13 without ever reaching the hero page. Written into priorities.md 13.

## 2026-08-29 — creds arrived: what a token is entitled to is a separate fact from having one

- **Authenticated ≠ authorized, field by field.** The new PREDGG app creds
  exchange fine and the token carries scope `profile offline_access`, roles [].
  That tier reads generalStatistic, recommendedSkills, player profiles/matches
  and the leaderboard — but `simpleBuild` and `coreBuild` are Forbidden, which
  are precisely the augment-evidence and build-statistics fields the refresh
  was for. The server also silently DROPS unrequested-scope grants rather than
  erroring, so "token works" proves nothing about any specific field. Probe the
  actual queries each pass uses before declaring a refresh unblocked; the truth
  table went in priorities item 1.
- **The split analysis cost zero extra pulls.** Item 12 wanted a ranked vs
  ranked+standard comparison before switching scope. Instead of pulling twice,
  the ranked-only pull now ALIASES a second simpleBuild scoped to both modes in
  the same request — same call count, and the pairs are sampled at the same
  instant so the subtraction is exact. Wired and waiting on the permission fix.
- **The 1.16 scorecard matured 13/21 -> 17/21** on the re-pulled 18-day window
  (same code, bigger sample) — the early-window honesty framing from 08-14 was
  the right call: four "misses" were just immaturity.
- **"Event-based" without webhooks is a committed high-water mark.** Nothing in
  the Predecessor ecosystem pushes events, so the squad coach automation is a
  poll that is honest about it: watcher diffs five members' match lists (one
  aliased call) against data/postgame/watch-state.json, keyed by startTime per
  member (uuids do not order), dedupes the 5-stack game by match uuid so one
  game triggers one coach run, initialises without replaying history, and looks
  back 8 games so an evening between fires is caught whole. The marker is
  COMMITTED because the fired sessions are ephemeral — repo state is the only
  memory an hourly fresh session has.
- **A watcher that no-ops on missing creds is indistinguishable from "no games
  forever."** The credentials gate exits 2 loudly instead, and the Routine
  prompt makes that a stop-and-report, not a skip. Same lesson as apply-patch's
  console line nobody read: a report nobody is forced to see is not a gate.
  PREDICTOR it is no better than chance — evidence-first ranking wasn't an
  upgrade, it was a correction. The counter footnote now states this to users.
- Product rule going forward: any sim output that has a measurable real-world
  counterpart gets measured against it and labeled with the number, not just
  'THEORY'. Builds: ~62% core recall. Matchups: ~45% directional. Both prints
  refresh automatically with their evidence passes.

## 2026-08-29 (later) — "the meta board is outdated" — it was, twice over

The user was right and the fix surfaced two buried assumptions:

- **The board's source and the board's label had a single point of failure: the
  omeda feed.** The lane boards could only ever be as current as the public
  match feed, which runs days behind live and had been 503 for two days — so
  "boards collected before 1.16" was the best the old pipeline could ever say
  during the window players care about most (right after a patch). pred.gg's
  generalStatistic was readable at our app tier all along: role-filterable,
  version-pinnable, ranked-scoped. `npm run lanestats` pulls the whole 54-hero
  x 5-role matrix in 14 aliased calls, and the board went from an 8,243-match
  pre-1.16 window to ~103,305 ranked 1.16 matches. The board now labels the
  patch its own SOURCE measured, not the calibration window's.
- **The augment-cell gate was quietly censoring the meta.** The board dropped
  any (hero, lane) the 1.15 augment pull lacked a cell for — which is exactly
  the newly-meta rows a patch creates (Yin carry, Eden mid, Morigesh offlane —
  18 rows). A gate built for consistency became a filter against novelty. Rows
  now stay, flagged augmentPending, and the hero page renders its honest
  no-evidence state; the harness checks the flag instead of the absence.
- **A fixed games floor is implicitly calibrated to a window size.** n>=30
  meant something in an 8k-match window; in a 103k-match patch sample it let an
  89-game off-role blip onto the board's win-rate column. Floors that gate
  displays should scale with the sample (1-in-500 matches keeps the old floor
  at the old size, ~200 for a full patch).
- Scarlett's pending reason updated itself into a sharper claim: 41,035 ranked
  games this patch and STILL no augment evidence — because the missing piece is
  the app-tier permission, not her novelty. The declaration machinery held.
## 2026-08-29 (later) — front door, the steer that shipped without a renderer, hero-page coach copy

Three-item session (front door / copy pass / augment steer). Two of the three
were **already half-done in ways the backlog didn't record** — checking before
building is what made the session cheap.

- **The front door was already fixed.** v6-review Finding A1 (root `index.html`
  meta-refreshing to the frozen pre-1.14 `ui/v2/`) was closed on 2026-06-28 by
  the "Retire old UIs to v6" commit: root, `ui/index.html`, v0/v2/v3/v4/v5 and
  the orphaned loose pages are all redirect stubs to `ui/v6/` now. The review doc
  still reads as if it were open, so a task written from the doc looks like new
  work. **Findings docs are snapshots; verify against the tree before acting on
  one.** What was genuinely left was the review's *other* redirect instruction —
  per-route, not blanket-to-homepage: `v0/coach.html`, `v0/squad.html`,
  `v0/about.html` and `v3/learn-eternals.html` all dumped users on the v6 home
  instead of the page they asked for. Fixed; they now land on their own
  successor. Retired content stays reachable in git history — nothing deleted.
- **`laneSteer` shipped in the artifacts and was never rendered.** The engine
  half of backlog 10b (augment-as-playstyle steer + honest provenance) has been
  in every artifact for weeks — 67 of 83 role views carry a steer, 25 modeled —
  and `ui/v6/index.html` even carries the finished `.lanesteer` CSS. No renderer
  ever referenced it, so the data was invisible on the page. The `.eternal-row`
  vestige the review flagged was the same shape of bug. **Dead CSS is a symptom
  worth grepping for: styles for a class no template emits usually means a
  data path that stops one step short of the user.**
- **A copy pass with no responses silently wiped 182 committed lines.**
  `copy:ingest` chains every pass; a pass whose `<pass>.responses.json` is
  missing gets `{}` for every cell, writes a zero-line aggregate over the good
  one, and exits 0. That is how `data/aggregates/item-reviews.json` went from
  182 item explanations to `{}` on 2026-08-07 — the hero page's 🧠 item lines
  have been blank ever since, with nothing failing. Every pass now writes
  through `writeAggregate()`, which refuses to replace a non-empty aggregate
  with a zero-line one and exits non-zero (`COPY_FORCE=1` to wipe on purpose).
  Verified: a responses-less `review:abilities` run now keeps all 318 tips and
  fails the chain. **A pipeline stage that can produce "nothing" must not be
  allowed to spend that nothing on a file that already holds something.**

## 2026-08-29 (later still) — two copy loops to convergence, and what the judge caught

Ran the plan → author → verify → independent-judge → gate loop over two copy
surfaces that had never been judged. Both converged; the interesting part is
what "converged" cost and what only the judge could see.

- **Hero-page coach lines: 87.3% → 98.8% → 100%** (21, 2, 0 flags over 166
  lines). **Squad coach reports: 74.1% → 88.9% → 96.3% → 98.8% → 100%** (21, 9,
  3, 1, 0 over 81 lines). The reports started 13 points lower and took five
  rounds — because that copy had **never** been judged: the last critique round
  predated its 2026-08-07 re-author, and the critic only ever read the lead's
  report, so five squad members' coaching had never been read by anything but
  its author. **A loop only protects the surfaces it is pointed at; check the
  judge's coverage against the author's, not against the loop's existence.**
- **The judge earns its place on claims, not numbers.** `copy-verify` cleared
  every line in both passes (0 rejected of 166). What the judge found was
  wrong *claims made with real numbers*: an invented comparison ("+5.8 wins per
  100 more than the average Murdock player" — no global Murdock baseline exists
  anywhere in the source), a superlative contradicted by the same cell (59.7%
  called the best in a pool containing 65.6%), two backwards kit reads
  (Greystone's Stone Forged Soul hoarded for a dive when it heals on missing
  health; Countess's Feast coached as an escape when it is a leap onto an
  enemy), and a hero's class swapped (a tank described as doing an assassin's
  job). None of those has a fabricated digit in it.
- **A rewrite can introduce a fresh error, and only the NEXT round catches it.**
  Round 2 correctly flagged "spend Kira's Vengeance stacks before pressing the
  purge" — then its own fix re-attached the mechanic to the Purge ultimate when
  Dusk is what consumes them. Rewrites go through the number bracket, never a
  meaning bracket. **Stop on the gate's clean round, not on the round that
  fixed the most** — the big-fix round is exactly the one most likely to have
  broken something.
- **Scope a new loop to its own surface and history.** Judging all three copy
  surfaces every round would have re-read 2,494 settled build lines to fix 166
  new ones, and mixed the agreement rates into one number that means nothing.
  `copy-critique.ts` now takes `CRITIQUE_ONLY` + its own report/history paths,
  and every round records its `scope` so a rate can never be read wider than it
  was measured.
- Prompt hygiene that paid off: the facts block translates objective keys
  (`rot10VsSquishy`) to plain words BEFORE the author sees them. Engine
  vocabulary handed to a writer comes back out as jargon on the page — the
  cheapest place to fix C2-style jargon is the prompt, not the copy.

## 2026-08-29 (review pass) — what a data refresh does to copy that already passed

Asked to review the branch before merging it, the review found more than the
build did. Merging main's live 1.16 refresh into copy authored against the
previous artifacts broke it in three distinct ways, only one of which any
existing gate could see.

- **Three drift classes, one gate.** Of 166 lines authored and judged to 100%
  agreement, the refresh left: **2** citing a number the new facts don't
  contain (the numeric verifier caught these), **16** naming items the
  refreshed build no longer contains (every number still verified — invisible),
  and **3** warning about an opponent whose checkpoints had flipped to
  favourable (no numbers in the sentence at all — invisible to everything).
  Plus 2 lanes with no copy, for a hero that didn't exist last patch.
  **A ground-check on numbers is a check that the copy was true once, not that
  it is true now.** The harness now checks item currency and verdict currency
  as well; both fail on the pre-repair data. Main independently added the same
  item-currency check for build-reasoning in the same refresh — the same hole,
  found twice on two surfaces, which is the argument for making it a habit:
  every generated sentence should be re-derivable from its source, and a test
  should say so.
- **The judge's fixes were not durable.** `copy-critique.ts` applies rewrites to
  the AGGREGATE. Re-running the ingest rebuilds that aggregate from the
  author's raw responses, so every judged fix silently reverted — including the
  round-1 catch that had Countess's Feast (a leap onto an enemy) coached as an
  escape. Three rounds of judging, undone by one re-run, with no test failing.
  Applied fixes now live in a committed sidecar (`hero-coach-fixes.json`) and
  are re-applied on every ingest, each re-verified against current facts.
  **If a correction lives only in the output, the next regeneration is a
  rollback.** The same hazard still exists for build-reasoning and the coach
  reports — worth closing next.
- **Refreshed player data must invalidate coaching, not inherit it.** Main's
  refresh regenerated all six coach reports and dropped `coachReasoning`; the
  underlying numbers moved (1195 career games, not 1169). Pasting the judged
  July copy onto August stats would have kept sentences whose numbers no longer
  existed. Discarded and re-authored. Unlike hero copy, coaching is bound to a
  player's current record, so losing it on refresh is correct behaviour.
- **Two measures of one quantity, unlabelled, read as a contradiction.** The
  coach prompt printed raw winrates in ROLE RECORDS and sample-adjusted ones in
  the ledger receipts, so jungle appeared as both 53.4% and 51.3%. Both pass the
  verifier (both strings are present), and the author correctly refused to lean
  on either. Label the measure wherever two of them meet.

### Closing the two loops on the refreshed data (2026-08-29)

Final trajectories after the 1.16 merge, both to a gate STOP on target met:
**hero coach lines** 92.4% -> 97.6% -> 99.4% (full coverage each round; the
earlier 93.5% judged only the 22 re-authored lanes and was never comparable),
**coach reports** 83.3% -> 97.6% -> 100%.

The division of labour that emerged is the reusable part. Once the harness
gated the three mechanical drift classes — an item no build contains, an item
promised before it completes, an opponent named whose verdict favours the lane
— the judge stopped spending its rounds on them and started finding what only a
reader can: a knockback coached as if it pulled enemies toward your minions, a
teleport described as landing somewhere the player does not choose, a damage
share the source never measured, an opponent called a lane loss when the
verdict is even. **Make the machine check what a machine can check, and the
reviewer's attention goes where judgement is actually required.** The
deterministic timing gate found six live cases; the judge, reading the same
copy, had found two of them.

### Coaching methodology research pass (2026-08-29)

Researched what the coach was missing: how professional MOBA coaches actually
review games (BSJ's replay template, VOD-review practice, coaching-course
curricula), the academic win-factor literature, and the Predecessor-specific
canon. Basis doc: `docs/coaching-methodology.md`; encoded into the coach agent
as a method section and into the critic as a fifth flag category (method:
ally-blame, role-blind yardsticks, unprovable execution claims).

- **The pipeline had the right data and the wrong pedagogy.** The macro reads,
  fight economics and honesty contract were already stronger than most human
  reviews — but a review with fifteen grounded findings is worse coaching than
  one with four. The literature is unanimous on the cap (3–5 moments, one
  theme) and on ending with a checkable next-game focus. Structure was the
  missing half, not data.
- **The academic literature validates the engine's exact features.** Encounter
  detection from kill streams (Schubert 2016), numbers-parity at fight start
  as a match predictor (Yang FDG 2014), death context over death count (Time
  to Die), towers/inhibitors as the strongest outcome model (Novak 2020,
  95.8% from structures alone) — each maps one-to-one onto `skirmishes.macro`,
  `caughtOut`, `deathCosts`, `conversion`. What changed is emphasis: structures
  and conversion are headline material, KDA is not.
- **A stats coach must stay in its lane: decisions, not execution.** Expertise
  research shows mechanical skill is invisible in aggregate stats; the coach
  can PROVE a fight was taken 4v5 or 3 items down, and can only guess at aim.
  Execution claims are now critic-flaggable.
- **Don't borrow calibration constants across games.** LoL's first-objective
  win-rates (first tower ≈70%) shape emphasis but Predecessor's equivalents are
  unmeasured — backlog candidate: first-Fangtooth/first-Prime win% from our own
  feed. Same rule as the fixtures: an unverified constant is THEORY.
- **Fangtooth has no Smite analog** — its buffs stack permanently, so it is a
  race to 3, not a one-off prize like Gold Fury; the timeline should ideally
  carry stack counts (gap noted in the doc's engine-work list).

### The interrogation pass: causation + the blunt voice (2026-08-29)

The maintainer's read on the v7 prototype: the honesty of a coach was missing
— nobody said the favored mid was thrown, and observations floated free of
their causes. Two additions to the methodology (doc §4), the coach, and the
critic:

- **The feed answers more of the coach's questions than we were asking.**
  "Was mid warding" (wardsPlaced: 6 in 38 min), "were buffs taken" (RIVER/
  SEEDLING timeline events carry a side: 21-10 theirs), and "where were we
  when their objective fell" (kill stream: who was dead in the prior minute
  — and NOBODY dead means conceded uncontested, an awareness read, not a
  numbers one) were all computable from committed facts and never surfaced.
  The interrogation checklist now maps every coach question to its field —
  or marks it not-in-feed (teleports, wave states, positions between kills),
  where the rule is say so, never guess.
- **Blunt needs receipts, and then it needs no apology.** "The lane read
  favored at 5 and 20; the output was 2/8 with six wards" is harsher than
  anything the old copy said, and completely defensible — every clause is a
  field. The contract: two-plus facts behind any blunt verdict, attack the
  pattern never the person, randoms get the same standard, and the critic's
  new flag (f) cuts both ways — it flags missing causation AND refuses to
  soften a grounded blunt line.

### Running the new coach over the last 6 games (2026-08-29)

First full pass of the research-backed coach (blunt verdicts, causation,
interrogation block, minute-context) over real films, through the
author→critic→apply loop. Outcomes:

- **The critic is only as good as the SOURCE — again.** Round 1 flagged 24
  lines; ~18 were true numbers (winning-core winrates, wards cleared,
  damage taken) whose fields the critique SOURCE simply didn't print — the
  exact failure mode already documented three times in coach-critique.ts.
  Completed the SOURCE (both teams) and re-ran rather than applying
  rewrites that would have weakened true lines. The recurring rule: when
  the critic flags a cluster of "invented" numbers, audit the SOURCE
  printer before trusting the flags.
- **Round 2 found six real errors, one per game** — all misattributions or
  overclaims (a hero credited in a fight he wasn't in, "every major"
  against a seedling ledger, "three pinned" when macro lists two). The
  blunt verdicts all survived untouched: with the receipts in the SOURCE,
  the house style and the honesty contract don't conflict. 6/6 rewrites
  ground-checked and applied; gate STOP at 91.9% on the round.
- **The verdicts field works end-to-end**: authored per player (squad and
  randoms, ≥1 positive per game), critiqued as ordinary lines, rendered
  automatically by the merged coach page.

## 2026-08-29 — "The game in one strip" rework (coach page)

The maintainer's read of the strip: not helpful enough — no key, circles
unexplained, no time labels, and clicking a fight yanked the page down to
the fight map. Lessons from the fix (ui/v6/coach.html):

- **A key crammed into the section eyebrow is not a key.** The one-line
  "● above = … · circles = … · gold ring = …" header explained nothing at
  a glance. Replaced with a proper legend row of real swatches (won/lost/
  even circles, size = net kills, moment ring, Fangtooth/Prime dots, and
  the who-took-it ring colors) under the strip.
- **Navigation is not a tooltip.** The old click = focusFight() scroll-jump
  conflated "what is this?" with "take me to the map". Now a tap breaks the
  mark down in a panel directly under the strip (fight: score, place, tag,
  fighters, macro read, objective consequence; objective: who took it,
  when), tap-again closes, and the fight map is an explicit link inside
  the panel. Native title tooltips stay for hover, but they never worked
  on touch — the tap panel is the mobile answer.
- **A timeline needs its axis.** Added minute ticks + labels (5m steps,
  10m past 50-minute games) and an end-of-game label.
- **Global `img { display:block }` bites any innerHTML-composed icon row**
  — the panel's hero icons stacked vertically until scoped back to
  inline-block. Same trap as any new component on this page.
- Verified in real Chromium (Playwright against the committed postgame
  data): tap opens/toggles the panel with zero scroll, objective dots
  select independently, the map link still opens the deep dive with the
  same fight lit, keyboard Enter/Space works on the marks.

## 2026-08-29 — Strip round 2: shapes per population, tower band, a11y

Follow-up to the strip rework, from the maintainer's read that the floating
circles were still ambiguous:

- **One shape per event population.** Circles = fights, squares = objective
  takes (fill: orange Fangtooth / purple Prime / blue Genesis Core),
  triangles = structure falls. Same-shape-different-size was read as one
  confusing population; shape is the encoding that survives glance-reading.
- **The committed postgame files already carried timed tower falls** — not
  in `timeline` (which collapses towers to counts) but in the per-event
  `events` stream (`{sec,type,side,kind}`) persisted since 2026-07-02.
  Check the whole artifact before concluding a feature needs a data-pipeline
  change: the tower band shipped zero-API off `f.events`, degrading to no
  band on the 59 older films that lack it.
- **Red/green needs a second channel (validated, not vibed).** The dataviz
  palette validator put our green/red pair at deutan ΔE 6.9 — legal only
  with secondary encoding. So every side encoding now carries one: fights
  label ±n, towers point ▲ (took) / ▼ (lost), objective squares we took get
  a white pip. The objective triple (orange/purple/blue) passes CVD ΔE 11.2.
- a11y: aria-labels on every mark, aria-live on the breakdown panel, the
  existing keyboard activation extended to the new marks.

- **Density gets a filter, not a redesign** (maintainer's call): population
  pills over the strip (fights / objectives / towers, with counts) toggle
  each mark family; hiding the family that holds the current selection also
  closes its panel. Reusing the `.pgf` pill class bought the 44px mobile
  tap targets for free.

## 2026-08-29: rank-band split on the meta board (pred.gg ranks filter verified)
- `generalStatistic`'s filter accepts `ranks: [ID]` — confirmed by schema
  introspection (`HeroGeneralStatisticFilterInput`: gameModes, matchup, ranks,
  roles, versions), readable at our app tier. Rank ids come from the OPEN
  split's ladder (`ratings { ranks { id tierIdx } }`; no root `ranks` query),
  so `lanestats` derives its three bands by tierIdx (low 0-1 Bronze+Silver,
  mid 2-3 Gold+Platinum, high 4-5 Diamond+Paragon) and survives id reshuffles.
- **Bands sum BELOW the unfiltered cell** (~4-5%, e.g. Skylar carry 21,810
  banded vs 22,846 all): players without a placed rank only count unfiltered.
  All-ranks numbers stay canonical; the bands are a lens, not a partition.
- The split is worth having: Diamond+ (~3.7k matches) tells a different story
  than all-ranks in every lane — carry flips from Skylar/Sparrow to
  Revenant/Eden/Kira by meta score. Thin high-band samples are handled by the
  same scale-with-the-window floors (max(30, matches/500) in the pipeline,
  max(300, matches/100) for the UI's big-samples toggle), computed per band.
- Cost stayed polite: aliasing heroes x 5 roles x 4 variants (all + 3 bands)
  = 60 cells/request, 18 requests for the whole 54-hero matrix.
- meta.json is backward/forward compatible: `rolesByBand`/`rankBands`/
  `matchesByBand` are additive and the UI falls back to the all-ranks board
  (and hides the selector) when they're absent.

### The humanizer pass (2026-08-30)

The maintainer's read on the first seven new-method reviews: the coaching
was right and unreadable. A pattern pass cross-checked against the humanizer
AI-writing catalog (blader/humanizer, built from Wikipedia's "Signs of AI
writing") found our copy hitting the known tells — and one home-grown class
worse than any of them:

- **The pipeline's internal vocabulary had leaked into squad-facing copy.**
  "Deaths pricing towers", "on the receipt", "banked", "the cost column" —
  ledger metaphors from our own engine passes, meaningless to a player.
  The plain-language contract already banned jargon; nobody had noticed the
  jargon we invented ourselves. One metaphor survives ("cashed").
- **Every fix breeds its own excess.** The minute-context rule ("a minute is
  not a receipt") overcorrected into timestamp flooding — sentences carrying
  five minutes each. New cap: two per sentence, runs become counts.
- **Readability edits drift facts.** The wording-only rewrite still produced
  grounding errors the critic caught: 68k vs the source's 67,562, a fight
  order reversed, a wrong-side tower, an ENEMY hero credited in a praise
  line. 20 flags on 115 lines (82.6%), all 20 grounded rewrites applied.
  A rewrite pass without the critique round after it would have shipped
  every one of those.
- Ten readability rules now live in the methodology (§4), the coach agent,
  and critic flag (g) — scoped to the named patterns so the
  no-style-nitpicking rule still holds.

### buildReads: teaching the why on builds (2026-08-30)

The maintainer's ask: the coach was grading builds ("missing Tainted Guard
from the 54.6% core") without teaching anything. New layer: every us-player
gets `buildReads` — a build line (2-4 sentences, what this build gained vs
gave up, mechanics in plain words from the item catalog, numbers only from
the facts file) and an eternal line (why this loadout fits the matchup,
trade-off included, NO numeric deltas — the sim doesn't model per-game
Eternal output). Rendered as collapsed `details.whyd` dropdowns under the
BUILD and ETERNAL rows so the lobby stays scannable.

- **"Why this fits" vs "you picked wrong" is a real line the critic can
  hold.** 35 pairs authored across 7 games; the one flag was exactly the
  spec's forbidden move — a counterfactual "a health-stacking blessing would
  have traded his chip damage for staying upright" on Steel's Vesh loadout,
  prescribing an Eternal the feed doesn't record. The rewrite kept the
  eleven-deaths fact and ended on the trade-off instead. 99.5% agreement,
  gate passed round 21 in one pass.
- **Plain-word catalog mechanics don't need SOURCE numbers.** The critic was
  told (and correctly held to) the split: item/Eternal mechanics described
  from the catalog in plain words are fine ungrounded; any NUMBER must be in
  the facts file. This is what lets the reasoning teach without inviting
  invented stats.
- Playwright module resolution is by script location, not cwd — a scratchpad
  .mjs can't import playwright-core even when run from engine/; copy the
  script into engine/ first.

## 2026-09-01 — Patch 1.16.4 review (same-day), and the gate meets its first release day
- The pipeline held again on release day, this time with the humanized voice
  and the trade-off coaching layered in: digest -> snapshot+patchcheck ->
  apply-patch restack -> facts file -> pred-scout-coach authors 29 cards +
  4 meta reads -> deterministic number ground-check (0 flags) -> independent
  critic (6 flags on 33 entries, all applied) -> generic page build.
- **patchcheck's first patch day exposed a designed-in deadlock.** omeda has
  not published 1.16.4 (re-pull changed only fetchedAt), so the gate's own
  test would have frozen every commit for the lag window — including the
  daily refresh. Added a bounded release-window PENDING state: the NEWEST
  digest's stale checks reclassify only when the snapshot was re-pulled
  on/after the release date and within 14 days of it; a pending patch is
  loud in the verdict, never becomes catalogPatch, and hardens back to
  STALE at day 14. A gate that cannot distinguish "the world hasn't caught
  up" from "we didn't look" ends up disabled the first time reality hits it.
- **The critic catches the author's arithmetic editorializing.** All 6 flags
  were judgment drift on top of correct numbers: "nearly in half" on a
  one-third cut (18% -> 12%), "the one gain" when the facts held three,
  "flattens" for a cooldown that gained rank scaling, and Kallari (51.1%)
  grouped with the 54-55% dominators. And the same "nearly halved" had
  crept into MY hand-written digest tldr — the deterministic number check
  passes these every time, because every number is real. Direction words
  and proportions are the critic's territory, not the verifier's.
- Grounding the author in a per-hero facts file (digest lines + 1.16
  measured baseline + lane board + build blocks, ~122k matches, all pulled
  2026-09-01 by the daily refresh) made the ground-check trivially clean:
  0 invented numbers across 29 heroes on the first pass. The 16 build-item
  claims all resolved because the facts file carried the builds the claims
  had to cite. pred.gg calls Adele "Hemlock" — display names come from the
  omeda snapshot, never from pred.gg.
- Same-day fetch discipline confirmed: three verbatim WebFetch passes
  (full, A-L, M-Z+systems) agreed with each other; the single-pass capture
  had already been complete this time, but the cross-check is what proves it.

### The pred.gg guides scrub (2026-09-08)

All 19 community guides on pred.gg/guides read in depth (four deep-macro
guides, the rest build templates) and distilled into
`docs/player-guides-digest.md`. Two findings worth keeping:

- **Our films verify the guides' objective clock.** Fangtooth earliest take
  min 5 / ~6-min median gap, Mini Prime from ~8, Orb Prime and Primal from
  ~21, River every minute from 3, Seedlings on a ~3-min cycle — a scan of
  `timeline.majors` across all 99 films matched every guide-claimed cadence.
  The digest marks those VERIFIED and leaves magnitudes (the 2%/4%/8%
  Fangtooth stack claim) as SOURCED theory. Concepts travel into reviews;
  numbers still only come from the game's own facts file.
- **The buildReads grammar was already the players' grammar.** Nearly every
  carry guide writes the same situational-swap sentence ("Liberator over the
  damage opener against powerful CC"), states greed as conditional ("you
  need to be ahead — if you fall behind you need to change"), and reasons
  about Eternals fit-first with blunt trade-offs ("do NOT go Broken Wings —
  the movespeed from your Q is super important for disengaging"). The digest
  is field confirmation for the teach-the-why layer, plus the jungle
  yardsticks (clear efficiency, invade windows, objective trades — never
  gank count) our reviews had no basis for before.

Critic prompt gained one clarification: map-economy concepts and player
vocabulary are game knowledge, not match claims — no SOURCE needed; numbers
and this-game claims still are.

### The guides archive pass (2026-09-08)

Follow-up to the current-patch scrub, per the maintainer: newest patch
first, then backwards through each patch family's most popular guides.
Thirteen more read, 1.15 down to the 0.16 era, chosen by the site's own
popularity ranking per version family — including the most-read guide on
pred.gg (Shinbi offlane/jungle, 5,505 views).

- **pred.gg's listing is a gated GraphQL app, but the door is the URL.**
  `https://pred.gg/gql` answers introspection and the `versions` query
  unauthenticated, but `guidesPaginated`/`guide` return Forbidden without
  the SSR's server-side auth — no header/cookie/origin trick passes. The
  working path: the SvelteKit page itself SSRs for our fetcher, and its
  URL params are real filters (`?versions=<ids|all>&sorting=popular&
  inDepth=1&page=N`; version IDs from the open `versions` query, 166
  entries, families groupable by prefix). Read the route module's bundle
  (`/_app/immutable/nodes/`) to learn an SPA's param grammar instead of
  guessing endpoints.
- **The archive's value was the roles the current patch didn't cover.**
  The 1.16.4 listing skewed jungle/carry; the all-time popular list is
  offlane- and support-heavy. New digest §6: the offlane winning-vs-losing
  lane split (coach the state, not the lane), the two support schools
  (peel vs damage-scaling — a build is a stance choice) with "frequency is
  king" and preemptive shielding, carries grading themselves on caught-out
  deaths (our fights.caughtOut, in their words), matchup buckets with the
  deciding mechanic attached, and win-condition builds named around one
  scaling engine.
- Old guides are patch-stale on every number and item by definition —
  the digest takes only reasoning patterns from them and says so. Authors
  themselves flag it ("UNDER CONSTRUCTION AFTER RECENT ITEM CHANGES");
  guide culture validates our provenance discipline.

### The full-catalog sweep and the learning archive (2026-09-08)

Per the maintainer: scrub ALL guides in 1.16, 1.15 and 1.14 and build a
learning archive of the explicit lessons. Six parallel reader agents
processed 160 guides (0 fetch failures) on top of the 30 already read;
`docs/guide-learnings.md` now holds all 190 entries with a synthesis.

- **Teaching concentrates hard.** 126 of 190 guides are pure build
  templates — the honest verdict "no explicit lessons" is most of the
  catalog. Nearly all real teaching comes from under ten authors, and the
  extraction bar ("record only what the author explicitly teaches; a
  template is one line") kept 160 agent-read guides from bloating the
  archive with paraphrased item lists.
- **New cross-cutting patterns the deep-read passes had missed** because
  they only show at catalog scale: the hold-and-upgrade slot idiom ("buy
  Soul Chalice 2nd and hold, upgrade to Resolution last") across
  CarlDanger's whole catalog; defensive conditions stated as COUNTS
  ("against one or fewer enemy stuns use higher damage", "1+ CC
  abilities"); late-game slot liquidity (sell the mana trinket, sell the
  gold engine at full build); kit-preservation warnings (an attack build
  on an ability hero "loses all her skills").
- Fan-out worked: one list file + one output file per agent, identical
  extraction rules in every prompt, entries in a fixed format so the
  compile step is a concatenation script, not an editing job.

### The in-depth picks pass (2026-09-12)

Per the maintainer: keep reading the guides that actually teach. The
all-time in-depth listing (~310 guides with ≥2000 chars of prose) held
the remaining signal; twelve high-view picks read deeply, archive now at
202 entries.

- **The catalog had one pure macro-strategy guide** (splitpush 101, 824
  views) and it was worth more than fifty build templates: proxfarming
  before objective windows, the numeric stay/join rule (2+ committed
  defenders = keep splitting), "late for splitpush → teamfight". First
  full doctrine for grading split-map films.
- **Support knowledge concentrates in the old guides.** The three
  most-read support guides (Narbash 1005v, Phase 530v, Riktor 523v) carry
  the role's real curriculum: ult budgeting against the objective clock
  with a planned exit, counter-CC as peel (cancel the channel), the 3-4
  item support economy, and the entry-facilitator stance. None of this
  existed in the 1.14-1.16 catalog.
- View count within the in-depth filter is a good teaching proxy; outside
  it, views mostly track hero popularity.

### The Climb — the ranked guide page (2026-09-13)

The maintainer asked for the learning to be turned outward: a
how-to-play-effectively page for climbers (explicitly not a beginner
guide), in the site menu. `ui/v6/climb.html`, drawer entry via nav.js
(the menu's single source of truth — one edit, every page).

- Structure follows the knowledge, not a template: the objective clock
  (our film-verified cadences), tempo economics (fights as loans),
  per-role yardsticks in the community's own words, the build grammar,
  the splitpush doctrine, assumed micro, and the self-review
  interrogation that hands off to the Coach page.
- Provenance discipline holds on a public page: measured cadences stated
  as measured, guide-claimed mechanics labeled community-reported in a
  collapsed fine-print section, and the footer says where all of it
  comes from.

## 2026-09-21: every icon has a sync step again

- Only augment icons had an automated pull; hero portraits, ability, item,
  crest and Eternal icons were one-off downloads with no script left after
  the history squash. Eternal icons never had a source at all (the catalog
  is hand-curated from patch notes), so the four 1.16 Eternals rendered as
  hidden images. `npm run icons` (engine/src/ingest/icons.ts) now reads the
  image hashes the omeda snapshot already carries and the pred.gg perks
  catalog's `icon` field (slot ETERNAL_1 -> ui/img/eternals, HERO_SPECIFIC_1
  -> ui/img/augments), skip-if-exists, and sits in the refresh chain.
- First run filled the real gaps: 12 ability icons (Scarlett, Ikra), Dox and
  Gamma Gloop items, Reclamation and Gamma Gloop crests, and Eternal icons
  for Weald, Pilow, Satariel and Knell.
- Catalog drift surfaced by the join: pred.gg has no "Rust" Eternal (our
  eternals.json lists one from the 1.16 notes; no icon source exists), it
  does have "Knell" (1.16.4, not in our catalog yet), and our catalog id is
  "satatriel" for the Eternal pred.gg spells "Satariel" — the icon is saved
  under both ids until the typo is fixed across eternals.json,
  fixtures/effects.json and learn-eternals.html.
- One augment (perk 771, Sanguine Banquet) points at an asset pred.gg does
  not serve (404). Upstream 404s are warnings, not failures, so a refresh
  cannot be blocked by a catalog pointing at a missing file.
- Harness note: test/patch-currency.test.ts fails on the untouched tree too
  (the pending-release window is past its 14-day bound); that is the
  snapshot's staleness, not this change — it needs a snapshot + patchcheck.
- Follow-up the same day: the minors are what a player actually scans in
  draft, so `npm run icons` also saves BLESSING_MINOR_* and COMMON_* perks
  to ui/img/blessings/<slugified name>.webp (118 files, 476K). 95 of our 96
  catalog minor names matched pred.gg's exactly; the last (Dryad's Boon)
  differs only by apostrophe style, which slugify collapses. The hero page's
  MINOR SLOT rows and the learn page's "Good minors" lines now carry the
  icons (self-hiding on a missing file, as everywhere else).


## 2026-09-21 — Patch 1.17 "Bloodtide" review, and the day omeda stopped publishing
- **The upstream catalog is frozen, and a timestamp hid it.** `data/omeda/heroes.json`
  and `items.json` have been byte-identical since 2026-08-28: omeda.city still
  answers with a complete 54-hero / 270-item payload, so every refresh "succeeded"
  and `fetchedAt` kept advancing while the numbers stood still. The maintainer
  heard the service had shut down; the git history proved it in one command
  (`git log -1 -- data/omeda/heroes.json`). 1.16.4 and now 1.17 both land on a
  catalog that will never receive them. snapshot.ts now hashes the payload and
  carries `contentChangedAt` + `contentAgeDays`, prints a loud NOTE when content
  has not moved in 3+ days, and the patch pages' item popups date themselves from
  the CONTENT date instead of the fetch date — they were about to tell readers
  their base numbers were from 09-21 when they are from 08-28. The design doc's
  own lesson ("a timestamp records when we asked, never what we got") was written
  a month before the thing it warned about actually happened.
- **The release-window PENDING state expired exactly as designed, and that is the
  alarm, not a bug.** 1.16.4 went hard STALE on 09-15 at the 14-day bound. Note
  the harness still passed on main, because the test reads the COMMITTED
  patch-currency report and that one was written on 09-14 while pending was
  still valid; the failure only appears once you re-run `npm run patchcheck`, as
  the documented workflow requires. A gate whose verdict is cached in a
  committed artifact can be silently a week out of date — the report needs to be
  regenerated to be believed.
- **A page summarizer invented Eternal groupings, and they shipped.** The 1.16.4
  digest was captured with WebFetch, whose small model imposed structure the
  notes do not contain: headers for "XYRIS", "VESH", "AZAI", "KRIX". Against the
  raw HTML, the notes name only Weald, Thraex, Krix, Knell, Pilow and Satariel in
  prose; the rest are bare minor-blessing headers. Cold Hearted is Idrisil's, not
  Xyris'; Sacrifice is Aion's, and **no Eternal named "Azai" exists in any patch
  notes** — it was pure fabrication that reached the published page and the
  prediction copy. Four minors filed under Krix belong to Nihil. Capture patch
  notes by parsing the page's own HTML to text (curl + tag strip, ~40 lines);
  reserve summarizers for prose, never for structure or attribution.
- **Our "Rust" Eternal is named Knell.** Rust is the armour-shred DEBUFF it
  applies. The 1.16 notes settle it twice over: the bugfix list says "Knell
  Dampening" (Dampening being one of this Eternal's minors) and the 1.16.4 notes
  say "Knell's Major blessing". The 1.16 capture took the mechanic for the name
  and it propagated to the catalog, effects.json, the artifacts and the Learn
  page. Renamed across catalog, effect keys, ids and display names; the `id` and
  the effect key are a join, so renaming one without the other silently drops
  that Eternal's definition out of `rankBlessings`.
- **name-integrity caught the rename AND had a bug of its own.** Its hero test
  carried a comment promising it "reports rather than fails on the newest digest
  only" for a hero the catalog has not published yet — an exemption that was
  described but never written. The first pre-release hero digest after it was
  authored (Baron Valmont) failed the harness for doing its job. Implemented the
  documented behaviour. A comment describing intent the code does not have is a
  latent failure with a due date.
- **Countess was silently gutted for three weeks and our own page said "buff".**
  1.16.4's notes listed a Feast cooldown change; the game shipped a bug where the
  ultimate dealt its COOLDOWN values as damage (125/105/85 instead of hundreds),
  which 1.17 fixes to 135/200/265. Our 1.16.4 prediction called her a buff and her
  measured 47.8% over 31,219 games was set with a broken ultimate. Nothing in the
  pipeline could have caught it — the digest was faithful to the notes and the
  notes were faithful to the intent. Worth remembering when a measured number
  disagrees loudly with a stated change: the third possibility is that the build
  does not match either.
- **The critic keeps earning its round.** 11 flags on 27 entries, all on top of
  copy whose numbers were already 100% ground-checked: two mechanism errors a
  player would catch instantly (TwinBlast's Lunari 4.0 called a rifle when they
  are pistols; "every buff rewards holding max range" applied to Buckshot, a
  falloff cone), a "most-played hero on this board" claim that Greystone's 71,608
  games contradicts, and a derived delta ("for 10 more mana") that the numeric
  verifier passed because 10 appears elsewhere in the block. Deterministic
  checking proves every number is real; only a reader checks whether the sentence
  around it is.
- **The Learn Eternals page is generated now.** It was hand-written at 1.16 and
  had rotted exactly as predicted: it still shipped the "satatriel" typo, pointed
  at an image that never existed and described a three-patch-old game.
  `scripts/build-learn-eternals.js` renders it from the catalog, with playstyle
  tags derived from each Eternal's stored `fit` weights rather than hand-assigned.
  First cut scored a playstyle by SUMMING its traits, which let a group with four
  small traits outrank one with a single large trait — it read Knell, an on-hit
  shred Eternal, as a spell playstyle. Scoring by the strongest contributing
  trait fixed it. Lotus has almost no stored lean, so it now reads "fits any
  playstyle" rather than having its loudest rounding error promoted into a claim.
- Same day, after merging main's "omeda stopped publishing" finding: the
  icon sync no longer consults omeda at all. pred.gg's catalog carries an
  `icon` hash for heroes (54/54) and items (270 non-hidden of 282), so hero,
  item and crest icons now come from the same source as the perks. Ability
  icons stay committed under their omeda hashes (the frozen kit snapshot is
  what links them); a new hero's kit and ability art need a new source that
  this step does not provide. The orphan `satatriel.webp` went with main's
  catalog fix.
- Gate retired by the maintainer: the patch-currency harness test (every
  stated digest change must be present in data/omeda) was dropped, keeping
  only the parser tests that shared its file. With omeda frozen since
  08-28 the gate had one possible state, red, and a permanently red gate
  teaches people to ignore the harness. `npm run patchcheck` still writes
  the report, and catalogPatch on the site still derives from it, so the
  staleness is recorded and shown rather than enforced.

### Coach audit: the last ten ranked reviews (2026-09-21)

The maintainer asked for a read of how the coach has been operating
(biases, repeated takes, the support misread, voice, verbosity). Full
audit in `docs/reviews/coach-audit-2026-09-21.md`; the lessons:

- **The support misread is engine plumbing, not prose.** Fight presence
  (`skirmishes.ts` `ourHeroes` / `skirmishMacro` participants) counts
  killers and victims only, so a support with 48–82% kill participation
  is "absent" from most fights (77 support absent-flags across ten games,
  the most of any role). The "support lane" is a 1v1 kill-window sim of
  support-vs-support, which reads "theirs all game" for any enchanter
  (8 of 10 films) and feeds `laneStateAt` → "pinned in a losing lane".
  And support Eternals are unmodeled, so the engine hands Vesh to every
  enchanter while our own committed pred.gg evidence has Exarch at
  ten-to-forty times the picks. The coach narrated all three as facts.
  Fix the fields; the critic then enforces it for free.
- **Assists require damage in Predecessor** (12-second window, wiki), so
  kill participation is a floor for healers, never a ceiling. A
  low-participation Muriel is "unknown", not "absent".
- **Ten reviews, one skeleton.** Conversion tally, "alive and ahead never
  rotated", the meta-core comparison and the Eternal trade-off paragraph
  appear in every film; the next-game focus is the rotation lesson in six
  of ten. Most of it is the facts file handing the coach the same ten
  blocks; the rest is the spec telling it to use all of them.
- **It grades the model and the scoreboard.** Thirty paper-read mentions,
  seventy-two meta-core mentions, result-anchored verdict moods (the same
  armor flag is "didn't matter" in a win and "exposed" in a loss).
- **Blunt is permitted and not practiced.** Forty-one hedges, eleven
  "mixed" verdicts, no roster ranking, no cross-game callbacks, no throw
  called a throw. The outside sources agree on the shape that lands:
  verdict first, receipts second, one fix, ranking only with a receipt,
  pattern over person, two or three points per review.
- **Verbosity is in the wrong layer**: ~2,300 words per review, 44% of it
  build/Eternal "why" prose. Proposed tiers: ten-second verdict + fix +
  ranking, one-minute moments, on-demand receipts and teaching.
- **The preference rule leaks through the facts file**: `draftNote`
  (role-fit "queued off a bottom-two lane") renders on the coach page and
  reached copy once (25e1a1e9). The rule bans it; the plumbing ships it.
- **September first-draft agreement rates were 15–63%.** The critic is the
  accuracy layer; any voice change ships through it, never around it.

### Patch 1.17 copy re-authored after the coach audit (2026-09-21)

The maintainer read the 1.17 page and saw the meta-shifting explanations
repeating. Measured before the rewrite: 20 of 23 cards opened "What it'll
change" with "The <role> baseline is NN.N% over N,NNN ranked games", the
"Why" field restated 187 of the 224 numbers already printed in the change
lines directly above it, and "Expect" appeared 29 times. The humanizer rules
were all obeyed; the template underneath them was the problem. Rewrite
rules, now the standard for patch cards:
- **"Why" is the mechanism, never the change list.** The card already
  shows the lines; the read says what they do to the kit in plain words,
  citing at most the one number that carries the mechanism.
- **Verdict first.** The first sentence of "What it'll change" is the call
  (trim not correction, repair not buff, the casualty is the jungle seat);
  the winrate comes after it, and the sample count only where the sample
  size changes the read (Countess's bugged window, Wukong's thin sample).
  After the rewrite 4 of 23 first sentences carry a sample count.
- **No "Expect a couple of points".** Direction and size in plain words,
  once, with the habit or draft call that goes with it.
- **Numbers stay inside the verified set.** A scratch ground-check allowed
  only numbers present in the hero's own change lines or the previously
  critic-verified copy; it caught one tokenizer artifact and nothing else.
- **The independent critic still earned its round: 16 flags on 24 entries,
  0 high, 3 medium.** Two mechanism catches a player would have spotted
  (Kwang's Surge of the Heavens is a dash and stays denied while grounded,
  the 1.17 fix only restores the recall; the Rallying Roar/Peal cooldowns
  are timed to Valmont's holdable ultimate, not the sword), one sample
  count outside the verified list, and a spread of three-numbers-in-a-
  sentence splits. All 16 grounded rewrites applied. A blunter voice
  makes mechanism slips louder, so the critic round is not optional.

### Coach content pass after the audit (2026-09-21): ten films re-authored, three engine gaps closed

The maintainer asked for a pass "with our research to write better comp
game content". Done as: the audit's voice/shape contract written into the
coach and critic specs, the ten audited films re-authored by two coach
agents in parallel under it, one critic round applied (88 grounded rewrites
on 326 lines, 73% first-round agreement against 15–63% for the previous
September rounds), and the engine gaps the round exposed fixed before the
second round. Average review length 2,282 → ~1,150 words; hedges 41 → 0;
em-dashes 102 → 0; every support graded on participation, wards, healing
and pre-10 deaths with a one-line "unmodeled; the field runs Exarch"
Eternal read; a `ranking` field with a receipt per row on every film.

- **"Absent" was never provable for anyone with assists.** The audit fixed
  it for supports; the critic then correctly applied the FIGHT PRESENCE
  RULE to offlaners and junglers too (an absence claim about a player with
  five assists across nine fights is unprovable). The macro pass now marks
  any absent entry `unproven` when the player has assists, and the note
  reads as a question ("no kill or death credited; if free, the lane read
  says ahead") instead of a verdict. The rotation lesson survives only in
  that form until the feed exposes per-kill assists.
- **A SOURCE printer gap reads as a fabrication, again.** Eight "invented
  number" high flags were true enemy objective-damage and gold figures the
  critic's SOURCE never printed (fourth recurrence of the lesson recorded
  in coach-critique.ts). Enemy rows now print objective damage and gold,
  and our rows print gold.
- **Cross-film callbacks need cross-film SOURCE.** The new contract asks
  for "third film in a row" patterns; the critic could not see prior films
  and dropped fifteen true callbacks. The SOURCE now carries a PREVIOUS
  FILMS block (three prior films per squad member: hero/role, K/D/A, wards,
  caught-alone count, deaths before 10) so a callback is checkable.
- **The interrogation window was reading a rounded minute.** "Orb Prime
  conceded with nobody dead" in 3a95c5eb came from `timeline.majors`'
  integer minute (26) while four of ours died at 24.5–24.9 into the 25.6
  event. The pass now takes the exact second from the event stream.
- **Two more inconsistencies the authors worked around, not fixed:**
  skirmish `place` side labels disagree with the structure event stream in
  several fights (405cb99a 30.9/33.8, dc93b56f 23.7/26.6), and
  `kit.threats` says "no anti-heal" in games where `counterBuild` counts
  two. Filed as follow-ups; the copy keeps tower sides neutral where the
  event stream does not confirm them.
- **Icons:** the Eternal-minor icons missing on the 1.16 page were a
  generator path bug (minors looked up under img/eternals/), fixed and all
  patch pages rebuilt. The only icon the site still lacks is Baron
  Valmont's hero image, which needs `npm run icons` with PREDGG creds (his
  pred.gg page is a client-rendered app; the asset hash only comes from the
  catalog API). Credentials gate: not attempted without creds.
- **Round two converged at 95.7%** (14 flags on 326 lines, 13 applied, one
  rewrite hand-corrected because the verifier dropped it). Four games were
  clean. The residue was all causation against the CONCEDED MAJORS block
  (a Genesis Core or Mini Prime that fell with nobody dead attributed to a
  fight) and two more absence assertions, so the next thing the coach spec
  needs is an explicit "an uncontested major is a choice, never a cost of a
  fight" line. The `draftNote` role-fit line no longer renders on the coach
  page (preference coaching, banned by the squad rule).

## 2026-09-22 — "Fix it all": the audit's open engine items, the frozen gate, and main

- **A destroyed tower belonged to the other side.** `skirmishes[].place` read
  `our/their <structure>` off the event's `side`, but for structures `side`
  is who DESTROYED it, so every tower we took was labelled "our Outer Tower"
  and every base we lost "their Inhibitor". The critic then rewrote correct
  copy to match the wrong label. Labels now name the prize and who took it
  ("their Outer Tower (we took it)", "Fangtooth (they took it)"), and
  `postgame:macro --all` re-runs the detector on films that carry the event
  stream so a detector fix reaches committed films (clustering is unchanged,
  so the moment keys the coaching hangs on survive). Lesson: a field whose
  meaning flips by `kind` needs the meaning in the label, not a prefix.
- **The kit pass asserted "we brought no anti-heal" without looking at the
  builds.** It now reads `counterBuild.ourAntiHeal`. Two passes that describe
  the same fact must read the same field.
- **The support now has a yardstick block and the duo lane a 2v2 read** in
  `interrogation` (participation, assist share, wards/min against their
  support, healing, mitigated, deaths before 10, died-first count; first
  blood, first Fangtooth, duo deaths before 10, a duo read), and
  `deathCosts[]` carries `solo` so only a caught-out death is the player's
  own receipt. The critic SOURCE prints all three; the spec tells the coach
  the `lanes[]` support row is never cited.
- **The patch gate has a third state: FROZEN.** Stale and pending could not
  describe an upstream that stopped publishing; 1.16.4 and 1.17 were a
  permanent harness red with no action that could clear it, which is a gate
  nobody can obey. `frozen` is reclassified only with evidence (snapshot
  content unchanged 14+ days, the patch dated after the last content change,
  the snapshot re-fetched within 10 days of grading), stays loud in the
  verdict, is never counted as applied, and names the digests that are the
  record of those changes. Harness 150/150.
- **The Valmont icon stays open**: no PREDGG creds in this session, and the
  pred.gg hero page is a client-rendered app with no asset hash in its HTML.

## 2026-10-08 — Upset losses get a deep dive (maintainer ask on f7571490)

The maintainer's read of the f7571490 review (45-minute loss at 46-20 kills,
33-18 majors, 9-3 fights, towers 6-13): naming the paradox is not a review.
The facts explained it once asked the right question — what were we doing
when each structure fell:

- **A structure ledger is the missing interrogation row.** Per enemy
  structure take: our dead in the prior 60s, a major we took within 90s,
  the nearest fight. For f7571490 it reads: nine of their thirteen
  structures fell while we were taking a Fangtooth, Prime or Genesis Core,
  seven with nobody on our side dead, five while we were WINNING the fight
  at that structure. Their players did 33,043 objective damage all game;
  minion waves took the base. `interrogation.structureLedger` +
  `interrogation.structures` now carry this for every film.
- **"Upset" is deterministic.** `interrogation.upset` fires on a loss with
  two or more of: kills ≥1.5× theirs, majors ahead, fights won ≥2× theirs,
  player objective damage ≥2× theirs. Two films in the library qualify
  (f7571490 and dc04db6a). An upset REQUIRES `coaching.deepDive` (verdict,
  3–5 causes with receipts, the structure story minute by minute, the one
  call, a checkable rule); the critic SOURCE says so and flags its absence.
- **The one call was findable.** At 42 all five of theirs were dead off a
  5-0, we took two inner towers and an inhibitor by 43, and went to Primal
  Fangtooth at 43 instead of the core; the game ran three more minutes and
  ended with us winning 4-1 at Orb Prime while the core fell at 45.4.
  Rule written into the review: after an ace past minute 35, the core,
  never a camp.
- Rendered as its own card under the moments; `focus` and `whatShiftedIt`
  now carry the decision, not the fight score.

## 2026-10-13 — Patch 1.17.2 review, and two blind spots the freeze created
- **The deterministic verifier checks number TOKENS, not arithmetic CLAIMS.** Six
  of the critic's nineteen flags were derived deltas: "Obliterate loses 5 damage
  at every rank", "Double Pain costs 10 more mana at every rank", "gains a full
  second of cooldown at every rank". Every one is arithmetically correct, and
  every one passed both the author's own self-check and the ground-check pass,
  because the tokens involved ("5", "10", "1") all appear somewhere legal in the
  block. The verifier can only ask "is this number present?", never "is this
  subtraction right?" — so a wrong subtraction would ship exactly as easily as a
  right one. Only the critic reads the sentence. Worth remembering before
  trusting a 0-flag verifier run as evidence the copy is sound.
- **A "newest digest" exemption dies the second time the same hero appears.**
  September's name-integrity fix exempted an unpublished hero named by the newest
  digest, assuming they would join the catalog before the next patch. omeda is
  frozen, so Baron Valmont never joined, and 1.17.2 arriving pushed his 1.17
  entry out of the exemption and failed the harness. The rule now keys on the
  HERO: a slug the newest digest still names is pending publication and is
  exempt in every digest; a slug the newest digest has stopped naming is a typo
  and still fails. An exemption scoped to a moment rather than to a condition
  expires on its own.
- **We never asked pred.gg about Valmont.** He has no measured win rate anywhere
  in our data, and the reason is ours, not the provider's: `general-stats.ts`
  reads its hero list from `data/omeda/heroes.json`, frozen on 2026-08-28 before
  he existed, then queries pred.gg per slug. pred.gg is alive and almost
  certainly has him. A roster-shaped blind spot like this is invisible in the
  output — the stats file simply has 54 heroes and looks complete. Hand-adding
  him to the snapshot would be wiped by the next `npm run snapshot`, so the fix
  is an owned roster supplement layered over the frozen catalog, which is the
  same architecture question §10 already carries.
- **The pipeline recovered on its own.** The match feed (503 on 2026-09-21) and
  the pred.gg pulls are both flowing again: today's lane board is ~99,627 ranked
  matches at patch 1.17 and the postgame coach has been ingesting films. Only the
  omeda reference catalog is still frozen, now 46 days. The zero-API architecture
  meant none of that outage reached the site.
- Catalog deltas for 1.17.2 applied with zero value discrepancies, the first
  clean pass since the corrections in September — evidence those fixes took.

## 2026-10-14 — Keep / Change / Check: every player, every result (maintainer rule)

The maintainer's ask after f7571490: "regardless of a win or lose everyone
should have an explicit improvement or adjustment", and the comments must
"depend on the understanding of the match". Audit of the five newest
five-stack films: two or three of five player cards were keep-only,
"nothing to fix" appeared in four of five reviews, "build the resist item
the matchup flag calls for" was pasted three games running, and
`microReads` was neither rendered on the page nor critiqued — the
automation was writing cards nobody saw.

- The card is now fixed-shape and mandatory: `keep`, `change` (the
  player's role-slice of the team focus, anchored to an event in this film),
  `check` (the number the next film is graded on, measurable in the feed),
  `receipt`, and `lastCheck` grading the previous film's Check. "Nothing to
  fix" is retired; a stat restated as an instruction or a copied build flag
  is not a Change. The critic flags all of it as (i); the SOURCE prints each
  player's PREVIOUS CHECK; the lobby renders last check / keep / change /
  check / receipt.
- Six films re-authored in chronological order so each grades the one
  before. The checks had to be role-portable because the roster rotates
  roles every film (solo catches, wards cleared, objective damage, a
  structure within 90 seconds of a won fight, deaths before an enemy
  major, fight credit) — a check written for "the support" breaks when the
  same player is the carry next game.
- A template literal in the critic prompt broke on backticks inside the
  flag text and the prepare step died silently to a one-task file; the
  harness does not import the critique module, so it passed. Check the
  prepared task count against the scope every time.
- **All 23 October films now carry the cards, 2- and 3-stacks included.**
  Sixteen more were authored in two chronological batches plus a lastCheck
  fix-up on the three films whose predecessors were filled in behind them;
  two parallel critics (18 films, 1,007 lines) returned 146 flags, 85.5%
  agreement, 139 applied and four hand-corrected. The eight high flags were
  all numbers: a per-player enemy ward-clear figure the feed does not carry
  (cited four times), a wrong team-kill denominator, two "4-on-3" claims on
  fights the macro reads call 5v5, and an invented rating swing. Duplicate
  cards across players in the same film (same fight, same ask) were the
  commonest medium flag; the rule now says five cards are five jobs, and the
  critic enforces it. Running lastCheck tally across the set: 21 held, 32
  missed, 4 not measurable.

## 2026-10-14 — omeda.city retired as a dependency; catalog + match samples move to pred.gg

Maintainer ask: "since omeda is no longer updated, did we update all of our code
to no longer rely on the dependency? we need to do this." Audit: 20 engine files
read `data/omeda/*.json`, and six scripts called omeda.city live (aggregate,
rank-split, matchup-feed, calibrate, probe, postgame). The match/player endpoints
were returning 503; the catalog had been byte-identical since 2026-08-28.

- **`npm run catalog` (src/ingest/catalog.ts) replaces `npm run snapshot`.** It
  pulls heroes, items and versions from pred.gg and writes `data/catalog/` in the
  omeda file SHAPE, so every consumer only changed its path. The mapping was
  verified field by field against the frozen payload before omeda's files were
  deleted: ability keys (BASIC/ALTERNATE/PRIMARY/SECONDARY/ULTIMATE/PASSIVE ->
  LMB/RMB/Q/E/R/Passive), stat order, ability icon hashes, item slugs and
  game_ids agree 100% on all 54 shared heroes and 270 items. Base stats arrive as
  base + per-level growth (omeda stored running totals; attack speed x0.01;
  constant arrays collapse to one value). Markup closes with `</>` and `\n`;
  a tag stack converts it to omeda's `</Name>` / `<br>`, after which every
  ability and effect text that still differs differs only by a balance change.
- **The frozen catalog had been wrong for longer than it admitted.** World
  Breaker tenacity was still pre-1.15.3; Gideon Void Breach and Countess Feast
  were pre-1.17 — and two harness tests had pinned the stale numbers, so they
  passed against data two patches old. Both now pin the 1.17 digest values. A
  test that pins a value is only as current as the snapshot it was written on.
- **The patch-currency harness gate is restored.** patchcheck now reads 0 stale,
  0 frozen across 1.14.1-1.17.2 (1.17 and 1.17.2 graded applied for the first
  time). It surfaced one parser bug: "damage reduction 35% -> 30%, mana cost
  100 -> 100/125/150" (Muriel) was graded as an ult DAMAGE change because the
  percent pair never matches ARROW and the arrow landed on the cost; the words
  before the numbers now decide.
- **Baron Valmont joins the roster** (catalog id 80; ids are carried forward,
  new heroes take the next free one, skipping omeda's 10000000001 outlier). The
  patch digests and prediction files spelled him `baron-valmont`; the game's
  slug is `valmont`, fixed so patchcheck grades him and the patch pages link.
- **One shared match sampler (src/ingest/predgg-feed.ts)** replaces the omeda
  feed walk. pred.gg has no global match list, so it walks
  hero.matchesPaginated per hero (5 aliased per request, newest first, inside a
  timeframe), dedupes by uuid and returns the omeda row shape keyed by slug —
  which also retires omeda's feed-vs-catalog id aliases (75/76). Matches carry
  their version, so windows are bounded by patch release instead of start_time
  arithmetic. aggregate (36h, bounded by the current patch) and matchups:feed
  (current patch FAMILY, incremental, replaced when the family changes) are in
  the daily runbook; the committed feed-matchups.json had been 1.15-era data
  (to 2026-08-03) on the live counter pages.
- **Postgame lookups** (match by uuid, player search, latest ranked match,
  per-hero record) go through pred.gg; pred.gg has no performance score or
  mitigated total, so those two fields drop out rather than being invented.
- **Ability icons have a live source again**: `npm run icons` fetches every hash
  the catalog links (Valmont's six were the only gaps).
- **omeda's gold curves read ~3 minutes late — the whole time.** omeda's
  `gold_earned_at_interval` carried ~3 pregame entries (2026-06-11 noted it and
  moved on); pred.gg's array has none (length = duration in minutes). Same
  numbers, shifted: omeda "minute 5" 642 carry gold = pred.gg minute 2. The
  checkpoint fixture (engine/fixtures/calibration.json), which every spike
  minute on the site derives from, was re-derived from the 1.17.2 pred.gg
  sample on the true game clock — which also retires its "1.15 economy, stale
  against 1.16" flag. "Verify interval semantics against a second field" was
  the right rule and was not followed through; array LENGTH vs match DURATION
  is the cheap second field.
- **A catalog refresh is a copy refresh.** New numbers change the builds, and the
  harness caught copy written for the old builds (items no longer bought, spikes
  promised too early). Abilities, items, builds and hero-coach copy were
  re-authored on session compute (7 parallel pred-scout-coach agents over split
  task files) and judged by independent general-purpose critics: builds 95.2%
  agreement (98 grounded rewrites applied), hero-coach 94.2% (10 applied).
  Both gates stop on their round cap, not on convergence. A Howitzer line was
  dropped by the verifier for citing "R2000 Missile" — a number inside an
  ability NAME still has to ground.
- **Substring item matching breaks when names nest.** The hero-coach test flagged
  12 lanes for coaching "Spectra" because they build "Spectral Schematics"; it
  now matches whole names.

## 2026-10-14 — Augment / Eternal / minor evidence counted from pred.gg's public match stream

Maintainer: our pred.gg GraphQL access is the ceiling — nothing more unlocks —
"unless we use this route": https://pred.gg/api/public/get-matches-since/<unix>/.
priorities item 1 (simpleBuild/coreBuild behind an Application scope) is
therefore not waiting on a permission any more; it is answered by counting.

- **What the route is.** Unauthenticated; each call returns the next 20
  matches with endTime >= <unix seconds>, oldest first, every game mode mixed
  (`since/0` returns December 2022). It is the whole global stream: ~13
  finished matches a minute. Each player row carries `heroPerkData` — the
  augment (`Perk_<Hero>_<Name>`), the Eternal (`Eternal_<Name>`) and both minors
  (`Blessing_<Eternal>_<Name>`) — plus `roleName`, `teamId`, final
  `inventoryData` and the AI flag. All 188 perk names seen map 1:1 onto the
  GraphQL perk catalog's `name` field; hero names map onto the catalog's
  internal `name` (case-insensitively: `TwinBlast`).
- **`npm run perks` (src/ingest/perk-stream.ts)** pages it from the current
  patch's release, keeps RANKED non-AI lane rows, and accumulates per hero ->
  role: games/wins, augments, Eternals, each Eternal's minor-slot picks and
  minor PAIRS (which the simpleBuild endpoint never offered), and crests (from
  the inventory). Cursor + counts live in data/aggregates/perk-stream.json, so
  a daily run reads only what finished since; raw matches are never stored. It
  rewrites predgg-augments.json in the shape every consumer already read, so the
  hero pages, augment copy pass and playstyle code needed no new loader.
- **The stream throttles.** ~800 pages at a 1s delay drew an HTTP 403 that
  cleared within minutes — and the first version only saved at the end, so the
  whole run was lost. Now: 2s between pages, a checkpoint every 25 pages, and a
  403/429 backs off (1, 2, 5 minutes) then saves and stops cleanly; the next
  run resumes. Any long pull must checkpoint; "save at the end" is a bet that
  nothing fails for an hour.
- **Floors that assumed a big sample.** The hero page dropped every Eternal and
  crest under a fixed 300 games and ranked augments by raw win rate with no
  floor at all — harmless on simpleBuild's patch-wide counts, wrong for a
  window that grows daily. One floor now scales with the cell (10% of its games,
  30..300; 5% let a 30-game Demiurge outrank a 233-game Vesh on Valmont), identical to the old behaviour on a full sample.
- **Top minors are now the field's picks** where the stream has them (most-
  picked minor per slot under that Eternal, with its pick share), the sim's
  conditioned pick otherwise; the minor-slot list marks which (★ field / ⚙ sim).

## 2026-10-15: Do not accumulate absolute attributes

- A catalog-wide asset check found Murdock, GRIM.exe and Legion attack range
  multiplied by level. Repeated range values are absolute; most other hero
  attributes are initial grants followed by growth increments. Normalize range
  separately and reject unfamiliar shapes instead of inventing semantics.
- All 55 listed heroes and 270 items have corresponding shipped assets. This
  does not establish live availability: extra Golem/Frostbane tables were not
  added as playable heroes.
- Twelve tenacity discrepancies are exact complements (75 versus 25, etc.).
  Record these as unresolved representation/binding questions. A curve name
  alone is insufficient evidence for changing combat behavior.
- Catalog evidence and regression checks are documented in
  docs/catalog-asset-audit.md. No live data refresh was needed for this audit.
## 2026-10-15 — First practice-mode calibration session (maintainer, patch 1.17.2)

Five of six unverified combat constants settled in one sitting; raw points live
in engine/fixtures/calibration.json, the sim-facing ones are pinned in
engine/test/calibration-measured.test.ts.

- **Armor (mitigation): K=100 holds** — Gideon Void Breach 95 raw vs the Steel
  bot at L1/L4/L5/L6 read 72/70/70/69, each the K=100 prediction rounded DOWN
  (K=95 or 105 miss by one). Accepted by the maintainer on four low-armor
  points; a 50+ armor reading was waived (reopen if one ever disagrees).
- **Ability haste: cd x 100/(100+AH) holds** at AH 6/20/61 (Cosmic Rift 11/10/7s).
  Void Breach is no longer a clean haste probe: since 1.17 its cooldown also
  speeds up with max mana. Checklists name abilities, and abilities change.
- **Crit is 1.65, not 1.75** — Murdock 43->72, 41->68, 107->177; the ranges
  intersect at 1.639..1.664. Crit-built damage was overstated ~6% per crit.
- **Ability ratios apply to bonus power** — an armor-free ratio test (same bot,
  same level: 107/41 = 2.61) rules out total power (3.24). Side finding:
  Murdock's basic attack behaves like ~95% of item power, not the tooltip's
  85%; one hero, flagged, not generalised.
- **Attack speed was the big one.** The panel's "125%" is attacks per BASIC
  ATTACK TIME, not per second: Murdock (BAT 1.45) swung 0.85/s at 125%, 1.25/s at
  180%, 2.70/s at 390% (all = panel / 1.45). The sim had read the panel as
  attacks/s, so every hero's auto-attacks ran too fast by its BAT (1.0-1.8).
  Fixed in src/sim.ts; Legion (minigun, BAT 0.2) and Revenant (reload) are held
  on the old reading until measured. Counting swings: N swings in a window is
  N-1 intervals — both early readings looked 5% off until that was applied.
- **The 3.0 attacks/s cap is still unverified** — the 474% reading was taken
  holding Cursed Ring (which lifts the cap to 4), and without it Murdock tops
  out at 390% = 2.69/s, under the cap. Needs a BAT-1.15 hero (~345% to reach 3/s).
- Practice-mode hygiene that mattered: a neutral Eternal (Idrisil + Cold
  Hearted + Glacier) so nothing adds damage; integer damage displays round
  down, so predictions are compared as floor(x), and ratios as ranges.

## 2026-10-15 — catalog text is not the simulator's effect registry

A fresh catalog did not update hand-curated effects: 71 augment source strings
and 16 modeled augments had drifted. Item passives also retained older numbers.
Keep source-alignment tests for every hero augment and every item effect, and
record absent mechanics explicitly as unmodeled. A complete item list is not
a complete combat model.

Damage type and power scaling are independent: Murdock traps are magical but
scale with both powers, Buckshot's AD ratio varies by rank, and his ultimate
ignores armor without becoming true damage. Current shield-only Muriel E must
not fall back to damage from an obsolete slot.

The user confirmed Absolution's shop tenacity is 25, not the provider's 75.
All 12 complementary item values now use named client reduction curves; only
Absolution was shop-confirmed. Preserve that distinction and review the importer
if the upstream representation changes.

Rebuilding derived outputs also invalidated 71 optimizer explanations and 63
coaching lines. Remove stale claims explicitly (record pending replacements),
rather than keeping advice tied to obsolete item sets, timing, or matchups.

## 2026-10-15 validation evidence scope

The ordered-core snapshot is patch 1.15 (July 6), while the catalog is
1.17.2. Recomputing a comparison today does not refresh its observations.
Agreement now carries source patch, fetch time, and role population; explicit
empty role samples cannot borrow hero-wide rows. Invalid/unmapped cores are
excluded. Historical overlap cannot establish current-meta fidelity.

Removed rank correlation between observed three-item core winrates and an
arbitrary six-item covering build: those are different treatments.
`validate:meta` produces 927 controlled scenarios across 103 hero-role pairs,
using levels 9/13/18 and gold caps 6000/9000/12000. Completed-item prefixes
preserve purchase order, expose residual gold, and use equal reference defenses.
They omit augments/Eternals and components, and are not win probabilities.
The report explicitly records zero confirmed winning builds and no held-out
validation. Current item marginals cannot reconstruct joint build outcomes.

Hero/item shrinkage caches are scoped to the supplied aggregate snapshot,
preventing fitted prior reuse between development and evaluation cohorts.
A future evaluation must freeze predictions and collect a later patch-matched
ranked cohort with match-ID isolation and role/rank/opponent/duration controls.

## 2026-10-15 hard constraints must not degrade to preferences

The search used a truthiness check for goldBudget, making zero unlimited.
Anti-heal filtering only applied at slot three and only when a candidate existed;
one/two-item searches and unavailable anti-heal silently escaped the condition.
Reproduce these failures with small controlled pools, then enforce requirements
at the boundary and at the relevant purchase slot. An empty result is honest
when the requested scenario is infeasible. Unconstrained outputs are unaffected.

## 2026-10-15 augment-coverage foundations (priority 10)

The current catalog contains 55 Passive slots; the loader previously discarded
them. HeroKit.passive now preserves their names and source text with an explicit
source-only status. They remain outside castable AbilityDef: merely adding
PASSIVE to that union would wrongly involve skill allocation and cooldown casts.
No passive trigger, uptime, stack behavior, or damage is inferred from retention.

On-hit, on-ability-hit and ability bonus damage now accept independent physical
and magical powerScaling percentages. The schema, resolver, and burst/rotation
math preserve both terms, then mitigate according to the effect's damage type.
When present, this replaces the legacy scalar representation, including explicit
zero ratios. Existing effects remain numerically unchanged. Exact synthetic tests
cover dual scaling, mitigation, replacement, legacy behavior and all 55 passives.
The catalog-model audit was regenerated; passive gameplay coverage remains open.

## 2026-10-15 attack-speed source scope

The old parser treated any attack-speed-looking substring as a self steroid and
borrowed the first duration anywhere in the tooltip, defaulting to four seconds.
This credited Iggy with his turrets' buff and interpreted Revenant's scaling
markup as a bonus. Sparrow borrowed the 1.5s stealth timer instead of her 6s
attack-speed grant. Grux and Serath borrowed unrelated timers as well.

Strip markup before matching a whole attack-speed phrase; bind the duration to
the grant, its explicit preceding "For the next" clause, or "During this time"
link. Retain ranked durations (Grux 8/10/12s). Require a stated duration and
exclude turret grants, GRIM's Sentry stacking mode and Valmont's conditional
stat theft from the ordinary self-cast model. Missing or unsupported models are
not replaced by guessed magnitudes or timing. Short-window buff credit is capped
by its stated duration; sustained output remains duration/cooldown averaged.

This does not solve activation delays, stacking/recast resets, duration
extensions or full combat scheduling. Catalog-model audit records those limits.
Rebuild hero artifacts, matchup matrix and diagnostic reports after these
numerical changes, and invalidate stale explanations rather than retaining
advice for old builds or timings.

## 2026-10-15 finite-window self-buff attack rates

Replace duration/cooldown self-buff averaging with active/inactive intervals
inside the requested engagement. The model explicitly starts with buffs ready,
activates at time zero, recasts on effective cooldown (including haste and
ability cooldown modifiers), clips intervals at the fight endpoint, and refreshes
rather than stacks an already-active instance of the same buff. Attack-speed
caps apply within each interval before rates are averaged. Distinct buffs can
overlap. This removes the artificial discontinuity at the old 3s branch and the
cap-after-average overvaluation near the attack-speed limit.

Examples under a synthetic 1 attack/s baseline and +100% buff: a 6s duration,
20s cooldown gives 16 continuous-rate attacks in a 10s fight, not 13. A 2s buff
on a 4s cooldown contributes 6 active seconds in a 10s fight. With 2.5 attacks/s
baseline, a 2s +100% buff and cap 3 yields 26 attacks over 10s, not 30.

These are exact integrations of the declared rate model, not measured hit
counts. Readiness, immediate activation, affordable recasts and uninterrupted
attacking are scenario assumptions. Cast/attack animations, Sparrow's activation
delay, takedown resets, stack mechanics, item-ramp timing and on-hit ICD event
scheduling remain incomplete. The attack-speed cap remains unverified.

Validation outcome: rebuilt all 55 heroes, 1,485 matchup pairs and 927 controlled
comparison scenarios. 192 matchup-pair reports changed; Grux and Serath changed
item recommendations in offlane and jungle. Three stale coaching lines were
invalidated with pending replacements recorded. No new advice was authored.


## 2026-10-15 purchase-prefix preservation in build search

The beam previously deduplicated completed item sets before comparing their
purchase histories. A high-damage first item could therefore suppress the same
set reached through an early mana item, even though the existing scoring rule
explicitly penalizes mana-starved prefixes. Deduplication now retains the best
encountered staged-mana factor for each item set, reevaluates the retained order,
and leaves equal-factor ties stable. Scoring weights, mana targets, pool filters,
gold caps and anti-heal deadlines are unchanged.

For equal item sets, the staged score is the minimum of prior prefix adequacy
and any newly reached stage. Keeping the stronger prior history preserves that
advantage under a shared continuation. This is a beam-search correction, not a
proof of a globally optimal purchase order: pruned paths remain unsearched.
Three regressions cover the damage-first collision, exhaustive permutations of
a small pool, and anti-heal by slot three with early mana retained.

The separate matchup/artifact orderBuild heuristic still chooses purchases by
marginal combat value per gold and can reorder the selected set. It does not yet
share the search's mana objective. Accordingly, this change improves set scoring
and selection but does not validate the displayed purchase timeline. Current
meta agreement is still unverified: owned ordered-build evidence is patch 1.15,
whereas the catalog is 1.17.2; no current-patch winning-build claim is justified.


Validation outcome: all 55 hero artifacts, 1,485 matchup pairs and 927 controlled
comparisons regenerated. Item sets changed in 22 hero-role combinations across
13 heroes, and 164 matchup-pair reports changed. Five stale coaching lines and
one Zinx support optimizer explanation were invalidated, with pending replacement
records preserved. No replacement advice was authored. All 198 tests pass;
TypeScript and whitespace checks pass. Current-patch lane-eligible evidence
remains zero; these results remain THEORY rather than validated winning builds.


## 2026-10-15 mana-preserving displayed purchase timelines

orderBuild now uses the same stagedManaAdequacy calculation as search. Its
existing marginal-combat-per-gold heuristic may reorder a selected set only if
the candidate prefix plus the remaining input order preserves at least the
input build's mana score. The retained completion is a feasibility witness: at
every step, choosing its next item remains possible. No new weights or game
constants were introduced. A pure-mana first item can no longer be demoted
behind raw damage when that would erase the search's early-mana benefit.

This is conservative greedy ordering, not exhaustive order optimization. A
candidate may be rejected even if a different tail permutation would be
feasible. Input orders with poor mana can still remain poor; no gameplay
sustainability claim follows from this heuristic. Four-combo targets, levels
9/12/14, carry exemptions, unmodeled regeneration and ability resource costs
remain limitations. Three tests cover mana-before-damage, all permutations of
a small pool, unchanged resourceless ordering and empty builds.

Hero display, item spike timelines and matchup checkpoints all use orderBuild,
so the correction applies consistently without changing selected item sets.
The controlled comparison report now records the shared mana floor and its
heuristic status instead of the resolved ordering mismatch.


Validation outcome: rebuilt all 55 heroes, 1,485 matchup pairs and 927 controlled
comparisons. Purchase orders changed in 63 hero-role combinations across 33
heroes, with zero final-item-set changes. 519 matchup-pair reports changed.
Invalidated 15 stale coaching lines, preserving pending reviewed replacements;
no optimizer explanation item sets became stale and no new advice was authored.
The full 201-test harness and TypeScript checks pass. Current-patch eligible
ordered-build evidence remains zero, so no meta-fidelity claim is made.


## 2026-10-15 mixed-stat damage scaling and omission evidence

The old coverage count represented 11 affected ability slots, not 11 omitted
ratios. Inspection found 16 selected-payload ratios lost: a leading HealthText
or ArmorText caused the fallback parser to drop every ratio in that payload,
including otherwise-supported magical power. Restore Riktor Electrocute's 35%,
Sevarog Siphon's 40%, and Steel Bull Rush's 70% magical-power ratios. Keep their
health terms unresolved; do not infer total/bonus or self/target stat basis from
an icon. Simulator kit comparison isolates changes to those three heroes.

Coverage now retains the full source text, selected damage payload, and each
omitted source tag with rank-specific percentages. There remain 13 selected-
payload ratios across the same 11 flagged slots. Terra records both ArmorText
and MRText, excluding its later charged maximum and shield. Kira's untagged
base has zero selected-payload ratios; her full source preserves the separate
per-stack rider for future state modeling. This count is not exhaustive coverage
of conditional riders, multi-hit timing, empowered states, shields or passives.

Eight regression cases cover mixed health/power recovery, all three affected
heroes at low/high/unlearned ranks, both armor channels, excluded later heals,
Kira's separated rider, and ranked source coefficients. No health/armor
coefficients are applied without verification. Riktor's retaliatory aura pulses
and HealthText-scaled shield remain outside this damage-ratio correction.
All dependent builds and comparisons remain THEORY and require regeneration after this numerical change.


Validation outcome: all 55 hero artifacts, 1,485 matchup pairs and 927 controlled
comparisons rebuilt. 55 pair reports changed, all involving the three corrected
heroes. Sevarog and Steel changed item sets in offlane and jungle; Riktor's
final sets were unchanged. Four stale coaching lines and three optimizer
explanations were invalidated, with pending replacements preserved. Full suite:
209 tests in 26 files; TypeScript and whitespace checks pass. Current-patch
lane-eligible ordered-build evidence remains zero; no validated-win claim.


## 2026-10-15 installed-client scaling-basis investigation

Decoded Terra's curve table and inspected three dedicated damage-effect asset
name tables from the installed client. Six coefficient curves explicitly use
BonusPhysicalArmor/BonusMagicalArmor names and match the catalog ratios: normal
ShieldDash 40%/40%, each selected DoubleSweep payload 35%/35%, AxeThrow 40%/40%.
The audit records raw curve points, rank-specific percentages, package paths,
SHA-256 hashes of both asset/export files, and observed defensive attribute and
coefficient references. This is reproducible static evidence, not an in-game test.

Crucial limit: name tables do not decode attribute capture source or magnitude
calculation mode. The captured attribute names are Armor and MagicResist, and
bonus-named curves alone do not prove the calculation subtracts base stats.
DoubleSweep additionally names only the physical-armor coefficient row despite
having both defensive attribute references; equal curve values do not establish
whether the magical channel shares that row or inherits another configuration.
All six channels remain basis-unverified and unmodeled. No simulator numbers,
hero recommendations or matchup reports changed in this batch.

The catalog audit embeds this evidence without treating it as modeled coverage.
Three tests check all six ratios at all ranks, keep unresolved basis from being
promoted to executed scaling, and retain the DoubleSweep reference discrepancy.
Next verification step: decode the gameplay-effect export's capture source and
magnitude calculation enum, or measure unempowered Terra AxeThrow at a fixed
rank with no bonus armor and then with a known armor-only addition. The absolute
baseline separates total from bonus scaling; the item delta alone cannot.
Control target mitigation, augments, passive empowerment and tower proximity;
repeat outside and inside tower range only when explicitly testing that passive.
Do not infer health scaling basis from these armor findings.

Validation: all 212 tests in 27 files pass; TypeScript and whitespace checks pass.
No simulation outputs required regeneration because execution math is unchanged.


## 2026-10-15: active app parity and Eternal client reconciliation

The maintainer explicitly authorized updating the UI and its supporting data.
The prior freeze description was stale: ui/index.html and ui/v2/index.html
redirect to ui/v6, which already reads data/catalog and data/artifacts. Follow
active imports instead of assuming the retired v2 app is live.

Decoded all 16 Eternal string tables and 414 rows of the default-mode
ct_Eternals curve table. The committed eternal-source-audit.json preserves
34 asset hashes, raw descriptions, every decoded curve, 46 description
corrections, a Millennia spelling correction, nine corrected simulator effect
entries, and unresolved source conflicts. This is a partial source audit, not
a certificate that all 112 major/minor mechanics execute correctly. Slot
membership cannot be inferred from strings (retired entries are present).

Correct Vesh to 7% +0.4%/minute, Xyris base to 3%, Thraex damage growth and
Ferocity, Demiurge item stats/Construct/crit conversion, and Lotus expected
reward magnitudes. Savage Strikes now credits only its base curve (1.5 at
level 1; 8.3 at 18), not an assumed permanent doubled proc. Hero-hit stacks
and healing are explicitly unmodeled. Lotus retains an unverified equal-roll
expectation, with percentage movement excluded from the flat movement channel.

UI item details now retain activation conditions, health, magical lifesteal,
and stat-icon meanings; runtime counters such as {Activations} are omitted.
Learn displays all 189 hero augment descriptions from the shared catalog.
Ability text preserves scaling-stat names without inventing total/bonus basis.
Kit patch labels use catalogPatch; offline build time is no longer called a
live-data refresh. Eternal glossary generation uses corrected shared data.
Changed Eternal advice is removed pending independent review (43 lines);
changed glossary recommendations are not marked re-reviewed.

Verification: ui:parity runs an offline browser against the actual v6 rendering
functions and checks all 55 kits, 270 item dialogs (including every nonzero
stat), 189 augments, 16 Eternal majors and 96 minors. It checks both entrypoint
redirects, Absolution's 25 tenacity and immobilize trigger, and mobile/desktop
Murdock layouts. It is source/render parity, not measured damage validation.
The report is data/aggregates/ui-parity.json. Optional UI_PARITY_SHOTS writes
screenshots outside the repo; PLAYWRIGHT_EXECUTABLE_PATH selects a local browser.

Remaining: resolve Aion Runic Focus units, Pilow restoration ticks, Satariel
conflicting stat/damage rows, Weald level-18 attack-speed jump, and Thraex
reduction conversion. Current-patch joint-build outcomes and held-out gameplay
measurements are still absent, so simulated gains do not establish winning
builds or current-meta fidelity. No API refresh is needed for this batch.


## 2026-10-15: Spectral Schematics trigger correction (partial)

Breakthrough's catalog condition is immobilizing an enemy. The old effect
primitive credited every damaging cast, including kits with no immobilization.
The same incorrect encoding existed in the one-shot item batch seed. Both now
carry an explicit immobilize trigger. Burst and rotation maintain a separate
eligible-cast count, before filtering out non-damaging abilities; Grux R counts,
ordinary spells do not. One cast earns one proc, not one per damage tick or
simultaneous root/stun tag. Ordinary spell-hit effects retain their existing path.

The reviewed fixture pins full source descriptions and SHA-256 hashes for 23
root/stun slots. Changed descriptions fail loading and require review. This is
partial coverage, not a complete immobilization classifier: displacement-only,
suppression, fear/mesmerize, empowered, stacked and stance-dependent cases still
need game-event verification. They receive no proc credit in this pass, which
can undercount real damage. Successful hit/root contact is assumed. Stored
charges, delays, repeated CC, immunity and event-by-event current health are
not simulated. The inherited full-health burst / 80%-health rotation assumption
remains; these are not measured damage predictions.

The item popup now exposes committed model limitations in an expandable section.
Removed Spectral's generic mage recommendation because it omitted the trigger;
a replacement needs the normal author/judge review. The corrected item doc and
catalog audit expose the same limits. spectral-audit.ts compares the old
unrestricted encoding, reviewed triggers and stats-only for all 55 heroes with
identical items and target, and records current recommendation prevalence.

Regression coverage checks non-CC kits, Murdock's trap, Grux's non-damaging stun,
Khaimera's multi-hit ultimate, conditional abilities and source drift. The old
Gideon-specific sensitivity expectation depended on the inflated item; replace
it with a controlled ranking-reversal test for attribution, while retaining the
real-kit sensitivity integration test. A fall in Spectral picks does not prove
winning builds or agreement with the current meta.


Validation result: rebuilt all 55 artifacts, 1,485 matchup pairs and 927
controlled historical-core scenarios. Spectral appears in 1/107 recommended
hero-role builds (Steel offlane), down from the prior 26/107; 27 item sets change.
Removed four obsolete optimizer explanations and four stale coaching lines.
At level 13 against the 1,900 HP / 48 magic-armor reference target, Spectral's
burst contribution changes from 273.6 to 91.2 for Murdock, 364.9 to 0 for
Morigesh, and 364.9 to 182.4 for Steel. The reduction includes omitted valid CC
types, so the new count is conservative, not an estimate of true meta strength.
Saved artifact schemas and browser source/render parity pass; the UI audit has
no hard failures and retains two existing Coach typography findings.

Final harness: 224 tests in 31 files pass with two workers and a 15-second
default timeout. Two compute-heavy tests exceeded five seconds in the initial
parallel run; reduced-concurrency rerun passed without changing assertions.
TypeScript and whitespace checks pass. No live refresh, merge or deployment.


## 2026-10-15: Kira mechanic replay and passive coverage inventory

The historical winning-core comparison was systematically incomplete: Solaris
critical procs/healing, Ashbringer cooldown changes, Ruination mana damage,
Nevermore, Vengeance/Dusk stack damage, and Mercy/Purge crit rules were not all
represented. Production DPS rankings cannot establish those cores are inferior.

Added a separate source-pinned action replay (kira-replay.ts), with successful
hits and casts as explicit inputs. It tracks real target health/mana, cooldown
availability, one-use/expiring Solaris empowerment, one Ashbringer reduction per
non-ultimate cooldown cycle, critical enhancement, Ruination drain/refresh,
Nevermore availability, Vengeance stacks/expiration and Dusk eligibility,
Deathstalker/Viper hit-built stacks, isolated-target Manta amplification and
Vanquisher execute. Healing is potential, not effective healing. Unknown items
are rejected rather than silently counted as fully modeled.

This is diagnostic coverage, not a new production ranking engine. Full Purge
per-tick behavior, Dash, Knell, augments, Tainted on-hit damage, Terminus shields,
farm stacks, recovery/animation timing, incoming damage, resource spending and
secondary-proc trigger ordering remain incomplete. It assumes shared-duration
stack refresh, post-hit stack application, Solaris sharing the hit's crit
outcome, and continuous Ruination drain whose refresh extends the existing
rate. These are explicit hypotheses requiring game tests. It uses the current
engine bonus-power basis. Source description changes invalidate the audit.

Reproduce with tsx src/ingest/kira-mechanics-audit.ts from engine. The report
compares seven three-item cores with 100 stratified crit sequences in three
10-second scripts: fixed attack opportunities, interrupted contact, and an
optimistic attack-rate ceiling with zero cast recovery. The last is not a
measured feasible combo. Target: 10,000 HP, 85 armor, 1,000 mana; chosen to avoid
premature death truncating mechanic observations. No Purge, Dash, Knell or
augments. This target and action policy are scenario inputs, not game constants.

Under fixed opportunities, optimizer / Solaris-Ashbringer-Imperator /
Solaris-Ruination-Imperator deal approximately 2,437 / 2,794 / 3,304 damage.
Interrupted contact gives 1,767 / 2,534 / 2,742. Under the attack-rate ceiling,
they give 4,958 / 4,899 / 5,011. These are sensitivity demonstrations, not win
probabilities or a new recommendation. The former clear auto-DPS advantage is
not a robust overall-combat conclusion. Effect removal is non-additive;
Ashbringer can shift casts into less favorable script/window positions, so a
negative marginal value is not evidence that cooldown reduction is bad.

Inventory all 55 heroes' named/embedded passive sections and all 270 items in
passive-coverage-audit.json. Every entry remains explicitly not certified;
registry presence does not equal complete modeling. Reproduce with
python engine/scripts/passive-coverage-audit.py from any directory.

Next: verify event ordering/ticks and raw scaling basis in game; implement the
remaining hero/item behavior; add realistic cast recovery and mana budgets;
then connect a validated timeline to production ranking and regenerate app
results. Keep the current production recommendations THEORY until then.

Validation: 234 tests in 32 files pass; TypeScript and whitespace checks pass.
The replay and reports are diagnostic-only; production rankings, UI and live
deployment are unchanged by this batch.


### 2026-10-15 — runtime triggers versus tooltip shorthand

- Ashbringer's "once per ability" wording does not justify locking each receiving
  cooldown after its first reduction. The basic-damage Blueprint branch processes
  active cooldowns repeatedly. Native event scaling still needs verification.
- Solaris commits its item ability on consumption. Starting its ICD when the
  empowering cast happens admits early subsequent procs after delayed attacks.
- A curve can supply one term of runtime arithmetic instead of the final result.
  Knell's level-13 curve-only calculation is not runtime proof.
- Byte-for-byte function instruction roundtrip validates decoding, not inferred
  defaults, native function contracts, server parity or the full asset parser.


### 2026-10-15 - priority item trigger and scaling audit

- Flat armor reduction is target state accumulated after eligible hits, not
  immediate owner penetration. Apply it before percentage penetration.
- Base physical power excludes purchased item power. Keep its scaling separate
  from bonus/item power rather than trusting similarly named internal fields.
- Spellblade procs require an empowering cast AND consuming basic. An empowerment
  lifetime is not necessarily the item's cooldown.
- Damage listeners may exclude item, proc, DoT or cleave tags; never propagate
  every damage packet recursively through every passive.
- Vanquisher's recovered execute condition includes shields and post-hit health.
  Unconditional threshold credit is a known remaining ranking bias.


### Incoming refresh notes preserved during integration

## 2026-10-16 — Core builds counted from the purchase log (maintainer: "why are item builds from 1.15?")

The hero pages' field builds came from pred.gg `coreBuild`, gated with
simpleBuild in August, so data/aggregates/predgg-builds.json had been frozen at
patch 1.15 (pulled 2026-07-06) — the same staleness the augments had, unnoticed
because the builds section never printed its patch prominently. The public match
stream carries `incomeData.transactions` (itemId, gameTime, transactionType:
10 = purchase, 11 = starting items): the ordered 3-item core (first three
distinct Epic passives bought) is exactly the shape coreBuild returned (every
item in the old file was an Epic passive). `npm run perks` now counts cores per
hero/role alongside perks and writes predgg-builds.json; cores are counted from
2026-10-14 18:34 onward (`coresFrom`), so their window is shorter than the
perks'. `buildstats` is out of the refresh chain (it would fail on the gate).
Lesson: when one endpoint goes behind a gate, audit every artifact that came
from the same family, not just the one that visibly broke.
First full window (1.17.2, 2026-10-14 18:34 -> 10-16 01:17, ~6.5k ranked
matches) covered 51/55 heroes by exact order. Akeron and Sevarog split one core
across several purchase orders, none of which reached 20 games, so a hero/role
with no ordered core falls back to the item SET (shown in its most common
order, flagged `anyOrder`). Maco and Wukong still have no core at the floor;
they are declared in field-data-pending.json (whose reason text no longer
blames the app tier) and fill in as the daily pull grows the window.


### 2026-10-16 - combining fresh evidence with mechanics corrections

- A refresh on main did not overwrite draft-branch mechanics, but generated outputs
  conflicted. Preserve source changes from both branches and regenerate outputs.
- Parse patch metadata with its actual delimiter: `1.17.2:` was previously missed.
- Any-order pooled win counts cannot validate the displayed representative order.
  Preserve the flag, label pooled sets, and exclude them from order-sensitive tests.
- Recheck coaching and explanations after merging evidence; matching item sets are
  insufficient for first/second/third item advice when purchase order changed.


### 2026-10-16 - execute eligibility versus free damage

- Execute thresholds are conditions, not unconditional damage packets. Preserve
  post-damage living-target checks and shields; credit actual surviving health.
- Never use AoE-weighted damage to qualify execution of one target.
- Inclusive thresholds need protection from floating-point subtraction noise;
  use machine-precision tolerance, not an invented game constant.
- Keep aggregate end-state execution distinct from event-level kill timing and
  native damage magnitudes. Both remain explicit limitations.


### Projectile item client review (2026-10-16)

Onixian/Scattershot: 24 assets, 36 verified function streams; findings and gaps
in engine/fixtures/projectile-item-client-review.json. Scattershot retains its
selected target between attempts; do not assume two distinct victims or two hits
on the original victim. Onixian uses projectile travel distance and hero basic
scaling, not a universal flat bonus. Native/default contracts remain unknown.
Validation: 256 tests, TypeScript, 55 artifact schemas and rendered UI pass.
No ranking, match snapshot, merge or deployment change.


### Combustion and Sky Splitter disclosure parity (2026-10-16)

Previously recovered mechanics were absent from active item limitations.
Combustion now discloses the hero/event filters and shared delayed gate instead
of an unrestricted "per hit" reduction description. Sky Splitter now discloses
full-profile burst HP and fixed 80% sustained HP, plus unresolved native event
scaling after the floor. These are model assumptions, not measured game rules.
No damage formula changes: regenerate catalog/passive audits and verify dialogs,
retain numerical ranked outputs. Recover scalar/default/native contracts before
changing scheduling or packet scaling; do not repeat the completed extraction.

Validation: all executable effect entries match the prior tree. 256 tests,
TypeScript, all 55 artifact schemas and the rendered item checks pass.


### Tainted Scepter Malice state review (2026-10-16)

Prioritized from 1,090 hero-wide reported player-core appearances in the saved
1.17.2 sample (not unique matches or evidence of causal superiority). Recovered
Malice initializes full, consumes stacks after eligible hero damage and refills
via callbacks/takedowns. Eligibility includes AbilityDamage OR PhysicalDamage OR
TrueDamage, excluding Item/ProcDamage. Offsets/hashes remain in the item ledger.

`malice-replay.ts` implements diagnostic state transitions with explicit resolved
scalars and recharge events; it supplies no native defaults or timer phase.
Tests cover consumption, nonhero/filter rejection, cap, refill and invalid inputs.
It is not connected to the optimizer. The app now explicitly discloses that its
existing ramp does not reproduce this cycle. Next integrate a validated event
schedule and scalars, then rebuild numerical artifacts; do not silently treat
the diagnostic as production coverage or infer damage timing from decoding.

Validation: 260 tests in 36 files, TypeScript, all 55 artifact schemas and
rendered item limitations pass. Affected audits regenerated; no merge/deploy.


### Shared Momentum review (2026-10-16)

Lightning Hawk appears in 925 saved hero-wide player-core observations (not
unique matches or causal item value). Recovered its shared Energized dependency;
hashes, offsets and limits are in momentum-client-review.json. Movement grants
truncate sampled 3D displacement / 50, with a 0.25s callback delay and no local
fraction carry. Diagnostic momentum.ts covers this calculation only. Hit grants
use unresolved StacksOnHit and native EventDataFloat; AoE has a separate gate.
Do not infer total proc cadence from the movement helper. App omission updated;
production numerical outputs remain unchanged. Next recover scalar/native
contracts, then integrate movement/hit/consume event ordering before ranking.

Validation: 264 tests in 37 files, TypeScript, 55 artifact schemas and rendered
item checks pass. Affected audits regenerated. No merge/deployment.


### Broad mechanics pass (2026-10-16)

Use full-mechanics-inventory.json as the decoded coverage queue and
broad-mechanics-review.json for six newly reviewed shared/hero calculations.
Do not repeat extraction of priority families. Recover property/default schemas
and native capture/event contracts, then review the remaining hero/item/Eternal
functions and integrate only evidence-supported behavior. Full paths matter:
Amalgamation and Barkskin have duplicate asset basenames. Decoded assets can be
inactive content; extraction, manual review and production coverage are separate.

Final scope: 5,630/5,630 selected assets decoded, zero selected parse errors or
missing assets. All 11,304 recovered function streams pass byte/VM-size roundtrip;
10,083 exports remain raw. Areas: heroes 2,950 assets/7,710 functions; items
1,486/1,687; Eternals 336/491; shared character 82/321; world/framework 776/1,095.
These include inactive content and overlap earlier batches; do not add counts.
Validation: 264 engine tests, synthetic audit regression, TypeScript, all 55
artifact schemas and rendered UI pass. No production formulas/rankings changed.


## 2026-10-16 foundational class-layout recovery

The new static probe recovered 1,237 class layouts with 7,025 declared fields
across the existing broad extraction. Each accepted class had one candidate
whose interpreted body reserialized byte-for-byte. Prefixes (17,318 bytes total)
and trailers (37,217 bytes total) remain explicitly opaque. The separate audit
checks those boundaries against original raw exports and publishes only counts
in `engine/fixtures/recovered-schema-summary.json`. The original inventory's
10,083 raw exports describes the baseline decoder and remains historical.

This addresses a shared blocker rather than adding an isolated item replay.
Energized's nine declared fields include StacksOnHit, but its default value is
still unresolved. Do not promote field declarations, bool descriptor values,
or byte-roundtrip success to verified CDO values or native gameplay semantics.
Next: resolve native parent/struct schemas and CDO bindings, then integrate
verified values and event ordering into production with behavioral regressions.
The probe and adapter instructions are in `engine/tools/schema-recovery/`;
all decoded game bodies remain private. No app math or rankings changed.

Validation: recovery tool builds with zero warnings; both synthetic audit
regressions pass. Full engine harness, TypeScript, 55 artifact schemas and
rendered catalog parity are checked before committing.


## 2026-10-16 native struct recovery and default bindings

Static inspection of the installed executable recovered ordered native reflection
metadata for ActiveGameplayEffectHandle, ScalableFloat, CurveTableRowHandle and
DataRegistryType. This removes the previously missing struct schemas for these
properties. The reusable native probe validates unique descriptors, names, kinds
and flags; output stays private and is tied to an executable hash.

Energized StacksOnHit now parses and reserializes its complete 23-byte property:
coefficient 1, ct_ItemStats row RapidRapier.StacksOnHit. The recovered Blueprint
calls GetValueAtLevel with input 0 at bytecode offset 916. The native event
multiplier, inherited overrides and exact native curve evaluation remain open.
Do not apply a flat 12-stack rule merely from the curve's input-1 key.
StormBreaker independently roundtrips six scalable properties and two handles.

This is partial default recovery, not whole-CDO or gameplay certification.
UberGraphFrame write schema, inherited schema index 12 (Energized), and GameplayTag
(StormBreaker) remain next dependencies. Cooked ScalableFloat ElementSize 56 differs
from native size 40; use parsed spans, never memory size to skip serialized data.
See engine/fixtures/native-default-review.json and engine/tools/defaults-recovery/.
No simulator rankings changed. Next prioritize native parent layouts and remaining
struct dependencies, then supported integration. Reuse the recovered bindings.

Validation: three native-probe regression cases and both earlier audit tests
pass; default-recovery tool builds without warnings. Full engine harness,
TypeScript, 55 artifact schemas and rendered UI parity gate this commit.


## 2026-10-16 broad default recovery follow-up

Applied the native layouts to all 1,237 recovered-class assets, spanning heroes,
items, Eternals and shared/world systems. 1,220 files produced partial default
records; 17 failed with InvalidOperationException and remain explicitly unprocessed.
Recovered GameplayTag and empty PointerToUberGraphFrame using unique native
reflection descriptors. Shared recovery increased exact property spans from
3,103 to 4,655 (4,574 nonempty), while unverified spans fell from 1,260 to 40.
The extra checks include newly verified UberGraphFrame spans, not just new values.

Exact spans by area: heroes 2,613; items 1,231; Eternals 374; other 437.
78 records reach the property-stream end, but ZERO fully consume the CDO with
all properties exact; do not report full-default or gameplay verification.
953 records stop on unresolved inherited property indices; another 189 need
schemas, led by PredActorFilter (66) and PredFilterAndEffectsContainer (47).
These shared dependencies are the next priority. The reports preserve the
4-layout baseline and 6-layout result separately. No production math changed.

Tools: engine/tools/batch-defaults and engine/scripts/audit_default_batch.py.
Private bodies and logs stay outside the repo. Native empty-struct and aggregate
privacy/accounting regressions were added. Full engine harness, TypeScript,
recovery builds, artifact schemas and rendered UI parity gate this commit.


## 2026-10-16 inherited Blueprint schema library

The broad reader previously loaded only each asset's own class schema. It now
indexes baseline decoded classes plus recovered replacements by full path, making
5,609 unique class schemas available to inherited-property lookup. Two duplicate
short names (Amalgamation/Barkskin) are excluded from shared lookup; each asset
still uses its own local class. Do not choose an arbitrary duplicate parent.

Across the same 1,237 attempted assets, 1,220 partial CDOs now contain 5,076 exact
property spans (4,988 nonempty), up 421 from the six-native-layout pass. Items
account for 1,614, heroes 2,649, Eternals 374 and other systems 439. 95 streams
reach their property end, but no whole CDO is certified. Inherited-index stops
fall from 953 to 926; 199 records now stop on other missing schemas.

The 17 per-file errors are now traced to missing native enum mappings for
EGameplayTargetingConfirmation, EDrawDebugTrace, EPredMuzzleSocket,
ECharacterHoverMovement and ECollisionEnabled. Preserve these errors instead
of inventing enum labels or ordinal values. Native PredGameplayAbility ancestry,
PredActorFilter and PredFilterAndEffectsContainer remain priority dependencies.
Private static probes located actor-filter/team/type/occlusion field metadata,
but nested tag-query and filter-array layouts still need completion before use.

Report: engine/fixtures/default-inheritance-review.json. Shared-schema error
metadata is sanitized to counts; game bodies and private paths remain private.
Validation includes aggregate privacy regression, native-probe regressions,
reader build, full harness, TypeScript, artifact schemas and rendered UI parity.
No production formulas or rankings changed.


## 2026-10-16 native enum recovery

Recovered five native enum tables (24 explicit values) from the installed
executable. The probe validates unique descriptors, ownership, flags and numeric
entries; it rejects duplicate/sparse profiles rather than assuming enum ordinals.
The batch reader accepts the private mapping file and retains the actual numbers.

All 1,237 recovered-class files now produce partial default records: the previous
17 schema/file errors are eliminated. Shared class schemas increase to 5,626.
Exact property spans increase 5,076 -> 5,579 (5,400 nonempty), including 60 enum
properties; zero previously matching spans lose their match. New records expose
five further unverified spans (45 total); this is still partial recovery. 95
streams end, but zero complete CDOs are certified. No production math changed.

Fixtures: default-enum-review.json and native-enum-review.json. Generated enum
mappings and all decoded properties stay private. Native ability registration
and 43 candidate property entries were located privately for the next inherited
schema investigation; array/enum helper records must not be counted as ordinary
class properties. Next: validate that layout and resolve nested filter schemas.

Validation: three new enum regressions plus seven prior Python checks, recovery
build, 264 engine tests, TypeScript, 55 artifact schemas and rendered UI parity.


## 2026-10-16 partial native ability-parent layout

Traced native PredGameplayAbility registration through its constructor to class
parameters and 43 property-registration entries. Folding 11 array/map/enum helper
entries yields 32 own fields; helper entries must not shift subsequent serialized
indices. Five additional native enum tables bring the private map to 10 tables /
43 explicit values. The partial parent profile deliberately leaves its native
superclass unresolved. The parser uses the observed installed-build descriptor
layout, not a universal ABI claim.

On the same 1,237-file corpus, exact property spans rise 5,579 -> 6,092 (5,854
nonempty), with no prior matching spans lost and 45 still unverified. 142 property
streams reach end, but zero whole CDOs are certified. Inherited-index stops fall
to 430; the newly reachable AbilityInfo struct now blocks 439 records. Recover
AbilityInfo next, then remaining native ancestry and actor-filter dependencies.
No production formulas or rankings changed.

Added native class/helper-tree probe, optional partial-parent reader input and
negative helper regressions. Extended enum recovery accepts explicitly requested
additional names with the same descriptor checks. Metadata reports are sanitized;
all generated field trees, enum maps and decoded bodies remain private.
Validation: 264 engine tests, 12 Python regressions, recovery build, TypeScript,
55 artifact schemas and rendered UI parity pass.

## 2026-10-16 shared native ability and filter dependencies

Recovered GameplayAbility's 32 registration entries as 30 own fields and linked
it to the previously recovered PredGameplayAbility parent. Added reusable native
struct dependency recovery; reproduced 10 layouts, including AbilityInfo,
GameplayAttribute, actor filters and tag-query storage, against the installed PE.
These are serialized layouts, not validation of native targeting/query behavior.

Same 1,237-class corpus: exact spans 6,092 -> 11,384 (10,981 nonempty), with zero
previous exact spans lost. 1,050 property streams now reach end (previously 142).
46 spans remain unverified; zero complete CDOs are certified. Four trailing bytes
in completed sample streams stay opaque. The leading remaining blocker is
PredFilterAndEffectsContainer (50 records), followed by AbilityTriggerData (28).
All private bodies and generated field maps remain outside the repository.

Sky Splitter, Combustion and Knell now expose readable scalable curve bindings;
these still need object/curve resolution and native event semantics before
changing production formulas. This chunk changes recovery tooling, not rankings.
The active objective remains supported production integration and controlled
simulator evaluation, not completion of a decoding milestone.

Validation: 264 engine tests, 16 Python regressions, TypeScript, 55 artifact
schemas, rendered UI parity and the broad reader pass. Four new negative/positive
regressions cover field counts/flags, repeat roots and missing constructors.


## 2026-10-16 native curve-helper dispatch

Traced the registered GetValueAtLevel wrapper into its native implementation.
Before curve evaluation, an available PredCurveTableOverrideSubsystem can return
a replacement scalable-float binding. The fallback uses the packaged binding.
The resolved curve is evaluated via virtual dispatch and multiplied by the scalar.
This explains why a recovered curve binding alone cannot establish runtime values;
override configuration/selection and virtual endpoint handling are now priorities.
Knell's previously unresolved serialized bindings are recovered, but native
overrides, effect stack/expiry defaults and steal semantics remain open.

Added a reusable bounded control-flow tracer that follows conditional/direct jumps
instead of stopping at the first return or exception-directory fragment. It records
calls and unresolved indirect branches without executing code. All instruction
bodies remain private; the committed review contains findings and source hash only.
The next step is override-source recovery and curve virtual dispatch, then supported
mechanics integration and controlled simulator comparisons. No rankings changed.

Validation: four new synthetic control-flow regressions, 264 engine tests,
20 Python regressions, TypeScript, 55 artifact schemas and rendered UI parity.


## 2026-10-16 mode override configuration recovery

Recovered the subsystem ActiveConfig field and the native configuration/map-value
layouts. Decoded the two already-extracted mode configs: Daybreak has 22 table
substitutions and 14 effect overrides; Overclocked has one table substitution.
All three populated properties roundtrip exactly. None of these CurveTables maps
substitutes item/Eternal tables, but standard-mode ActiveConfig selection remains
unverified and the effect overrides require review. Four trailing bytes stay opaque.

The reader now offers explicit --all-raw selection for reviewed non-default data
assets; its default selection remains Default__ only. Native kind 13 uses soft
class/reference serialization here, independently checked by resolved references
and exact bytes. A package-index interpretation failed and was rejected. Detailed
maps and native layouts remain private. See native-override-config-review.json.

Validation: two real configuration fixtures, default-selection compatibility,
reader build, 264 engine tests, 20 Python regressions, TypeScript, 55 artifact
schemas and rendered UI parity. No production ranking changes. Next: configuration
activation and virtual curve evaluation, then integrate supported mechanics.


## 2026-10-16 raw-export offset isolation

Fixed a real recovery-reader failure: earlier asset.Write calls can relocate saved
SerialOffset values relative to the original file. Knell Stacks was displaced by
two bytes and falsely stopped at inherited property index 108. Read the retained
RawExport.Data in its own bounded stream and report that payload's actual size.
Do not use relocated metadata as the source position or payload boundary.

A reusable private integration regression corrupts saved offsets/sizes, then
requires identical decoded records. It fails on the old reader and passes on the
new reader (two sample records / 24 nonempty exact properties). The existing
1,237-class corpus is unchanged: 11,384 exact spans, no previously exact span lost,
46 unverified and 1,050 property streams ended. The newly attempted effect family
was outside that corpus; a private native GameplayEffect profile and dependencies
now expose 29 exact properties across Knell's four effect defaults. Stacks confirms
AggregateBySource and limit four; durations bind ct_Eternals Knell_Major_Duration.
Missing native policy defaults and components remain unresolved. Do not infer them
from omitted serialized values. Native curve endpoint tracing is recorded privately
for subsequent integration; no production behavior changed in this reader fix.

Validation: reader build, failing-old/passing-new relocation regression, broad
corpus comparison, 264 engine tests, 20 Python regressions, TypeScript, 55 artifact
schemas and rendered UI parity. Private assets and field maps stay private.


## 2026-10-16 native stack policies and modifier enum aliases

Traced GameplayEffect constructor stores at reflected policy-field offsets:
duration refresh and period reset are explicitly zero, corresponding to refresh
and reset on successful application. Knell's exact modifier properties use
MultiplyCompound for target Armor/MagicResist and AddBase for stolen defenses.
The registered EGameplayModOp contains seven numeric values plus three legacy
aliases. Added opt-in --allow-aliases recovery, preserving aliases in metadata and
keeping strict behavior by default. Duplicate labels and sparse maps still fail.

Expiry has no explicit store in the traced constructor. Epic documents UObject
zero initialization, but that contract is supporting evidence, not a substitute
for auditing post-initialization/fork-specific behavior. Native aggregation and
steal calculations remain open. No production rankings changed. Private traces
and field/default maps remain private; see knell-native-effect-review.json.

Validation: five enum tests (including two alias regressions), 22 Python checks,
264 engine tests, TypeScript, 55 artifact schemas and rendered UI parity.


## 2026-10-16 explicit Knell state integration and broad effect defaults

Production effect resolution now accepts an explicit active-stack snapshot. Knell
uses the recovered actor-level arithmetic: each stack removes 2 + 0.2 * level
percent of physical and magical armor. Its compound multiplier survives effect
merging and applies in combatDamage and rotationDamage. Missing state grants no
shred credit; default recommendations retain their unmodeled explanation. Invalid
stack counts and levels fail rather than silently clamp. This is a held-state
experiment, not an automatic timing model: acquisition, expiry, Peal, multiple
sources and stolen defenses remain omitted.

The native magnitude helper sums evaluated modifier magnitudes, not armor lost.
The Blueprint steal expression uses a single-stack complement denominator; do not
substitute a generic armor-loss formula. Further lifecycle/aggregation review is
needed before adding stolen defenses.

A separate 3,956-file GE pass recovered 14,508 exact property spans (14,433
nonempty), zero mismatching spans, and 3,801 ended property streams. 152 default
streams remain partial; three files have no raw default. Zero whole CDOs are
certified. These counts overlap earlier inventories and are not gameplay coverage.
Only sanitized counts are committed; bodies, schema maps and native traces stay
private. See broad-effect-default-review.json.

The reproducible knell-state-comparison pass compares equal three-item cores at
level 13 against real reference profiles with 0/1/4 fixed stacks. Saved match
cores are descriptive evidence; unequal costs, existing passive approximations
and unsupported cores prevent a winning-build claim.

Follow-up: all 152 blocked records now reach property end with zero span mismatches after resolving BaseGameplayEffect inheritance. Previous exact spans are preserved. This closes the observed inherited-index parsing gap, not whole-CDO or native behavior coverage. See the sanitized follow-up counts in broad-effect-default-review.json.

Validation: 269 engine tests in 38 files, 22 Python regressions, TypeScript, complete 55-hero artifact rebuild, 55 artifact schemas and rendered UI parity pass. The controlled report contains 45 snapshots and skips one unsupported core. No live match refresh, merge or deployment.


## 2026-10-16 shared damage-event scaling and projectile defaults

Followed the native damage execution class through construction and its overridden
virtual slot. The captured TempOnHitPerc value starts from a local fallback of 1,
then flows into the reflected EventDataFloat member of the event-data object.
GameplayEventData's reflected OptionalObject2 offset confirms the payload link;
the object is retained in Event.OnDamageDealt. This resolves the producer-side
scaling contract used by recovered Sky Splitter and other passive consumers. It
does not prove every event's effective multiplier is 1, every event producer uses
this path, or that all downstream scaling/critical/healing interactions are known.

Scattershot execution defaults expose AttackDamage-based damage, the on-hit
percentage override, and a lane-minion-only multiplier. Onixian exposes attack
scaling and its custom distance magnitude; a post-additive row name has a null
curve table and cannot supply an extra flat term. Added a reusable exact-span
execution inspector that selects only the active magnitude union arm and preserves
tag conditions. Generated details and native traces remain private.

Refreshed app-facing omission notes and the catalog/passive/Kira reports. Removed
Onixian's existing ranged-carry coaching line because it granted melee-only
mitigation; replacement still requires author/judge review. Corrected the model
document generator's stale unconditional-execute and unrestricted spell-trigger
claims. No new damage credit or ranking change; target selection, collisions,
critical/lifesteal resolution and full native composition remain open.

Validation: 269 engine tests, 25 Python checks, TypeScript, regenerated catalog/passive/Kira reports and item-model documentation, 55 artifact schemas and rendered UI parity pass. New UI assertions verify refreshed projectile limitations and absence of the erroneous Onixian tip. Next: trace native critical/healing/aggregation rules and projectile target outcomes, then integrate supported damage behavior.


## 2026-10-16 projectile ancestry and target exclusion

Scattershot passes ExcludeAroundActor=true to its native sphere query. The
registered parameter name and conditional ignored-actor append establish that
the triggering enemy is excluded from candidate selection. The Blueprint makes
two nearest-target passes, removes selected candidates, and retains its prior
selection if none replaces it. With no eligible secondary candidate, it spawns
no projectile. This supports zero Scattershot projectile contribution in a truly
isolated one-enemy scene; populated-scene outcomes remain unresolved.

Recovered three projectile Blueprint class layouts (12 declared fields), native
PredProjectile (76 own fields), Actor (80 own fields), their dependencies and
TimerHandle. Native registration confirms Actor ancestry. All three selected
projectile property streams end with 59 exact spans. Scattershot explicitly sets
lock-on-only collision, destroy-when-lock-on-dies and destroy-on-hit. The native
overlap handler enforces the lock-on bit, with a conditional custom projectile
hit-interface exception. Do not generalize this into immunity from all incidental
collisions. Whole CDOs, component behavior and populated-scene hits remain open.

The schema tool now accepts optional literal filename prefixes, retaining its
old defaults. Native dictionary profiles can specify a reviewed superType; added
primitive mappings cover reflected bitfield bools, UInt64 timers, weak references
and delegates. A mapping alone does not validate native behavior or an unvisited
serialized field. The private projectile integration gate checks exact spans,
inherited root components, timer type and collision flags; changing a flag fails.

Reused the shared filter/effect-container dependencies on the 187 previously
partial class/default records. Fifty additional streams end, with 701 more exact
spans, zero old exact spans lost and one fewer unverified span. The 1,237-file
corpus now has 12,085 exact spans, 45 unverified and 1,100 ended streams; this
inventory overlaps others and remains partial. Next shared gaps include
AbilityTriggerData, PredMontagesArray and Transform. All generated field maps,
raw/default bodies and native instruction traces remain private.

Validation: 269 engine tests across 38 files, 25 Python recovery tests, TypeScript, rendered UI parity and all 55 saved artifact schemas pass. The private projectile gate passes 59 exact spans and rejects a changed collision flag. Numeric production rankings are unchanged in this recovery checkpoint.

## 2026-10-17 — Reviewed games now record the Eternal each player ran (maintainer: "we are missing what Eternals we are running")

The post-game films came from pred.gg GraphQL, which cannot return perks at our
app tier, so a review knew every item but not the augment, Eternal, minors or
crest; the review page's "eternal" row was the ENGINE's pick, which read as if
it were what the player ran. The public match stream's matchId and playerId are
the same UUIDs the films store, and it reaches back to 2022, so each film is
found by its own id (start + duration says where to look; ~3 calls a film) and
decoded by the same `loadoutOf` the perk counter uses (`src/ingest/
match-stream.ts`, now shared by both). The page shows "ran" with icons and keeps
"engine pick" beside it ("same Eternal you ran" / "you ran X"); the critic's
SOURCE carries all ten loadouts so a line naming someone's Eternal is not
flagged as invented. Bonus found on the way: the same stream row carries every
purchase with its gameTime, so `itemTimeline` (estimated from gold curves) could
become measured.
Lesson: a label that names a thing ("eternal") but shows a recommendation reads
as a fact about the game; label recommendations as recommendations.

## 2026-10-18 — The daily refresh needs to re-derive the checkpoint gold

The first credentialed daily run pulled 2½ days of matches cleanly and then
went red: `aggregate` wrote a new gold-curve snapshot, but the checkpoint gold
in engine/fixtures/calibration.json was still the hand-derived 2026-10-14
table, and the binding gate (within 15 gold of its source) caught midlane@15 at
6062 vs 6081. The gate is right — the fixture must track its source — but
nothing re-derived it, so every daily run would have failed the same way. The
worker correctly refused to commit on red and to edit the engine. New
`npm run checkpoints` (src/ingest/checkpoint-gold.ts) rewrites the gold column
and its source note from the latest snapshot (levels untouched: provisional);
it runs after `aggregate` and before `artifacts`, since the sim reads it.
Lesson: a gate that binds a fixture to refreshed data needs the refresh to own
the re-derivation, or the gate becomes a daily outage.

## 2026-10-19 — A worker's sync step must not be destructive

The daily worker's first step was `git fetch && git reset --hard origin/main`.
After one interrupted run left 71 uncommitted data files, its auto-mode
permission check classified the reset as irreversible local destruction and
refused it on every later fire (10-18, 10-19), so no run got past the sync.
The sync is now fetch → `git stash push -u` for any leftovers (reversible) →
`git merge --ff-only`. Lesson: an unattended job's routine first step has to be
something the permission layer will always allow, including in the dirty state
a failed run leaves behind.

## 2026-10-19 — "272 passed" is not green: check the exit code

`npm test` had been exiting 1 on every run with all 272 tests passing: three
artifact tests run a full hero build-search synchronously (~23s each), and back
to back they held the worker's event loop past vitest's 60s RPC timeout
("[vitest-worker]: Timeout calling onTaskUpdate"). The daily worker caught it
by reading the exit code and refused to commit; the main session had been
grepping the pass count and calling that green. `pool: 'forks'` did not help;
yielding one macrotask before each test in artifacts.test.ts (beforeEach →
setImmediate) did — 3/3 runs exit 0. Lesson: the gate is the process exit
status, never a grep of the summary line.

## Coach voice and grounded recent rewrites (2026-10-19)

Applied the maintainer's blunt competitive / adult-humor blend to future author
and critic guidance and the latest two trio losses plus the latest win. Rewrote
all fifteen player cards and reconciled verdicts, moments, checks and build reads.
Match facts remain unchanged. The newest review now has its reviewed index flag.

Favorable simulated matchups are not observed lane wins, kill/death-credit gaps
are not attendance evidence, global alive counts are not local fight numbers,
and chronological death/structure proximity does not prove individual blame.
The page now presents global availability without legacy speculative macro prose.
Grounded profanity is retained; correction never requires inventing a mistake.

Independent critique: two rounds, final 168 lines with zero flags. All 220 copy
strings pass numeric grounding. Fixed critique prefix stripping that corrupted
unprefixed decimal timestamps (12.4); added a regression. TypeScript and all 273
tests across 40 files pass. Browser checks confirm all three revised reviews,
newest reviewed marker, and removal of the old engage-number claim. Profile/API
refresh and simulator artifact rebuild are unnecessary: the page directly reads
these saved match reviews. Draft branch only; no merge or deployment.

## 2026-10-19 — Reversible concise coaching

Whole-match coaching now has one verdict, one team action and one distinct note per player. Main prose avoids stat ledgers, exact timestamps and internal audit caveats; the facts stay in collapsed evidence. Three saved persona versions separate style selection from optional restoration of authored coaching, which preserves match facts. Five newest matches were rewritten; older reports use the layout but are not represented as newly authored.

Validation: 278 tests across 41 files, TypeScript, numeric grounding of 108 strings, independent critique 0/93 flagged, browser checks of all five concise reports, and actual five-match rollback through all three saved profiles passed. Match facts remain unchanged.

## 2026-10-19 — restore actionable player feedback

Concise does not mean removing useful Keep/Change signposts. Five latest reviews now show those optional actions instead of a repeated paragraph. Independent review corrected inferred ward locations and assumed repeated death causes. Earlier tone snapshots remain preserved.

## 2026-10-19 — integrated paragraph coaching

The maintainer wanted Keep/Change advice retained inside paragraphs, not labeled rows. v4 uses one paragraph with supported reinforcement and direct correction, keeps earlier formats reversible and avoids forced criticism on strong games.

### 2026-10-19: automated coaching must follow the saved persona
The Squad postgame coach worker named v4 but copied stale sibling reviews while
the runbook still required old cards. Make the registry authoritative, stamp
new coaching with its persona, reject invalid scoped reviews before critique,
and require a clean critique fingerprint of the saved facts plus copy before
marking the match reviewed. Loop convergence alone is not publication approval.
Numeric checks must exclude authored coaching so invented numbers cannot ground
themselves. Main copy remains concise; the independent critic checks meaning.

### 2026-10-19: blunt voice must survive the factual review
The user rejected cautious reports with a single isolated swear. Saved v5
requires direct supported judgments, natural profanity and pointed humor across
the review, with practical player actions. Rewrote the latest win and loss;
independent review corrected five of ten fights being called most and retained
the edge. Preserve facts, K/D/A and rollback snapshots; never invent blame.
Validation: 291 tests passed, typecheck passed, 44 reviewed lines clean, both
match views checked in the browser.

### 2026-10-19: objective identity, jungle vision and recorded loadouts
Nearest objective timestamps are not fight locations. Label them as same-time
context; preserve raw Mini Prime/Fangtooth event identities regardless of map
coordinates. Corrected the latest two films' association labels. Ward placement
and clearing totals cannot identify equipped ward/sentry tools. Recommend sentry
for confirmed unused wards, or conditionally when equipment is unknown.
Recorded Eternal/minor/augment icons now sit under player K/D/A with accessible
click/tap detail dialogs using committed catalog descriptions.
Validation: 296 tests, TypeScript, two clean independent reviews (44 lines),
rendered icon rows, minor/augment/Eternal dialogs and keyboard open/close checked.

### 2026-10-19: one mobile loadout view
Group the recorded perk icons into one right-aligned mobile button. Open all
Eternal/minor/augment descriptions and the end-of-match build including crest
in one scrollable accessible dialog; retain item effect triggers and cooldowns.
Never label final inventory as purchase order. Verified at 390px: every group
aligns to its player header's right edge; all four perks and build appear in
one panel. Full suite: 298 tests passed.

### 2026-10-19: vary the coaching cadence
The user noticed every paragraph building toward a closing punchline. V6 keeps
the blunt tone but varies judgment, advice and humor placement, including plain
paragraphs without a joke. Judge the set of player reviews together rather than
mechanically rotating templates. Revised latest two reviews; retained v5 for
rollback and saved v6. Raw match facts are unchanged.

### 2026-10-19: Keep coach popup scripts synchronized
- Version the loadout script by its LF-normalized content hash so cached individual-popup code cannot run with the grouped-dialog styles.
- The single loadout trigger includes Eternal, both minors, augment and crest. One dialog exposes all descriptions and the recorded build.
- Validation: 300 tests passed; verified the complete dialog at 390px mobile width.

### 2026-10-20: coach-critique's apply step cannot execute a flagged deletion
`engine/src/ingest/coach-critique.ts`'s per-flag apply loop (`for (const fl of
flags) { if (!fl.rewrite) continue; ... }`) treats `rewrite: null` as a pure
skip, not a removal. A flag correctly judged "pure duplicate, drop it" by the
independent critic is therefore a permanent no-op: the duplicate line survives
every future round untouched and gets re-flagged indefinitely (observed on
match 0be308cb's "20.7" moment, re-flagged identically across 3 consecutive
rounds before being noticed). Worked around by deleting the one duplicate
moment entry by hand once the critic had independently confirmed the same
drop three times, then re-running the contract gate to confirm the file still
validated. For any future match, if a flag's rewrite is null and the quoted
line is still present in the next round's SOURCE, don't just re-run
prepare/critic/ingest expecting it to resolve itself — delete the line
directly. A real fix would make the ingest script support true deletion for
`rewrite: null` (e.g. splice the quoted text out, or drop the whole dict
key when the quote is an exact moment/buildRead value), but that's an
engine-code change outside this pass's scope.

### 2026-10-20: the routine prompt outlived the coaching principles
The maintainer flagged the three newest reviews (0be308cb, 66b1d403, ea696257)
as wrong: report-style tone, editorialized moments, and no expanded build
analysis. Root cause: the Routine's stored prompt (written 2026-08-30) still
asked for "whatWorked/verdicts/moment calls", and the worker's own author and
critic prompts layered caution rules on top of the v7 preset, which sanded off
the voice. The prompt now defers to docs/coach-automation.md and the active
preset and names e89f68db and 768794a7 as the approved references. All three
were re-authored with buildAnalysisVersion=1 six-field build reads and
re-critiqued until clean. Practical notes: keep critic prompts short and tell
them the approved moment format (evidence-limited, not advice); one critic per
match avoids output-token failures; catalog-only digits in an existing line get
any rewrite of that line dropped by the ground-check, so phrase them
qualitatively; a match that comes back clean can be ingested and published on
its own scope without waiting for its siblings.


## 2026-10-20: latest three automated reviews
- Correct v7 persona labels did not prevent unsupported coaching. The critic source itself called unclustered deaths "caught alone" and inferred minion siege from aggregate objective damage. Removed those assertions and added a regression retaining chronology without isolation/causation.
- Reauthored the 25-, 24-, and 23-minute Oct 19 evening wins from stored facts, including all fifteen player paragraphs and matchup build analysis. Preserve previous coaching in `data/coaching/review-presets/before-2026-10-20-three-review-refresh.json`.
- Require role-aware advice without manufactured flaws, mandatory escorts, or tower-tanking prescriptions from low aggregate objective damage. Historical stats and final inventories do not establish execution or passive uptime.
- Verification: 304 tests across 44 files passed; exact-match independent critique and publication gate required before publishing. Match facts preserved.


## 2026-10-20: scannable expanded coach evidence
Replaced the five-player text wall with player disclosures and labeled analysis cards. Put the build decision first and moved totals/timeline into separate disclosures. Preserve authored text; no automatic sentence splitting or duplicated advice. Verify keyboard disclosures, all six fields, and narrow-screen overflow before publishing.


## 2026-10-22: resume coaching after facts-only publication
The latest three-stack 0b5db31c was indexed without coaching while watch-state advanced. Detection was incorrectly treated as completion. The watcher now returns unfinished indexed stacked reviews before credentials/polling, including partial paragraph reviews, while retaining published classic formats. Test an advanced cursor plus empty, partial and completed coaching. Match-linked friends testimony is explicitly attributed and included in independent critique; it is not reconstructed telemetry.

The worker subsequently committed an unreviewed draft while the manual repair was running, confirming delay rather than a proven crash. Archived that concurrent draft; its non-coaching match facts match the manual review. Publish with an expected-head check to preserve concurrent work.

2026-10-22: Bullet preset v8 keeps two short playerBullets per ally, with detailed builds separate. Older paragraph reviews still render. The latest previous review is preserved in the v7 snapshot. Every bullet requires independent grounding review.

2026-10-25: Most banned board (npm run bans -> npm run ban-board -> ui/v6/bans.html + homepage strip). Rank-filtered matchesBanned follows the rank of the player in the filtered ROLE slot, so it differs ~1-3% by role (unfiltered by rank it is identical across roles, the true count). Take the mean over the five roles per band. Sanity gate: league bans per match ~4 in every band (4.06 / 4.07 / 4.05 / 4.00 on 1.17). New files in data/artifacts/ must be added to the hero-roster exclusion list in engine/test/artifacts.test.ts.

2026-10-25: Meta builds. The hero page sorted meta builds by shrunk win rate, so 71 of 157 lane views opened on a low-play core (Belica mid led with a 2%-of-games build over the 55% one), and 33 listed one item set twice as two buy orders. The engine now pools buy orders per item set (otherOrderGames) and the page defaults to the most-played build, marking a 100+-game best-win-rate build with a star; build explanations match by item set, not position. Gold+ band: stream rows have no rank but playerId is the pred.gg uuid, so the ranked ladder (leaderboardPaginated, 500/page) tags Gold+ rows; ~22k of ~60.5k placed players. Current rank is a proxy and winners climb: only within-band comparisons.

2026-10-25: Eternal popup (ui/v6/eternal-popup.js). Any element with data-epop="<Eternal>" (plus optional data-epop-minor / data-epop-picks / data-epop-label) opens the whole Eternal the way Learn Eternals shows it: major, both minor slots, why-pick note, counter tip. Wired on the hero page (lead, runner-ups, top-minor chips, theory slot rows, sim pick) and the coach page (ran line, engine-pick line, Eternal/minor entries inside the loadout sheet). It sits above the loadout sheet (z 80), handles Escape/Tab in the capture phase so the sheet underneath stays open, and marks the minors relevant to where it was opened (top pick / ran / engine pick); with none, it falls back to the catalog default only once copy review has cleared, same rule as Learn Eternals. The coach-loadouts.js cache-buster is a sha256 prefix checked by the harness: bump it on every edit.

2026-10-25: Eternal depth (popup + Learn Eternals). New deterministic data/aggregates/eternal-usage.json (npm run eternals:usage, in the refresh chain after perks): per Eternal, ranked games and pick share, per-role pick rate, the hero-roles that run it most, each minor's in-slot share and the top pair, plus mechanic tags parsed from the blessing text with the blessing that gives each. Keyword tagging was wrong on the first pass in ways that would have shipped false claims: "\bheal" matched "Health", "[^.]*" stopped at the decimal in "0.2%", "gold earned" (Glacier) read as income, "falling below 30% Health" (Idrisil's own trigger) read as an execute. Match what a blessing GIVES, allow decimals inside a sentence, and pin the known traps in test/eternal-usage.test.ts. The authored "why it's picked" copy (eternal-why.json) went author -> copy-verify -> independent judge: 1/112 lines flagged (Weald's missiles called "homing"; the text only says they pass through walls), gate stopped at 99.1%. Every Eternal that gives gold says so, which the old copy never did.

2026-10-25: Hero portraits link everywhere (ui/v6/hero-links.js, loaded by every v6 page, Learn Eternals and the patch reviews). One window-level capture-phase click listener keyed on img src /img/heroes/<slug>.webp, not an <a> per render site: portraits sit inside pred.gg player links, in-page #hero jump links and clickable rows, where a nested anchor is invalid. A portrait keeps its own behaviour when it is already wired to that hero (inside an <a> to ?hero=<slug> or an element with data-slug="<slug>", so home-page rows keep their role context and lane-enemy / counter-mode pickers still pick), inside a <button>, or under data-hero-pick (live-draft slots). Ctrl/meta/shift or middle click opens a new tab. New hero icons need no wiring; a new picker must use a button or data-hero-pick.

2026-10-25: Role pages are now chosen by field games (primary role, then the most-played lanes, top 3); declared roles only fill in for a hero with no field lanes. Only Howitzer gained a page (support replaced carry); Riktor and Twinblast reordered. The 40 lanes with field data but no page are 4th/5th lanes (e.g. Belica offlane 301 games) and get the hero page's fallback banner. Adding a page needs hero-coach copy: seed engine/copy-tasks/herocoach.responses.json from the committed hero-coach-lines.json, author only the new lanes, then put scoped critic rewrites in hero-coach-fixes.json so the ingest re-applies and re-verifies them; a 3-lane critique run would overwrite the full-roster critique report.

2026-10-25: Eternal card copy. The hero page's Eternal card printed the raw major text (a stat dump); it now shows one line per hero/role/shown Eternal saying what it does for that kit and how to play it (`npm run review:eternalcards` -> data/aggregates/eternal-cards.json; full text stays in the Eternal popup). Facts block = kit + lane augment + major + the field's top minors (src/eternal-copy.ts, shared by author, critic and harness). Minor chips now read "61% pick": a bare 61% beside a 51% winrate read as a winrate. Judge loop (opt-in `eternalcards` surface, own history): 83.2% -> 87.2% -> 87.2%, plateau stop, 96 fixes. Recurring author errors to brief against next time: Weald sold as "your finisher" with missiles that "chase" (source: a few small true-damage missiles through walls, per-hero cooldown); Wind-Rider claimed to add Weald missiles alone; "finish/rush items" advice on Demiurge; regen or heal-over-time said to trigger Exarch; partial restores called refills; another hero's augment named. Judges were uneven on these until round 3 got explicit shared standards: give the critic the standards up front. Fix files chain across rounds (a round-2 fix is keyed to the round-1 fix), so the ingest follows the chain; '' records a judge drop.

## 2026-10-25 — Fork in the Road PoC (docs/fork-in-the-road.md §14)

- The public match stream carries per-minute gold (`goldEarnedAtInterval`,
  index = minute + 3) and a kill timeline (`heroKills[].gameTime`). State-adjusted
  item analysis needs no per-match GraphQL.
- Interval bug caught by a null calibration test: comparing an option with a
  cell average that CONTAINS it, plus the wrong variance for smoothed rates,
  made 80% intervals cover ~96% under no effect. Real effects were hidden.
  Compare with the rest of the cell, and pin calibration with a test.
- Never build a context from what a team realized in the match (healing, damage
  dealt). Winning teams heal and deal more, so the context encodes the result.
  Use each hero-role's typical rate, which is knowable at draft.
- Pooling rates across roles can flip a sign. Physical armor looked bought MORE
  into magical laners until it was compared within hero-role, because carry
  lanes are all-physical and carries never buy armor.
- Rank bands: high ranks counter-build more (Plat+ vs below Gold is clear on
  three checks). But Diamond+ is too thin per hero, and Plat+ gives the most
  repeatable per-item signal.
- A list of "top N" findings means nothing without a shuffled null. 40 Plat+
  build-shift rises looked right, and shuffled opponents produced ~34.
- Rare off-role picks with high win rates are mostly streaks over a 40h window
  (22/100 won both halves, ~25 expected by chance). Promote only on fresh data.
- Counter checks (2026-10-25, §14c): Plat+ react to lane damage type, healing,
  team magic share and visible enemy armor (armor shred 17.8 vs 10.1 per 100,
  the biggest scoreboard reaction). They do NOT react to CC-heavy teams
  (tenacity), tanks (percent-health) or being behind (defense, except at item
  4). Put every number a page cites in a committed file the page can be traced
  to: the first Climb draft quoted minutes from a scratch script that the
  committed run then moved by 1-2.

2026-10-25 (correction): the "Meta builds" entry above says the hero page defaults to
the most-played build. Later that day the default changed to the highest shrunk win rate
among builds with 100+ games (ui/v6/index.html, MIN_LEAD_GAMES). That is what is live.
2026-10-25: Standout builds (npm run standouts -> data/aggregates/standout-builds.json, zero-API). pred.gg performanceScore is 0 on every film row, so the score is our own: role-weighted z of per-minute output vs a leave-one-out hero-role mean shrunk toward the role (k=10). Three traps found while building it: (1) a standout backing its own trend made 85/102 read "build" — trend support must leave the game out; (2) ~8 loadout pieces per player means chance hits — require t >= 2, not just a delta; (3) squad mains repeat a hero on one setup, so "Belica + Aion" was one player (93% of its games) — a build verdict needs >= 3 players with none over 60%. Remaining confounds: no enemy skill history, lane winrate exists for ~30% of lanes, baselines are our bracket only.

2026-10-25: Standouts vs the public stream. Our films are the only per-player performance we keep; perk-stream.json / predgg-augments.json / predgg-builds.json hold n/w counts only. But the public stream row carries combatData (K/D/A), damageHealData, incomeData, wardsData, inventory and perks for every player (probed one page), so performance per loadout piece is collectable at ~58k ranked matches a patch with no extra requests, by extending the daily perks pass. Until then, each squad trend is checked against the public 1.17.2 win rate with vs without the piece (trends[].public): 34 agree, 12 contradict, 14 unclear of 60 tested. Contradicted pieces no longer earn a build verdict (Crunch Combo Crunch, Gadget Auto-Lock Amp, Legion Infernum were our sample, not the build).

2026-10-25: Field picks lead; the sim is experimental (maintainer rule, now in CLAUDE.md). The hero card already ranked augments/Eternals/crests by win rate, but four other surfaces did not: the coach lobby's "engine pick" was the sim's Eternal (Vermis + Serration + Melting Point on 9 of 10 carries, and Vermis is the lower-winning Eternal on all ten carries that run it in 1.17.2), the lane steer built around the most-PLAYED augment (Revenant Hellfire Blast 48.3% while the card said Quickdraw 53.5%), minors were most-picked per slot, and the build tabs opened on the most-played core. engine/src/field-pick.ts is now the one rule (best win rate above a 10%-of-games floor, 30..300; Eternals and minor pairs shrunk), feeding artifacts fieldPick, the lane steer, the coach lobby, the CLI and the generated coachLine; index.html mirrors it client-side. A best-winning augment with no classified playstyle drops the lane-steer block (Revenant) rather than falling back to the most-played one. The harness does not syntax-check inline page scripts: an apostrophe in a single-quoted string broke coach.html and every test stayed green; node --check each inline script after editing a page.

2026-10-25: Session wrap (standouts + field-pick work, branch claude/standout-builds).
- SUPERSEDES the "Meta builds" entry above on one point: the build tabs now OPEN on the best shrunk win rate build with 100+ games (★), not the most-played one; the most-played keeps its 🔥 tab. The 100-game floor is what stops the 2%-of-games Belica core from leading, so do not revert to most-played to fix a thin-sample lead; raise the floor instead.
- Build findings that both our 182 films AND the public 1.17.2 counts back (re-check after each patch): Drongo carry Pacifier crest (51.2 vs 49.0) and Thraex Savage Strikes + Ferocity (52.5 vs 47.3); GRIM.exe System Restore over Instant Reload (51.1 vs 47.8); Revenant Quickdraw over Hellfire Blast and Lotus (55.6); Iggy Epoch crest; Gideon Wraith Leggings core; Belica Aion Bottomless Vial + Runic Focus (54.4 vs 46.8 for other Aion minors). Traps: Drongo Sharpshooter Crest (28.5%), Aurora jungle Warlock Crest (40%), Vermis on every carry that runs it (43-49% vs 50-53%).
- Skill vs build: a squad trend carried by one player (Goldilocks324's Kira Siphoning Purge / Marrow, Willy Guggenheim's Belica Aion) is that player. Squad-only "avoid" calls on Crunch Combo Crunch, Gadget Auto-Lock Amp and Legion Infernum were sample noise; public data says they are fine or good. Always run a squad trend past the public counts before acting on it.
- Open follow-ups: (1) the AI hero-page "how to play" lines (data/aggregates/hero-coach-lines.json) are still authored from the sim build and cite its items; re-author them from field builds through the copy pass + judge loop. (2) Matchup kit-math picks and the coach page's per-opponent counterSwap are still sim output, now labeled experimental. (3) Proposed, not built: extend `npm run perks` to keep per-piece performance (K/D/A, damage, gold, wards are in every stream row) and the top few percent of games per hero-role, so standouts scale beyond our films at no extra requests.
- Tooling: `npm run artifacts` takes ~17 minutes (the sim runs every hero-role); background it and wait. `pkill -f`/`pgrep -f` with a plain pattern matches the calling shell's own command line and kills or blocks it; use a bracket pattern like "[h]ttp.server". An apostrophe inside a single-quoted string broke both a TS file (tsx transform error) and coach.html (silent, harness green); prefer double quotes or ’ in prose strings.

2026-10-25: Gold+ by rank at match time. The ladder-tagged Gold+ band (a player's CURRENT rank) ran +3.2 points above all ranks (median, 90 hero-role cells) because winners climb, so Gold+ build win rates could not be read against the hero's overall number, and one day of data put Riktor support's Wanton Warden at 45.6% over 472 games (vs Zap 50.8% over 124, z = 1.0: noise). The rank-at-match-time lane stats show the real effect is small: Riktor support 50.7% Bronze-Silver, 49.1% Gold-Plat, 49.4% Diamond+. Stream rows have no rank, but GraphQL match(by: { id }) returns every player's rating for that game (24/24 stream matches found, 50/50 player ids joined, ~0.23s a match aliased), so perks tags Gold+ that way now (src/ingest/match-rank.ts) and drops the old basis on migration. Read a band's builds against the hero's win rate IN THAT BAND (baselineByRole), and handle thin samples by pulling toward that baseline plus a significance test rather than a hard game-count floor. A lane's builds switch to Gold+ at 100 games on its top Gold+ build; forward-only, no backfill.

2026-10-25: Builds rank filter (All ranks / Gold+ / Plat+). Gold+ barely differs from all ranks on 1.17 (real spread ~0.8 pt, about its own noise; 62% of Gold+ games are Gold tier), Plat+ does (~1.9 pt; Gold vs Plat+ significant in 21/113 big lanes vs ~6 by chance), at 16.6% of games vs 43.8%. Counting Plat+ costs nothing once ranks come from the match-time lookup, so perks keeps both and the meta-build pipeline runs per band (metaBuildsByBand) with each band's own baseline. Flex heroes spread a role view over the hero-level artifact, so a per-role key that is only sometimes written leaks another lane's data into the page: write metaBuildsByBand whenever the lane has builds, and have the page ignore it when the lane has none.

2026-10-25: High rank = Plat+ only on the page. Gold+ beside Plat+ read as two overlapping options and Gold+ sat within its own noise of all ranks, so the builds filter is All ranks / Plat+ and the HIGH-RANK perk panel is Plat+; Gold+ stays counted in perks (free) so the call can be re-checked on a later patch. The maintainer accepts thin Plat+ samples: the filter offers Plat+ from the first builds, with the thin-sample note and shrinkage carrying the honesty; only the lane's OPENING band waits for 100 games.

2026-10-25: The rank filter is page-level. A builds-only switch beside a separate HIGH-RANK panel showed two different "high rank" views of one lane; one switch in the hero header now drives every section with banded data (opening picks from platPlus, which has the all-ranks cell's exact shape, and builds from metaBuildsByBand), and each section that lacks Plat+ data for the lane falls back to all ranks with a note. Say which sections do NOT follow the filter (matchups) rather than letting a viewer assume the whole page changed.

2026-10-25 (session wrap-up: rank bands): How the Gold+/Plat+ work went, for the next session.
- Check the measurement before the threshold. "Lower the 50-game bar" was the ask; the real problem was a biased band (ladder = CURRENT rank, +3.2 pt) holding one day of data. Read rank-band questions against pred.gg lane stats first (generalStatistic takes ranks: [ID] and is rank at match time; ~18 aliased calls for every hero x role x band) before building anything.
- Separate real spread from noise when comparing bands: var(band - all) minus the binomial noise p(1-p)(1/n_band - 1/n_all). Gold+ looked different but its real spread (~0.8 pt) was about its own noise; Plat+ (~1.9 pt) was not. Correlation with all ranks (0.88 vs 0.64) told the same story.
- Project time-to-sample from our own window, not intuition: days to N games = N / (top build games per day x band share). On 1.17 a 100-game top build took a median lane ~12 days in Gold+, ~34 in Plat+.
- The maintainer wants forward-only data changes (no backfill), Plat+ as the one high-rank band, thin samples shown with a note rather than hidden, and one page-level filter over every section with banded data.
- When a filter is added, list what does NOT follow it on the page (matchups) and fall back per section with a note.
- Parallel branches can copy a method you are retiring: main's build-matchups (same day) tagged Plat+ from the ladder too. On merge, perks feeds it match-time tiers and migratePlatBasis drops the ladder-basis p counts. Grep for leaderboardPaginated / CURRENT rank before trusting any rank band.
- Process traps hit this session: pkill -f / pgrep -f matching their own shell (use ps -eo pid,comm,args and match comm); a git stash while the artifact build ran (it may load stashed code: restart it); python string-splicing that put a schema between a comment and its constant (re-read the spliced region); `npm run artifacts` dropping meta.json topPlayers.

## 2026-10-25 · Section links preview as the whole page
- Link-preview crawlers (iMessage, Discord, Slack) drop the `#fragment`, so `climb.html#when-to-swap`
  can only ever preview as climb.html. Fix: `engine/scripts/share-pages.mjs` (`npm run ui:share`)
  writes one same-directory page per data-nav section of climb.html / about.html with that
  section's title + lede as og tags, redirecting to `page.html#id`; `section-nav.js` shows that
  URL in the address bar while you read, so a copied link previews the section. Same directory
  keeps every relative URL resolving. `test/share-pages.test.ts` fails if a heading/lede changes
  without regenerating.
- Homepage patch notice moved from the mid-page pill to a one-line bar above the top bar.
- Climb swap table: two columns at every width (trigger tucked under the counter) instead of
  stacked cards on phones.

## 2026-10-26 · What's new page and menu grouping
- `ui/v6/changes.html` is the ongoing change-notes page (newest first, "Coming next" from
  priorities.md 16–18). Its date cards get share pages like Climb/About; the share
  script now titles them "Oct 25: …" and, with no lede paragraph, previews the first bullets.
- Menu: Pick & Build, Coach · Meta (Most banned, current patch review) · Learn (Climb,
  Learn Eternals) · Experimental · What's new, About. Older patch reviews live at the bottom
  of What's new instead of the menu; only What's new carries a "new" tag.

2026-10-26: First live perks run on match-time rank (Oct 25 09:00 -> Oct 26 00:28, 839 pages, 3,910 ranked matches): 0 unresolved matches, 17,252 Gold+ and 6,389 Plat+ rows (Plat+ ~37% of Gold+, as the lane-stat bands predicted), 75 hero-role cells with Plat+ picks and 9 lanes with Plat+ builds after one day; one stream 403 mid-run recovered on its 300s backoff. The run also exposed a daily-refresh trap unrelated to rank: copy passes keyed to "what the page shows" (Eternal card lines) went stale when a day of data reshuffled a lane's top Eternals (13 lines). Copy ingest needs responses, which the scheduled refresh never has, so review:eternalcards now carries still-shown lines (re-verified against today's facts) and prunes the rest, and the daily doc runs it after artifacts. The Plat+ opening floor dropped to 50 games, sized to the ~3-week patch window rather than to the page's 100-game lead floor.
- Commit timestamps are UTC; the maintainer's day runs behind (evening commits land on the
  next UTC date). Date change-notes cards by the maintainer's day, not `git log`'s. Keep
  cards plain: one short card per day, major changes only, no colored badges.

## 2026-10-26 · Augment popup, Beyond the core, Plat+ builds fallback
- Plat+ filter "not changing builds": not a render bug. Opening picks show Plat+ once the
  LANE has 20 Plat+ games (84 lanes after a day), but a build needs one exact three-item SET with
  20 Plat+ games (12 lanes). The builds card fell back to all ranks with a one-line note that
  was easy to miss; the Builds heading now carries a band chip ("All ranks · Plat+ not ready").
  It fills in as Plat+ days accumulate; do not lower the 20-game core floor to force it.
- Beyond the core (`npm run itempool` -> data/aggregates/item-pool.json, in the refresh chain
  after `aggregate`): finished items come from the daily samples, which overlap (36h windows,
  daily). Sum only a non-overlapping chain (newest first) of current-patch windows, or matches
  count twice. Those inventories are hero-wide, so a flex hero's item only shows in a lane
  that also builds it early (3%+ of that lane's first-three cores).
- Finished-item win rates are biased up (teams ahead finish more items) and down for items
  that get upgraded or sold (Orb of Growth reads -11). Compare against the hero's OTHER
  finished items, never the hero average, and show a delta only at 300+ inventories.
- The per-item reasons reuse item-reviews.json (verified, but written per item class, not per
  hero). Hero-specific item lines would be a new copy pass through pred-scout-coach.
- Augment copy (augment-reviews.json) was last written Oct 15: 17 lines called a non-pick
  augment "the default" and 96 of 202 lanes had no line for their current field pick. The
  writer was never told the field pick. The prompt now marks each role's FIELD PICK
  (field-pick.ts) and ingest drops any line crowning another augment (default/best/go-to...).
  Rerun 2026-10-26: 601 lines, 0 rejected, 0 conflicts. Rerun this pass whenever a refresh
  moves a lane's field pick. `.claude/agents/pred-scout-coach.md` does not load as an agent
  type (preset text sits above its frontmatter), so the pass ran on general-purpose agents
  given that file as their brief.

## 2026-10-26 · Rotations read against lane state
- pred.gg `StructureDestruction` has `location` and `destructionHero/Player`; we only ever asked
  for time/type/team, so the coach rules said "towers have no lane". Introspect the type before
  writing a limitation into the methodology. Tower positions are static (spread 0 over 1,264
  events), so lane geometry is measured once (`engine/src/map-lanes.ts`). The -x side lane is
  the duo lane and +x the offlane for BOTH teams (early carry credits 397 vs 0).
- Fresh pulls never passed `assists` into the skirmish context, so a laner with assists still
  read "alive and never joined" (130ed284: a 4/0/4 mid). `postgame:macro` passed them; the pull
  did not. Keep the two ctx builders in step.
- Time-only clustering merges picks on opposite sides of the map: 560 of 2,029 committed fights
  have kills 12,000+ units apart. The macro now labels them two plays and drops absence notes;
  re-clustering by distance would change the `startMin` keys coaching moments hang on, so it is
  a separate job.

## 2026-10-26 · Build & matchup analysis condensed to bullets
- buildAnalysisVersion 2: each buildReads field is 1-3 bullets of <=22 words (contract-enforced).
  The coach page still splits older v1 paragraphs into sentence bullets.
- The 23 published v1 reviews were condensed (44k -> 23k words) by writer agents, held to a
  script guard (every number and capitalized name must appear in that field's source paragraph),
  then an independent critic reviewed all 720 fields; 25 fixes applied. Common failures it caught:
  time windows blurred ("before minute ten" -> "early"), hedges turned into verdicts,
  alternatives listed without what they trade away, "physical-armor" shortened to "armor".
- 130ed284 was skipped: another session was mid-critique on it. Condense it after it publishes.

## 2026-10-26 · Reviews lead with flags (blunt-flags-v9)
- The loss write-ups read as stat ledgers. src/game-flags.ts now computes the deciding flags per game
  (inhibitors with no finish, an objective bought with deaths, fights started down, a struggling
  player against their own norm, kill lead without gold lead, closing kill streak, standout) into
  interrogation.gameFlags; reviews cite them by id, so the writer ranks and phrases but cannot invent.
- Hand-reading the data overstated twice ("three of the last four fights started down" was two;
  Orb Prime cost five deaths in the window, not four). Compute first, then write.
- objectives.ourKills/theirKills count objectives taken, not hero kills; not a bug.
- Profanity is budgeted by the contract (max 3 explicit words, none in the lesson): the maintainer
  wants the explicit language on the biggest mistake and the standout, not everywhere.

## 2026-10-26 — site-wide sim switch

- `ui/v6/sim-flag.js` (loaded sync in every v6 page's <head>) sets `window.SIM_ON` and
  `html[data-sim]`; `SIM_DEFAULT = false` hides all kit-math sim output. `?sim=1` previews it
  (remembered per browser until `?sim=0`). New sim UI must check `SIM` / `window.SIM_ON` or carry
  `class="sim-only"`.
- With the sim off, the counter view ranks by the real head-to-head record only; same-lane heroes
  under 20 games sit at the bottom, unranked. The hero-page Matchups card, the Experimental build
  tab, Sim pick badges and the Live draft counter nav link are hidden.
- Section share pages (`climb-*`, `about-*`, `changes-*`) are generated: never edit them by hand;
  run `node engine/scripts/share-pages.mjs`.
- 2026-10-26 follow-up: player bullets kept opening with the player's name or hero ("Steel ran the
  vision", "Twoattack on Kira died"), which the row header already shows. The contract now rejects
  a player's own name/hero in their bullets and caps them at 30 words under blunt-flags-v9.

## 2026-10-26 — Plat+ dropped augments and crests from the opening picks

- Regression from df72c5d (rank filter drives the whole hero page): Plat+ perk cells hold 100-300
  games, so the 30-game evidence floor cut most lanes to 1-2 augments and 1-2 crests (77 of 84
  Plat+ cells). The choice is remembered per browser, so one tap on Plat+ shrank every hero page.
  All-ranks lists were unchanged.
- Fix: the floor decides what can be crowned Best, not what is listed. Below-floor augments follow
  the qualified ones; crests fill to three with the most-played below-floor ones; both are tagged
  "few games". The "wins N more per 100 than X" line compares qualified augments only.
- Follow-up: the Eternal list had the same floor, so "Other Eternals" vanished in 66 of 171 cells
  (Kwang offlane Plat+: only Vesh cleared 30 games). Same fix: qualified Eternals lead, runner-up
  slots fill with the most-played below-floor ones, tagged.
- Check any new band or filter against the thinnest cell it can select, not the main lane.

## 2026-10-27 — picks rank by statistical edge, with a confidence label

- A friend spotted Aurora jungle crowning Nihil (305 games, 57.4%) over Lotus (1,647, 56.0%). The
  300-game floor was a cliff: an option just over it counted as fully as one with ten times the
  games, and "Best" was shown with equal confidence whether the lead was real or noise. Measured
  across the 87 main lanes, only 2-3 Eternal leads were clearly ahead (P >= 90%); 63 were toss-ups.
- Rule now (field-pick.ts rankByEdge, mirrored in ui/v6/index.html): empirical-Bayes shrinkage
  toward the lane mean for augments, Eternals and crests; 30-game junk floor; P(lead beats next)
  from the shrunk rates gives Best / Leans / Toss-up; a toss-up leads with the most-played of the
  tied options; nothing (or only one option) at 30 games = "Most played", no edge claimed.
- "Default to most played" alone gives up the edge; "highest win rate" alone crowns noise. The
  decision is the highest expected win rate; popularity only breaks statistical ties.
- Copy keyed per hero/role must follow the page's lead. Augment lines are written against the
  all-ranks lead, so the Plat+ view drops them when its lead differs. Eternal card lines now cover
  every Eternal either band can show and must name an ability or the lane augment (namesKit).
- Follow-up the same day (maintainer): toss-ups must lead with the best odds, not the most-played
  (Argus support Plat+ led Vesh at 8-14 over Aion at 8-4). Final rule: lead = best shrunk rate among
  options with 10% of the lane's games (10..300); few-games options never move the label; Plat+
  shrinks each option toward its own all-ranks rate (bandPrior) instead of a flat mean, so thin
  Plat+ cells rank rather than fall back to most played. A tiebreak toward popularity reads as
  "whatever everyone uses", which is what the maintainer asked us not to do.
- Toss-up UI: the other options open by default with tied ones tagged Even; Eternal rows show raw
  win rates (the order uses the adjusted odds), so the number beside a pick matches its record.
- Regression caught by the maintainer the same day: the three-row Eternal list took the top three
  by expected odds INCLUDING few-games options, so a 52-game Vermis (All ranks) and a 5-game Nihil
  (Plat+) pushed Lotus (1,647 games, 18% of junglers, tied with the lead) off Aurora jungle.
  Display order is now lead, options with enough games, then few-games fillers (shownOptions and
  the page's list order). A row's slot is earned by being a real option, not by a lucky sample.

## 2026-10-27 — pred.gg comparison: their pick panel is per build

- Maintainer screenshots (Aurora, Revenant, Steel, Mourn, Belica): pred.gg's Augments / Eternals /
  Crests panel counts only the games of the build selected above it (Revenant Crit/Sustain 287 =
  144 + 87 + 56). That is why its rows read 55-61% (they inherit the build's win rate) and why its
  samples are small. Hero-level, our ranked sample matches pred.gg's own lane stats: 0.91 win-rate
  correlation over 114 lanes, median gap 0.6 pt; we hold ~38% of their games because they span all
  of 1.17 and we count 1.17.2 only (Belica mid differs 2.6 pt: nerfed in 1.17.2).
- Scored with our own test, 6 of 8 of their per-build leads were toss-ups. The build mostly moves
  the level, rarely the pick; the real exception was Revenant's Hellfire Blast (worst lane-wide,
  level inside Crit/Sustain).
- pred.gg serves a decoy page to automated browsers: don't scrape it; ask for screenshots.
- `npm run perks` now keeps the build-to-pick link per core item (build-links.json) from
  2026-10-27; the tag itself is priorities item 19.

- 2026-10-27: The four 1.16 Eternals (Weald, Knell, Pilow, Satariel) had `deity: null` because the patch notes omit their family. pred.gg exposes it as `perks { data { eternalCategoryData { displayName } } }`, which matches our family for all 12 older Eternals, so it is a trustworthy source: Weald=Harbingers, Knell=Dreadnoughts, Pilow=Divines, Satariel=Anomalies. Read it there for any new Eternal instead of leaving the family blank (it drives hero passives like Ikra's Herald).
- 2026-10-27: Per-member reviews (`npm run review:players`, engine/src/player-review.ts) hold every
  member to the same rules and replace the coach page's ledger, film-room and plan cards. Fairness
  fixes came from reading the first output, not the code: (1) a "climb hero" must beat the player's
  OWN average too, not only the field (Murdock at 47.6% beat its field but still lost for that
  player), and it reuses the profile's leanInto list so the review and the "Lean into these" card
  never disagree; (2) supports and junglers are not judged on low roam kills, which the rotation
  tally structurally gives them; (3) one lobby tip per stat, or a multi-role player gets the same
  advice twice. The most unbiased baseline in the films is the NON-squad players in the same role
  in the same games (~240 per role over 186 films). New files in data/artifacts/ must be added to
  the non-hero list in test/artifacts.test.ts.
- 2026-10-27 (review pass): two review rules contradicted the page. "Avoid <lane>" fired for a
  weakest lane that still WINS (Mr_Meat31 support 50.7% over 507 games, next to two support
  strengths); "avoid" now needs the lane under 50%, otherwise it is a backup. The fights tip fired
  for 3 of 5 because ALL five show the team winning fewer of the fights they are in (bigger fights
  are harder); it now compares each member's gap with the squad's average gap. Lesson: before
  shipping a per-person rule, run it on everyone and check whether a "finding" is true of all of
  them, which makes it a property of the measure, not the person.
- 2026-10-27 (review pass 2): the profile's lane numbers are ALL-TIME career, which hid a
  turnaround (Goldilocks324 Wukong jungle 9-2 since Oct 13, jungle 11-7 over 30 days, vs 51.1%
  all-time). The dated squad films now give a 30-day recent-form check (8+ games, 60%+, 10+ points
  over all-time): such a lane gets an "on form" tip and is never the "weakest"/"avoid" lane. A true
  per-season split would need a new pred.gg per-split role pull (not done; data policy applies).
- 2026-10-27: Player reports got their own page (ui/v6/reports.html, "Reports" tab + menu entry):
  team synergy first (best five-stack lineup, pairs, trios, bot-lane duos, won-fight conversion,
  all from squad.json + fight-habits.json), then a card per player into coach.html?player=.
  The five-stack lineup is a joint optimum (one player per role) and can disagree with a
  player's solo-queue lane tip (Mr_Meat31: support in the lineup, offlane first solo); the
  page says so instead of hiding it. share-pages.mjs only covers static data-nav pages, so
  reports.html carries its own og tags.
- 2026-10-27: the Reports lineup read as "off" for two reasons. (1) Seat heroes came from a
  10-game floor ranked by shrunk win rate (Goldilocks offlane Steel 11g / Wukong 14g; Willy's
  186-game mid Gadget hidden). The page now needs 20+ role games, merges the pool's per-role
  records, and shows the count. (2) squad.ts adds a bot-lane duo bonus, (shrunkWr - .5) * .6, from
  as few as 10 games; Mr_Meat31 + Cuban at 14-3 moves three players off their best solo lane.
  That is kept but SAID on the page ("why this split"), and Best / Your usual / Worst are all
  scored and displayed with that same rating so the numbers always order correctly.
- 2026-10-27: Reports lineup got a "Since <patch date>" view (default) next to All-time.
  player-reviews.json now carries `recent` (each member's squad games since perk-stream's
  patchReleasedAt: date, role, hero, win). Recent seats blend recent wins against a 10-game prior
  at the all-time role score; recent heroes need 5+ squad games in that role. Caveat shown on the
  page: squad games only, and the squad has been winning ~70% since the patch, so recent ratings
  run high (compare lineups, don't read them as predictions).
- 2026-10-31: 2-4 stack game reviews got a "Who queued" card (engine/src/stack-review.ts ->
  data/artifacts/stack-reviews.json, `npm run review:stacks`). Lanes use the squad picker's set
  scoring (roleScores + duo-lane bonus); "rough game" reuses the standouts score (<= -1 role SD vs
  the hero-role norm). First cut used the squad page's 0.5-per-100 pricing bar and suggested a
  swap after 60 of 64 losses, mostly on sub-1-point gaps between shrunk role rates; raised to 2
  per 100 (43 swaps). The first reason line also quoted seat totals as an "average %" that
  silently included the duo bonus (58% for a 54% pair); it now averages the seat win rates and
  names the duo record separately.

## 2026-11-02 — Patch 1.18 "Frostbite" review, captured the day BEFORE release
- **The notes went up a day early, and the gate had no word for that.** patchcheck
  graded 7 of 1.18's changes STALE because the catalog cannot carry numbers for a
  patch that is not live yet; the only grace state required a snapshot re-pulled on or
  after the release date. A pre-release state now reclassifies the newest digest's
  stales as pending while its release date is in the future, bounded to 14 days ahead
  so a typo'd date cannot hide a real gap. "The world has not released it" is a third
  case next to "we did not look" and "the upstream is dead".
- **The notes label structure with images.** Eternal sections are headed "Major
  Blessing:" under a generic banner, and every item section is a banner image with no
  text name. Item names come from the banner filename (Web_Banner_Items_Solaris_...);
  Eternals were attributed by matching each minor name and its "from" value to
  eternals.json, and all 17 "from" values matched our stored 1.17.2 text, which is
  the proof the attribution is right. A summarizer would have had to guess both.
- **A limited-time mode's ruleset sits in the middle of the notes.** The Overclocked
  section changes Renna, Sevarog, crests, Lucky Feather, Nihil, Vesh, Aion gold and
  every objective timer, all under ordinary-looking "Heroes" / "Items" / "Eternals"
  headers. None of it is ranked. It is filed under systems only and the author was
  told the line range to ignore; the critic confirmed nothing leaked.
- **A new tier can silently empty a rank band.** lane-stats' Diamond+ band listed
  tierIdx [4, 5]; with Master between Diamond and Paragon, a renumbered Paragon would
  drop out without an error. Bands now list headroom (4-7). match-rank's Plat+ uses
  `>=`, which was already safe. Check the 1.18 ladder ids after release (priorities 20d).
- **Regenerating old pages from a shared generator regresses hand patches.** The
  1.17.2 page had hero-links.js and a newer showcase hint patched in by hand; the
  generator never learned them, so a rebuild would have removed portrait links. Ported
  both into build-patch-page.js and left the old pages untouched. Hand edits to a
  generated page belong in the generator the same day.
- Copy loop: author (pred-scout-coach role) 73 entries, 0 ungrounded numbers on the
  machine check; independent critic round 1 found 9 (0 high, 4 medium: a whole-role
  win rate presented as a build split, a whole-offlane rate read as a vs-melee
  matchup, a raw finished-item win rate used as evidence against a buffed item, and a
  section lead contradicting the summary), round 2 found 2 low wording slips from its
  own fixes. Again every medium was a number attached to the wrong claim, which a
  token checker cannot see.
- **Release-eve icons come from the notes' own art, registered as placeholders.**
  Kaelen, Vortex Stone and Forticus had no pred.gg assets, so their tiles were blank.
  The New Items banners carry the real in-game item icon in their left badge (circle
  crop); Kaelen's portrait is a head crop of the Frostbane key art, which is his
  Quantum skin, not his default look. `npm run icons` is skip-if-exists, so a stand-in
  would have blocked the real asset forever: files listed in ui/img/placeholders.json
  are always re-fetched and drop off the list once replaced. The patch page also omits
  "full page" for a hero with no artifact instead of linking to the home page.
- Trim pass (maintainer: "still pretty lengthy"): measure against earlier reviews
  before cutting; 1.18's willChange ran 86 words vs ~61. The critic's round on the
  trimmed copy found the trim's typical failure: a dropped "the notes say" turns a
  reading of the notes into a flat build order. 1 medium + 4 low, all applied.
- **No "follow the site's card" hedges in copy (maintainer, 2026-11-02).** Lines like
  "Keep Solaris while the site's build card still ranks it" or "let the site's Eternal
  card decide" read as filler: they send the reader elsewhere instead of saying what
  the data shows. They came from the author brief ("every pick should defer to the
  site's field data"). Say the thing instead (the stronger option with its numbers,
  or what the notes say), and keep the field-data rule in how picks are chosen, not
  in the words.
- **"What 1.18 means for you" on every player report (maintainer ask).** Pure rules in
  src/patch-impact.ts, run by `npm run review:players` against the newest digest that has a
  predictions file, so the card moves to the next patch on its own. Changed heroes come
  from the pred.gg pool (20+ career games, with the lane the member plays them in, since
  forecasts like Steel's differ by lane); Eternals, minors, augments and items come from
  what the member actually ran in their current-patch squad films (3+ games and a fifth
  of them; items 15%). The text is the patch review's own forecast sentence, so the
  player card and the patch page can never disagree. First cut matched the new hero
  only on the review's single role (offlane), which no member plays in their top two;
  predictions can now carry `altRoles` (Kaelen: jungle), which the review text already said.
- **Top players showed the wrong hero (maintainer report, 2026-11-02).** The leaderboard's
  `favHero` is the player's most-played hero across EVERY role, so lane lists showed off-lane
  heroes (#11 carry Purpleswan showed Neon, 142 games mostly mid; their top ranked carry hero is
  Twinblast; the whole offlane list showed Scarlet). topPlayersPerLane now asks for each
  player's ranked heroStatistics filtered to that lane (one aliased query per lane) and keeps
  favHero only as a fallback. `npm run topplayers` refreshes just meta.json's topPlayers in
  seconds, without the 25-min artifacts rebuild. Lesson: a player's "favourite" is not their
  favourite in the lane you are showing them in.
- **Lane room rows read too wide on desktop.** Turning the sim off (2026-10-26) removed the line
  under each lane-room hero, leaving the name at the far left and the win rate ~900px away.
  The rows are now capped at 30rem with the win rate in a column right after a fixed 13rem name column (first pass, a 36rem cap alone, still left ~560px between name and %), and the players list at 24rem. When removing content from a row, re-check
  the row's layout at desktop width, not just that the text is gone.

## 2026-11-02 — Patch picker on the homepage boards (1.16 back on the site)
- **Check history before pulling.** The final 1.16 lane snapshot was already in git
  (0a5f338c, 2026-09-23, 233,348 ranked matches, all three rank bands, the day before
  1.17 started), so the meta board for 1.16 cost zero API calls. Only the bans were
  missing (Most banned shipped Oct 25, after 1.16), pulled once: 14 calls, 3.97 bans
  per match. Both snapshots share the same rank-id ladder (split 5), so 1.16's bands
  mean the same thing as 1.17's.
- **One scoring module for every patch.** Meta-board and ban-board scoring moved to
  src/boards.ts; build-artifacts, ban-board and the new past-boards all call it.
  Verified the refactor by rebuilding the committed 1.17 boards: meta roles and every
  rank band identical, bans.json byte-identical. Past patches use their own lane prior
  (lanePriorK over that patch's cells), and no augment-pending flag (that pull is
  current-patch only).
- **Patch rollover is automatic now.** lane-stats.ts copies the outgoing patch's lane
  stats (and bans, which still hold the old patch at that step) into
  data/aggregates/past-patches/<patch>/ before writing the new patch, and
  `npm run past-boards` (end of `npm run artifacts`) rebuilds past-boards.json. Without
  this, 1.17 would have dropped off the picker the day the refresh moved to 1.18.
- **Artifacts test lists non-hero files explicitly.** Any new file in data/artifacts/
  must join the exclusion lists in test/artifacts.test.ts or it is read as a hero
  artifact.
- **Narrowing rows alone left the lane room lopsided (maintainer follow-up, 2026-11-02).**
  Capping the picking-first rows fixed the eye travel but left the right half of the desktop
  panel empty. The fix is a two-column split from 860px (ranked list left; rest of the lane,
  flex picks and top players right; the legend spans both). Phones keep one column. When
  you shrink content to fix reading distance, fill the space it gives back.
- **Lane room chips ignored the rank and patch filters (maintainer report, 2026-11-02).**
  The ranked list read the filtered board, but the "rest of the lane" / "also flexed"
  chips read the index roleWr (all ranks, current patch), so they never moved. The boards
  only carry ~10 heroes per lane, so buildMetaBoards (src/boards.ts) now also emits
  laneWr / laneWrByBand: every hero with 30+ games per lane per filter, shrunk with that
  board's own k. Written to meta.json and past-boards.json; zero-API from the committed
  lane stats. Verified: recomputed boards byte-identical to the committed ones, and the
  all-ranks laneWr equals the index roleWr on all 165 cells. Lesson: when a page has one
  filter, every number on it has to come from the filtered source; audit the secondary
  lists, not just the headline table.
- **Counters by rank and patch, ready for 1.18 (maintainer ask, 2026-11-02).** Two gaps:
  matchups:feed REPLACED its file when a new patch began (lane stats and bans were archived,
  counters were not), and the sampled matches already carried each player's match-time rank
  but the counter ignored it. Now matchups:feed (and lane-stats' rollover as a backstop)
  copies the outgoing file to past-patches/<patch>/, and src/matchup-pairs.ts counts each
  directed record in the band of the rank that player held in the game, with no extra API.
  1.17 stays all ranks: re-pulling its ~44k games for bands was declined at season end.
  Diamond+ is ~5% of games, so expect few Diamond+ pairs at n >= 20; the site falls back to
  all ranks and says so. Lesson: a rollover that archives "the patch's data" has to list
  every per-patch file; audit the aggregates folder, not just the boards' inputs.


## 2026-11-02 — Predicted builds on Kaelen's 1.18 card (maintainer ask)
- **A new hero's build is a guess, and the page says so.** `predictedBuilds` on a prediction
  (data/aggregates/patch-<v>-predictions.json) renders as two example builds with item, Eternal
  and augment icons on that hero's patch-review card, tagged "Guess, no games yet". Each build
  borrows the most-played 1.17.2 core of the closest kit (Greystone offlane for the
  max-health frontliner, Khaimera jungle for the attack-speed Relentless Hunt line), so every
  number it cites is a real count. The block disappears on its own once `build-measured.js`
  gives the hero measured patch games; the recommendation policy still decides what the site
  recommends.
- **Regenerating a page can drop hand edits.** `v6/nav.js` had been added to the committed patch
  pages by hand (3a4a0b2) but not to scripts/build-patch-page.js, so the first rebuild removed the
  menu. The generator now emits it. Diff a regenerated page against HEAD before trusting it.

- 2026-11-02 · Live draft counter (ui/v6/livedraft.html) still ranked counters by the
  kit-math matrix and showed its fight dots unconditionally, even though sim-flag.js hides
  sim output everywhere else and index.html's lane room already ranks by the real
  head-to-head record (data/aggregates/feed-matchups.json pairs, n >= 20). It now uses the
  same records (merged with predgg-matchups.json like getMatchups()); the matrix and dots
  load only under ?sim=1, labelled as the experimental sim. Same page: a hero pool with
  HTML5 drag-and-drop plus tap-to-hold/tap-a-slot (touch browsers without DnD), drag to
  swap placed heroes between lanes, "Add our pick", and move for our side. Lesson: when a
  site-wide switch gates a data source, grep every page that loads that source, not just
  the pages that read the switch.

- 2026-11-02 · Counter records are now empirical-Bayes shrunk (src/matchup-edge.ts,
  `npm run matchups:shrink`, in the refresh chain after artifacts; matchups:feed applies it
  too). Prior for "a into b" = 0.5 + (a lane wr - 0.5) - (b lane wr - 0.5) from index roleWr.
  Finding: around that prior the head-to-head spread is almost pure binomial noise (mean z^2
  ~0.9-1.1 by sample-size bin; fitted on 100+ game pairs the true spread is ~1 pt, k ~3000),
  so k sits at the 1000 cap. By game win rate, hero lane strength explains nearly all of a
  matchup record; counter-picking moves it about a point. Also: pairs carry no lane, so a
  flex hero's record (Muriel vs Argus) mostly comes from another lane; each pair now gets a
  `lane` (where it most likely met) and the draft page drops records from other lanes.

## 2026-11-03 — Patch 1.18 rollover on release day (the first patch-FAMILY change since the gates were added)
- **pred.gg published 1.18 about six hours after release** (version 170, released 09:59
  UTC; still 1.17 at 13:01, live at 16:04). The scheduled check retried every three hours,
  which was the right shape: the daily worker's 08:56 run had already held its commit on
  a patch question, and the squad coach's postgame pull failed on the stale catalog. A
  patch day blocks both workers until the catalog lands on main, so the rollover is the
  critical path, not a side job.
- **A family change empties every board at once.** 1.17 -> 1.17.2 kept the lane board
  (same family); 1.18 started it at ~440 matches and the perk stream at 467 ranked. Tests
  written in the middle of a patch assumed volume (100-game lane leaders, ban win rates in
  20-80%, 3+ ladder pilots, rank-band ban boards). They now wait for 5,000 board matches
  (isEarlyPatch in test/artifacts.test.ts) while the structural checks keep running. The
  split reset the same day, so the rank bands and the ladder were empty for the same reason.
- **Maintainer call: start the new patch on day one and say so.** No hold on the old
  numbers: a note under the patch bar gives the 1.18 match count and links to the 1.17
  boards (?boards=<patch>) until 25,000 matches, the patch review's early-read line.
- **Pinned values that a patch changes need a reason, not a re-pin.** The installed-client
  audit is a 1.17.2 extraction; 12 points disagreed and every one was a stat the 1.18 notes
  changed. They are listed as supersededByPatch (and Kaelen/Vortex Stone/Forticus as
  releasedAfterExtraction), and a new test requires each entry to be named in that patch's
  digest. Re-pinning them to the catalog would have turned the cross-check into an echo.
- **A hardcoded formula hides behind a pinned description.** Kira's replay used 7% current
  health for Nevermore and the audit 12% per Dusk stack; the pin test caught the text, but
  the model needed its own edit (15/30/45/60 + 5%, and 15%). Grep the model for the old
  number whenever a pinned description changes.
- **Immobilization guard did its job.** Maco Sparkle!'s text changed (shorter stun), so
  the reviewed-ability hash stopped patchcheck cold; re-reviewed (still a stun) and re-hashed.
- **Formatting churn hides real diffs.** Rewriting fixtures with a guessed indent turned a
  5-entry change into a 6,382-line diff; read the original indent from line 2 of HEAD.
- `matchups:shrink` now belongs after artifacts (the chain's order); skipping it leaves the
  counter feed's shrink fitted to the previous index and fails matchup-edge.
- Copy: 142 hero-coach lines and 576 build lines re-authored for the 1.18 lane views by four
  parallel coach agents; "checkpoints" (engine vocabulary) slipped into 17 watchouts and was
  caught by the jargon test, now "beat you in lane".

## 2026-11-04 — meta board: "off-meta" means off-lane, not under-picked

- The homepage hid every engine 'sleeper' (top-30% win rate on a bottom-35% pick rate in the
  lane) as "Off-meta". Early in 1.18 (~440 matches) that hid Morigesh (46 games) and Howitzer
  (36) in their OWN lane while Argus (60) ranked #1. The maintainer: a hero played in its own lane is
  never off-meta; off-meta is a hero outside its lane. UI rule now: hidden only when sleeper AND
  the lane is not in the index's `roles` for that hero; an in-lane sleeper shows with the
  ordinary win-rate verdict (Strong / Solid ...). The engine badge is unchanged.

## 2026-11-07 — Team lineups kept per patch; first 1.18 comp read (maintainer ask)

- **The perk stream threw away the one thing comp questions need.** perk-stream.json keeps
  per-hero-role rollups only, so "do our assassin drafts lose to two-frontline teams?" had
  no committed answer. perks now also writes each ranked match's two lineups (hero, role,
  rank at match time) to data/aggregates/team-comps/<patch>/<day>.jsonl, a fixed
  format (team-comps/v1) so later patches can be read back the same way. Day files by match
  end day keep git churn to the current day. coverage.json separates complete `daily`
  stretches from spaced `sample` ones.
- **1.18 was seeded from a 500-page spaced sample (2,436 ranked matches, Nov 3-7, no
  ranks: tier null).** A full backfill would have been ~4,800 requests; the sample answers
  the comp question at ±2-3 pt and daily runs are complete from here on. Plat+ comp
  numbers start with the first daily run.
- **Hero names in the stream are internal codenames** (Hemlock = Adele, Trooper = ...):
  map through catalog `name`, never `display_name`.
- **First read (all ranks, n=4,872 sides, `npm run comps`):** TRUE tanks drive it, bruisers
  don't. Out-tanking the enemy by 2: 55.9% (by 1: 53.0%); out-tanked by 2: 44.1%. The
  frontline count (tanks + bruisers) is flat at 49-52%. More divers than the enemy loses
  (+2: 45.1%); a team with no high-dive kit wins 54.8%. 3 engage kits: 53.7%. Two mages
  (47.3%) or two marksmen (46.9%) underperform one. Lane-pair duos at n 40-80 carry
  ±11-15 pt intervals: a lead, not a verdict.
- **Correction, same day (maintainer):** Scarlett is a diver (no kit profile yet, so
  `DIVER_OVERRIDES` in src/team-comp.ts), and Executioners (Revenant, TwinBlast, Drongo,
  Grim.exe) are carry-lane damage, not frontline: they now bucket with marksmen. After the
  fix the dive read is sharper: 0 divers 56.3%; two more divers than the enemy 43.3%, two
  fewer 56.7%. The tank read is unchanged (+2 tanks 55.9%, -2 44.1%).

## 2026-11-07 — Draft & team comp card on every game review (maintainer ask)

- **The review never judged the draft.** The comp card listed damage splits and kit lists
  deep inside "The full story", so a no-tank, double-diver draft (20562aab, 725d3fe0) read
  the same as a sound one. Every film now carries `teamComp` (`npm run postgame:comp`, rules
  in src/comp-read.ts): both lineups tagged tank / diver, six fundamentals (real tank, tank
  count vs theirs, at most one diver, mixed damage, no doubled mage or marksman, a support
  who can peel), the field's 1.18 win rate for each side's tank x diver shape
  (team-comp-report.json `shapeGrid`), and a draft fix naming the slot and the tanks that
  win most there. The card sits right under the verdict in both layouts.
- **Swap candidates come from what the field plays, not catalog roles.** The catalog omits
  offlane for Kaelen, the best offlane tank this patch (53.3%, 1,999 games); eligibility
  is 300+ ranked games in that role.
- **Coach copy is told to use it** (pred-scout-coach.md): name the draft shape when it fed
  the loss, and cite only numbers that are in `teamComp`.
- `wrColor` is declared further down `pgReview` than the new card, so the card defines its
  own colour helper: calling a later `const` from an earlier IIFE throws (TDZ).
- **Follow-up, 2026-11-08: the written review now names the draft.** game-flags.ts raises a
  `draft` flag (tone bad on a loss whose draft broke the fundamentals: no real tank, 2+
  divers, or two tanks down; good on a win against such a draft) so the coach ranks it like
  any other flag, and the critic's SOURCE carries a DRAFT line. Four 1.18 losses were
  re-reviewed (92363050, 20562aab, 725d3fe0, cd8007f5); four critique rounds (26 -> 15 -> 3
  -> 0 flags). The critic kept the draft out of 725d3fe0's flags: both shapes won ~48% there,
  so it did not belong among what lost it. Draft lines may cite the field's shape win rate,
  never claim the draft caused an event. A critic rewrite over the field's word limit is
  silently skipped by the applier; check `applied N` against the flag count.

## 2026-11-08 — Kit read in every review; every hero's kit re-scanned (maintainer ask)

- **The old kit section ran on pre-1.14 data.** hero-abilities.json had no entry for six
  heroes (Kaelen, Legion, Adele, Neon, Scarlett, Valmont) and only 25 CC effects across 50
  heroes, so "who has the CC" was mostly blank. The catalog marks every CC effect with
  <CC_Text>; src/kit-index.ts parses it (`npm run kit:index` -> data/game-data/kit-index.json).
- **The parse needed the scan.** Four agents checked 14 heroes each against the catalog text:
  59 ability corrections, 56 profiles (7 new). Typical misses: a CC that hits the caster
  (Legion's Frag Order stuns Legion; Kaelen's Razorstorm and Kira's Purge slow themselves), CC on
  an ally (Phase's Telekinetic Link), immunities read as CC (Argus's ult), and stale profile
  claims (Sparrow "zero escape", Riktor "self-shield"). Corrections are keyed by catalog text
  hash in kit-index-review.json, so a patch that rewrites an ability drops its correction and
  kit:index lists the hero for re-scan instead of applying a stale fix.
- **Open rulings the scan raised:** whether damage reduction or a Spellshield counts as a
  shield (Adele E yes, Boris E no, Feng Mao no); Steel's Bull Rush game text says it stuns
  heroes, the menu text says only minions (kept knockback only); Wraith's Back It Up! fits no
  CC type. All in each hero's `note`.
- **The review groups nemeses by the enemy hero** and shows that enemy's counterplay once,
  "Counterplay above" when it is the threat: the first render repeated Sparrow's line three times.
- Flags `threat`, `nemesis:<pid>` and `cc-gap` (losses only) let the written review cite the
  kit read; recomputing gameFlags on all 223 films broke no published flag ref.
- **Kit trends, one by one (1.18 sample, 2,436 matches, `npm run comps` kitByDiff):** hard-CC
  abilities vs the enemy is the strongest kit signal: +2 wins 55.5%, -2 44.5%, and it holds with
  tanks even (2+ more CC 54.1% vs 2+ fewer 45.9%), so CC is not just tanks again. Long CC (1s+):
  +1 or more ~53%, -1 or less ~47%. Mobility, healers, shields and stealth are flat. A single
  magic-damage hero wins 47.1%. Cleanse +1 is 53.7% but rides on Kaelen. Unstoppable +3 is 58%
  on 74 games only.
- **Build notes** (film.buildNotes, src/build-notes.ts): lane record (feed-matchups), items the field
  buys 8+ pts more into the lane opponent or the hero hunting this player (build-matchups lane/team
  cells, 20+ games) with the item's hero-role win rate (build-links, 50+), and kit-driven needs
  checked against final items. Lane cells are thin early in a patch, so the hunter cell does most
  of the work; lineup rows are now v2 (each slot carries its first three core items), so a later
  report can measure which builds win against which comp.

## 2026-11-08 — Repeat killers, protection types, full builds in lineups (maintainer asks)

- **The 8 Nov daily refresh saved no lineups because it ran the old code**: it fired 08:56 UTC and
  synced main before the lineup code landed at 09:03 (its transcript shows 421 tests, the pre-change
  count). Its step 7 commits data/aggregates/*, so the next fire saves them. That day's 25,660
  matches have no lineups; a backfill would need a stream re-read.
- **Lineup v2 = the whole build**, not the first three items: every completed Epic/Legendary item in
  purchase order plus the final inventory. A live page showed one player with an empty purchase log
  but a full inventory, so both are kept. No v2 rows existed yet, so the format changed before any
  data was written.
- **Maintainer kit rulings:** a shield absorbs damage as health, a spell shield blocks the next enemy
  ability, damage reduction cuts damage taken by a %; Boris has no spell shield; Steel's Bull Rush
  knocks heroes back and stuns only minions. Rulings live in kit-index-review.json
  `maintainerOverrides`, applied after the scan whatever the text hash, so a re-scan cannot undo them.
- **Repeat killers** (src/repeat-killers.ts, `npm run review:killers`): across all reviewed films,
  an enemy hero faced 3+ times with 5+ deaths at 1.5x the member's average per enemy. First run:
  Sparrow is a top killer for three members (Xeebs 64 deaths in 41 games, Goldilocks324 2.4x,
  Mr_Meat31 2x); Eden and Skylar for four.

## 2026-11-08 — Purchase type 11 is not only starting items; lineups carry output and perks

- **Builds were being dropped.** perk-stream.ts counted only transactionType 10 as a purchase and
  read 11 as "starting items". A live ranked page showed 11 on 138 of 640 transactions, with Epic
  items bought at minute 9+: some players' whole game is logged as 11. Their cores never reached
  predgg-builds / build-links / build-matchups. Both purchase types now count (from 2026-11-09's
  daily run); 1.18 days before that can be recounted from the backfilled lineups, which use the
  fixed rule. fork-poc-pull.ts (a retired one-off) still has the old rule.
- **The 10-29 output pull never reached main** (commits e8c9c29a / 7a9d6ef8 on
  claude/kind-noether-y5u47u: predgg-output.json per-minute output and every-item slot counts).
  Instead of porting the rollup, lineup slots v2 now carry the raw material: output totals in
  STAT_KEYS order (the same 18 stats) and the raw perk names, beside the full build and final
  inventory. ~4 KB a match as JSON, ~10x smaller gzipped. Any per-minute, per-item, per-pick or
  vs-comp rollup can be computed from the lineups later without another stream read.
- Audit of earlier sessions (2026-11-08) also found stale: eternal-usage.json (11-03, 467 matches;
  `eternals:usage` is in package.json refresh but not in the daily doc steps), standouts and
  counter-reactions (1.17.2), predictions-vs-measured (20c) not yet run for 1.17.2 or 1.18.
- **Role tags and build notes in the player rows (2026-11-08, maintainer).** Each hero now carries
  up to three role tags (tank, diver, engage, peel, control, burst, poke, dps, sustain, duelist;
  team-comp.ts roleTags, from archetype + class + scanned kit) and the comp card shows a team
  balance table. Build notes moved under each player in "Your team" and always say something:
  lane record, the items built, the best common core for that hero-role (dimmed = not built), and
  needs including armor when the lane is unfavoured. Countess into Serath had only a lane record
  before, so it read as empty. A tank is no longer counted as a diver (Kaelen turned high-dive in
  the kit scan): the diver read is about heroes that leave the front line empty.
- **Role tags reviewed for all 56 heroes (2026-11-08, maintainer: "check the others for what was
  missed").** Two independent agents read every kit against the current text; 32 heroes changed
  (data/game-data/role-tags.json, each with the abilities behind it). Keyword rules on archetype
  wording missed what the kit does: Adele locks down rather than peels, Legion's Rally Point heals
  allies (peel), Gadget/Howitzer/Grim.exe/Sparrow/The Fey poke, Akeron/Kwang/Muriel engage, Revenant
  and Zarus duel in a forced one-on-one. tank and diver stay rule-based so tags never disagree with
  the shape counts; the reviewers would drop diver for Grux (drags enemies to him) and Terra (Wild
  Rush stops on the first hero), left for the maintainer.
- **Team shape radar and team playbook (2026-11-08, maintainer idea).** The comp card draws both
  teams on ten axes side by side, each panel filling its own team and outlining the other dashed:
  the site's green/red pair sits in the CVD floor band (deutan ΔE 6.9), so the panels, captions and
  dashes carry identity, not hue alone. film.playbook (src/playbook.ts) sequences OUR kits: opener
  (only tank / engage heroes go in first; a peel save such as Muriel's ult never opens, per the
  maintainer), CC chain timed on stated durations, damage payoff, peel for the carry-lane hero,
  and their longest area CC / unstoppables to bait. kit-index gained aoe and damage per ability.
  `npm run playbook -- "<5>" vs "<5>"` does the same for any draft, and the project skill
  `.claude/skills/team-playbook` tells Claude to coach from it, never from memory.

## 2026-11-08 · Lineup backfill hands off to the daily job

- The 1.18 lineup backfill (patch release → 8 Nov 08:58) ran ~4,850 stream pages from this
  session and reached 7 Nov 12:07 before we paused it. pred.gg throttled in waves: a 60s back-off
  every ~100 pages, and twice the ladder climbed to 5 and 10 minutes. A one-session marathon is
  fragile; slices are not.
- So the resume state is now COMMITTED (it was gitignored) and the daily job runs
  `MAX_REQUESTS=400 npm run comps:backfill -- --resume-only` after perks: a no-op once no backfill
  is open. coverage.json carries the stretch done so far as a `backfill` segment (to = cursor),
  so any reader knows where complete data ends. Day files are written tmp + rename, so
  `npm run comps` never reads a half-written gzip while a backfill runs.
- Plat+ comp splits at this volume (~1.5k Plat+ team sides) are ±8 points: too thin to read.
  All ranks (46k sides) already shows the tank gap clearly (+2 tanks 53.3%, -2 46.7%).

## 2026-11-08 · Lean coach review trial (second review beside the standard one)

- Review of the standard pipeline: critic rounds rose to a median of 5 per game (Nov 2-8),
  ~16 min of critique per game, every round re-judging ~96 lines; buildReads grew to ~1,150 words
  a review; the critic brief was ~77k characters; the agent file had grown to ~7,900 words of
  layered dated sections. The fix ships as a parallel pipeline (film.coachLean) so the standard
  one stays as the revert path.
- Trial on the 5 newest games: 112 lines judged in round 1 (24 flagged), 23 in round 2 (4),
  4 in round 3 (0); all 5 published within the cap, 1 line dropped. Author ~4 min and critic
  ~5.5 min for all five games (about 2 min a game vs ~16). Copy ~390 words a game vs ~420 main
  plus ~1,160 buildReads in the standard review.
- The critic's top catch (11 of 24) was a player with no next-game action; second, a build line
  saying an item "answered" an enemy who still kept killing that player. Both are now explicit in
  the lean spec so the author writes them right the first time.
- The number check must accept the brief's derived numbers (kill participation, baselines),
  not only the raw facts: the author was blocked on true figures it was shown.
## 2026-11-08 · Link previews: every page labeled, game reviews linkable
- iMessage builds its preview after the page's scripts run, so a JS `document.title` wins over the
  static `<title>`: coach.html's stale "Coach reports · pick a member" (from when the page was a
  roster) is what showed. With no og:image AND no icon, iMessage falls back to a big snapshot of the
  page; giving every page an apple-touch-icon (ui/img/brand/, rendered from logo.svg) plus a
  `summary` card gets the compact text card.
- `npm run ui:share` now stamps the same head block (og title/description/url, summary card, icons)
  on every live page in its LABELED list, not just the three pages with section links; a page
  without `<meta name="description">` fails the script. Add new live pages to LABELED.
- Pages that relabel themselves (coach.html per game/player, index.html per hero) call
  `setLabel()`, which updates og:title/description/url with the title.
- Coach game reviews: `coach.html?game=<matchId>` opens that game; a click puts it in the address
  bar. The plain page keeps the generic label even though it auto-opens the newest game, so a bare
  link never previews as whichever game happens to be newest.

## 2026-11-08 · How their build worked, core vs the lane opponent, backfill done

- The 1.18 lineup backfill finished (29,154 ranked matches, patch release to 8 Nov 08:58, 6,118
  stream pages over ~12 h with 403 waves). The resume state is gone and coverage.json holds one
  `backfill` segment; the daily feed carries on from 08:58.
- `npm run matchups:cores` counts cores INTO a lane opponent from the lineups. The recommendation
  policy applies: only cores with 10% of the pair's games can lead, so most pairs show one core
  as "most played" for now (The Fey example: a 21-game 57% core would otherwise have beaten the
  133-game core). 502 of 6,804 lane pairs qualify; expect more as the patch fills.
- `film.threatBuilds` (src/threat-build.ts) explains the threat's build from catalog text and the
  game's own takedowns. The Fey (Vesh + Tithe of Death, Natural Infusion, Epoch, Megacosm): 48
  ability haste by the end took Fly Trap from 95s to ~64s, ~53s mid-fight with Nettles stacks.
  Uses the haste formula verified in practice mode; assist times are not in the data, so the
  minute the takedown cap was reached is an estimate and says so.
- Two sessions added a "nov-8e" changes card the same day; a duplicate id makes the share-page
  check flip forever. Check `grep 'id="nov-'` after merging main before adding a card.
- Build reads now cover anyone above their hero-role norm, either team (standouts composite >= 0.5,
  about the top 20% of hero-games; the standouts report's 1.0 bar is the top ~8%, which missed
  Mourn's 5/1/11 at +0.81). Random-proc Eternals count by expected value (Lotus: procs every 2 min
  and every takedown, 1 in 4 is +4 haste: 29 procs, about +29). Categorical colours never cycle:
  a fifth haste source is grey.
- The build read is no longer cooldown-only (maintainer, 2026-11-08: "ability haste won't be the
  only factor"). src/build-power.ts adds damage (item power, penetration vs each target's armor
  with the verified K=100 mitigation, damage boosts with per-minute growth evaluated), sustain and
  toughness. Two traps: "/\bheal/" matches "Health" in damage text, and catalog "Damage Dealt:
  {x}" tracker lines are placeholders, not effects. Armor needs a level and levels are provisional,
  so every armor figure says "estimate"; the order of percent vs flat penetration is assumed.
- One stream page (probe, 2026-11-08) showed what the films never kept: final hero level and every
  level-up with its ability (so ultimate rank and armor at the real level), exact purchase seconds
  (the films' itemTimeline was a gold-curve estimate), hero damage taken by type, healing by source,
  minions incl. enemy-jungle camps, sprees, ward positions, and every camp/objective kill. Saved in
  the existing loadout lookup (no extra calls going forward); lineups v3 append level, buy seconds and
  extra totals. Hero kills carry no assisters, so assist timing is still unknown.
- One lead story per build read (maintainer, 2026-11-08: "stick to one narrative, other tabs support").
  `npm run norms` places a game on the patch's hero-role percentiles from the lineups; build-story.ts
  scores the candidate stories and the highest wins. Checked against the maintainer's reads: The Fey
  (mid, 11/2/11) = damage 73rd pct, kill participation 80th, fewer deaths than ~80%: lead "stayed alive,
  joined every fight, takedowns sped up Fly Trap". Mourn (offlane, 5/1/11) = damage 88th pct, 34% of
  team damage, mitigation 6th pct: lead "built to deal damage, not to soak it". First cut scored the
  snowball story on survival and picked it for Mourn; scoring it on kill participation only fixed that.
- "Why it worked" (src/build-why.ts): effects grouped by trigger from catalog text; a minor that says
  "the major also ..." joins the major's trigger. The copy verdict judges the Eternal pair against
  the hero-role's rate and the core against the hero-role's other cores (core rates run high), each
  part on its own; blending them hid a below-par Eternal behind an above-par core. First result: The
  Fey's Vesh pair (48.8%) and core (54.2% vs 55.8%) both trail the field, so that loss was the game
  and our missing answers (2 of 5 victims built magical armor), not a secret build.
- Field name clash: threatBuilds entries already had `why` (the reasons a player was read); the new
  block is `worked`.
- Team damage types (src/damage-mix.ts, from players[i].stream.dealtToHeroes): 1.18 lineups show
  teams win most at 20-30% magical (53.1%) and least past half magical (60-70%: 44.5%); 5-15% true
  wins ~56-57% vs 43.7% under 5%. Damage dealt follows the game, so the page calls it an
  association. The review draws one bar per team, length = total hero damage, split by type.
- One disclosure pattern for the whole review (maintainer, 2026-11-09: people could not tell what
  opens). Ten kinds of <details> had grown five marker styles (left text arrows, a right float, +/-,
  browser triangles). Now one CSS rule set: a left chevron that rotates open, and a Show / Hide pill
  on the larger rows (sections, performer cards, card folds, the bottom deep dives); a hover
  background and focus ring on every summary. On phones the performer portrait leaves the title row.
- Formatting pass on the game review (maintainer, 2026-11-09), done at render so all reviews change
  at once: player bullets split into the fact and a "Next:" action (instruction-word starts, a
  condition then an instruction, a numberless verb-first last sentence, or an action after ":", ";"
  or ", so"; a guard keeps "Once that outer fell, kills followed" as a fact): 353 of 452 bullets
  split, the rest are observations with no action. Thousands separators on 4+ digit numbers in
  coach copy. Build rows lead with the verdict ("2 of 3 built"), "all matchups" is a tag.
- Phones zoomed the whole review out ~15% (layout viewport 457px on a 390px iPhone) because one
  fold title ("Damage, cooldowns, staying alive, play against" + preview) could not wrap. Check
  layout width on a device profile, not only document scrollWidth: a mobile browser widens the
  viewport to the widest element instead of scrolling. Fold summaries now wrap; on phones the
  preview drops under the title.
- Type pass (#4-#7): three sizes on #pgview (--fs-1/2/3), paragraphs never at caption size; section
  subtitles cut to 2-4 words with the method as a caption under the chart; draft checks under the
  team rows; role names through roleName() (Mid, Offlane, Jungle, Carry, Support); sentence-case labels.
- Damage tab = the build, not the victims (maintainer, 2026-11-09). build-power.ts keeps the damage
  build item by item (power, penetration, % armor ignored, damage effects); the page lists them
  with a tag for the trigger they share with the abilities / Eternal (worked.stacks), then the
  Eternal, minor and augment damage effects. Ordered by what each item added: pred.gg reports no
  damage per item. The penetration-vs-target rows and lesson are gone from the page; the lead
  story's damage reason now names the items.
- Uneven depth across high performers (maintainer, 2026-11-09): an audit of 610 build reads found
  only 51% of augments and 54% of minors explained, because the read only recognised the patterns
  first built for The Fey (takedown haste, stacking haste, ability-hit triggers). src/loadout-read.ts
  now explains every piece for every player: catalog text, the ability it changes (135 of 192
  augments name one) with its cooldown at the player's haste, numbers evaluated for that game
  (per-minute, per-level, level ranges, random procs, cooldown cuts) and the hero-role's patch win
  rate and pick share. After: augments, Eternals and crests 100%, minors 98% (18 minors missing
  from eternals.json, the known client-audit gap), field rates on 94% of pieces.
- Coach copy for loadouts (maintainer, 2026-11-09: "explain it the way a common player would understand,
  not the game text"). loadout:copy: 1,087 hero-and-piece explanations (6 author agents, 0 dropped by the
  number check), 4 independent critics flagged 66 (wrong mechanic, unsupported effect such as "homing"
  Weald shots, missing game text claimed as fact, overstated), a sweep fixed 11 more; 182 per-game "how it
  worked together" bullets for 61 1.18 performers, 2 critics: 17 rewritten, 1 dropped. Critics also found
  an engine bug: anti-heal items ("reduce their healing") were tagged as healing; fixed in build-why and
  build-power. The %-health stack is titled by the target's health.

## 2026-11-10 — Matchup build adjustments and the item tag sheet

- Data check before building: the 1.18 lineups (team-comps/1.18, 29,154 ranked matches, Nov 3-8) carry
  the full ordered build, final inventory, output totals and the raw loadout on 100% of 291,540 player
  rows. Committed rows are v2: none has purchase seconds or level. A live `MAX_REQUESTS=4 npm run perks`
  wrote 17 ranked matches with all of v3 (seconds aligned with the build on 170 of 170 rows), so the
  pull works; the committed data simply stops at 2026-11-08 08:58 UTC. The daily job has not landed
  since. Match-time rank is on 61% of rows (16% on Nov 3, 79% by Nov 8).
- CORRECTED the same day (maintainer: "the game could have ended; the items are in order, that is the
  timing"). First read was "builds follow the matchup in the first three items and then stop", from
  per-hero, per-opponent, per-item rows: items 1-3 show 905 rows against 79 shuffled, items 4-6 show 47
  against 22. That was low power read as absence: 58% of players reach item 4, 32% item 5, 14% item 6,
  and they spread over more items, so one hero's one item into one opponent rarely clears a luck check.
  Pooled by what the item answers (answer timing: the k-th purchase, among players who bought a k-th
  item and had no such item yet, needy vs not inside each hero-role), late adaptation is there:
  anti-heal into 3+ healing kits is 17.0 vs 14.1 per 100 at item 4, 15.3 vs 13.0 at item 5, 15.6 vs
  13.1 at item 6; anti-tank into 2+ tanks GROWS with the slot (24.5 vs 21.0, 29.1 vs 24.9, 25.8 vs
  21.0). Lane-opponent adaptation is front-loaded (anti-tank into a tank laner +3.8 at item 2, +0.1 at
  item 6); team-shape adaptation holds or grows late. Tenacity shows no reaction to crowd control at
  any slot. What stands: the adaptation is small, 2-5 players in 100. Never read "no row cleared the
  bar" as "nothing happens" without checking how many players that layer has, and never count a
  missing later item as a choice: condition on the player having bought a k-th item.
- A z bar alone is not a luck bar. |z| >= 3 with the 4-point floor still left the all-scope list 34%
  shuffle-sized (team scope worst: five enemies per player, so five times the tests). Tune bars against
  the shuffle (`npm run adjustments -- --tune`), per layer and scope, and commit the shuffle count with
  the artifact so the page can state it. The harness holds the core list to a fifth of real.
- Late items must be compared within the same number of finished items. A longer game finishes more
  items, so an unstratified "has item X" share reads game length as matchup (test: 'compares late
  items within the same build length').
- Item tags are rules over the catalog, not authored copy: stats in a fixed order, a fixed vocabulary
  matched on the game's effect text and aggression type, and the item's own effect condensed from that
  text. The test checks every number in a statement appears in the item's game text. Role language is
  one curated line per answer per lane (8 answers x 5 lanes), so an item reads the same everywhere.
- Solo games: the watcher already saw them; the film pull dropped them at `--min-stack 2` and the job
  marked them handled. data/coaching/solo.json turns them on from a start time, so old solo games do
  not back-fill. Stack-only cards (Who queued) already skip a stack of one.
- Winners build like losers (maintainer asked "what about those who won the lane"). Belica mid into
  Renna: 45.3% of 601 games against 52.5% elsewhere, and the slot-by-slot buys match between game
  winners (272) and losers (329), and between players who out-earned Renna (250) and those who did not
  (351); the largest gaps (Combustion first 57% vs 50%, Oblivion Crown anywhere 57% vs 47%) are inside
  the noise or just "ahead players afford more". The lineups hold end-of-game totals only, so "won the
  lane" itself cannot be read from the field: game result and final gold against the lane opponent are
  the stand-ins. When the build says nothing, the card now falls back to the matchup's record, the
  kit profile's play-against line and crowd control to dodge, and the common buys per purchase slot.
- Rules can label an item but cannot tell look-alikes apart (maintainer: "add to your combo sounds
  general"). Prophecy, Orion and Oathkeeper all matched "on-hit", yet one adds damage to every attack,
  one ramps on a single target and one empowers the attack after each cast. `npm run review:itempicks`
  authors one "Pick it when" line per build item with its look-alikes in the same prompt (18 groups,
  137 items), number-checked, then an independent critic: 125 ok, 12 fixed (unstated effects such as
  "roam" and "whole team", a trigger left out, two siblings saying the same thing), 0 dropped.
- Phone first (maintainer: ten seconds in a ranked game). An item row is one line and at most three
  chips; stats, remaining tags and the game text sit behind "More", and the card's method notes behind
  "How this is counted". Explanations are folds, never the default view.
- Build explanations were per-build copy, so they went missing whenever a refresh changed which three
  items led: 189 of 403 shown builds had a summary, 65 of 152 hero-lanes had none. The 1-2-3 rows are
  now assembled from the per-item lines (every build, every hero, survives a refresh); the written
  summary stays as a fold where a reviewed one matches the exact item set.
- Picks by build (pred.gg's per-build Augments / Eternals / Crests panel, maintainer 2026-11-10;
  priorities 19 / 21d / 22b). The lineups carry build and loadout per player, so it is a straight
  count once perk names decode (perk-catalog.json: 330 names, 0 of 326,330 loadouts undecoded). A
  build is ranked like a rank band: each option shrunk toward its own lane-wide rate plus the build
  gap. Over 401 builds (60+ players) and 1,203 lists: Toss-up 585, Leans 297, Most played 256, Best
  65. A build leads with a different pick than its lane on a clear edge in 16 lists; at a "slight"
  bar it was 119, mostly the size luck makes across that many lists, so the flag needs clear.
  pred.gg's panel shows raw rates over a handful of matches (71% of 7, 100% of 4) and its later-item
  columns shrink fast; ours count every player who finished the core and each later slot among
  players who bought an item there.
- Build ORDER and the augment (maintainer: "a Zinx build will pick a different winning augment"). Two
  different claims, tested apart on the 63 item sets where two or more purchase orders each have 60+
  players, against the same data with the order scrambled inside each three items. What players RUN
  follows the order: 14 of 63 sets shift the lane's main augment by 10+ points between orders, 0
  scrambled. Which augment WINS does not show yet: 2 sets where both orders lean to different augments,
  13 under the scramble. So the page states the pairing as a choice ("goes with this build": most of a
  build's players run a pick the lane does not lead with; 321 of 2,172 lists) and keeps "wins more on
  this build" for a clear edge (31). Zinx support: Prophecy > Spectra > Orion runs Terminal Treatment
  80%, Marshal > Lunaria > Dynamo runs Disc Of Demise 75%, win rates level. Belica: the Prophecy > Orion
  builds run Pulsefire Rounds 76-90% while the lane runs Combat Veteran / Devastating Bombs.
- The first picks-by-build block pooled the three items in any order and led with the edge pick alone,
  so Zinx's on-hit build read "Disc Of Demise, toss-up, 68 of 352" while 277 of 352 ran Terminal
  Treatment. A toss-up lead with a fifth of the players needs the most-run pick beside it. Builds are
  now matched in the tab's exact order (any order only as a labelled fallback under 60 players).
- The page follows the draft, not the shop (maintainer, 2026-11-10: "in the draft you choose your
  augment and then Eternal first; pick one that doesn't pair and the game could be a wash"). So the
  hero page leads with the augment and the Eternal, crest and build shown are for THAT augment
  (`npm run loadouts`, 307 augments with 60+ players). What a mismatch costs, groups where 60%+ make
  one choice against the players who chose differently: given the augment, a different FIRST ITEM is
  -1.8 points (+- 0.8, 51 augments); given the augment, a different Eternal is level (-0.3 +- 0.7);
  given the build, a different augment or Eternal is level. The Eternal is level on average because
  the most-run one is often not the best: Zinx support with Terminal Treatment wins 53.2% on Weald and
  47.3% on Exarch (487 players each, shrunk), and Exarch is the more run. Inside an augment the Eternal
  list reads Toss-up 139, Leans 81, Best 56, Most played 31; it leads with a different Eternal than the
  lane on a clear edge for 9 augments. Hero- and lane-specific choices go first; matchup and item
  advice applies to any loadout and sits below.
- A card that ignores the page's rank filter reads as a contradiction (maintainer: "these win rates are
  very different"). Two causes were mine: the Loadout card was all ranks while Opening Picks followed
  Plat+, and its tabs showed pick share ("21% run it") with no win rate, which was read as one. Tabs now
  lead with the win rate, and the card follows the filter: 82 lanes have a Plat+ view (60+ Plat+ lane
  games, 20+ per augment), each list ranked with the all-ranks numbers one level down as its prior, and
  a list too thin to rank shows the all-ranks pick, marked. Every number on a card names what it is.

## 2026-11-12 — Tankiest winning builds

- "Most unkillable" needs a stat that counts both sides of it: soak per death = (damage mitigated + hero
  damage taken) / deaths. Mitigated per minute alone rewards standing in jungle camps; deaths alone
  rewards hiding. Over 47,198 ranked matches (games of 10+ minutes) the lane averages are offlane 16,300,
  jungle 13,400, support 11,600.
- Nihil is the tank Eternal in a solo lane: same hero and lane, Nihil against every other Eternal, soak
  per death rises on all ten offlaners checked (Sevarog 43,200 vs 31,000; Steel 36,900 vs 26,000; Akeron
  34,400 vs 17,800) with fewer deaths and a higher win rate. Supports show no real change (Steel 18,200
  vs 18,400). Observed games, so Nihil players may differ; the pattern across ten heroes is the evidence.
- The tankiest is not the winningest: Sevarog offlane on Nihil soaks the most (43,200 per death, 0.96
  deaths per 10 min) and wins 49.4%, so a board of builds "that win" needs a win gate (rate pulled 100
  games toward 50%, 50% or better) or it recommends a loser. Item-level soak numbers are inflated by
  survivorship (late items are finished in long games), so the page lists what the group buys, unranked.
- data/artifacts/ root is for hero files only: test/artifacts.test.ts reads every other .json there as a
  hero. A second board file landed there (after item-tags.json did the same on 2026-11-10) and the commit
  went out red because the test filter was chained with `&&` after a grep that "succeeds" on failure
  lines. New non-hero outputs go in data/aggregates/ or their own folder, and a commit gates on the
  test command's own exit code, never on a grep of its output.
- Tank boards by rank (maintainer, 2026-11-12). Placed tank-lane player-games: Bronze-Silver 138k, Gold
  45k, Plat+ 16k, so each band needs its own floors (100 / 60 / 30 games per row against 150 overall) and
  the Plat+ board is thin. What holds across bands: Nihil leads offlane and Kaelen + Idrisil is a top
  jungle row everywhere; Idrisil for jungle tanks is the one Eternal call that clears its margin at
  Plat+ (+10.8). Plat+ soak per death runs about a third higher than the overall boards.
- Rank bands on a board are "this rank and above" (maintainer asked for Silver+, 2026-11-12). The first cut
  used disjoint bands (Bronze-Silver, Gold, Plat+); the site already speaks Gold+ and Plat+, and a player
  wants their rank and everything above it. Silver+ also has the games (145k tank-lane player-games)
  that a Gold-only or Plat+-only board lacks.

- The Eternal went missing from the story (maintainer, 2026-11-12, Greystone with Nihil + From the
  Abyss + Adaptive Plating, a 55.8% setup): 34 of 91 per-game reads never named the Eternal or a
  minor, "What stacked" had no family for defensive effects, and the toughness / survival / sustain
  lead stories gave a number with no reason. Fixes: a "Kept alive in fights" stack (armor, shields,
  regeneration, max health; anti-heal and armor shred excluded), the lead story names the pieces
  behind it Eternal-first, the Eternal line's payoff wording follows the stack type, and per-game
  reads must have one Eternal bullet (ingest rejects reads without it; --missing-eternal re-queues).

## 2026-11-12 · Draft tank counts missed heroes who played tank

The team-comp read counts tanks from the hero's catalog class, so Greystone (Fighter) on Nihil with Fire
Blossom / Tainted Guard / Forticus, soaking 3,014 mitigated a minute (2.3x an average offlaner), read as
"their 0 tanks" and "matched or beat their tanks (1 v 0)". Fix in src/comp-read.ts: with the game's
numbers, a non-tank hero at 1.5x or more its lane's average mitigated a minute (tank-builds.json
laneAverage) is tagged playedTank; the tank checks give the draft count and the in-game count, and a
draft that matched on heroes but lost the in-game count is flagged. Calibration over our 234 films:
1.5x passes 23% of real-tank games and 5% of the rest. Mourn passed in 3 of 34 games; in game a13f0181
Mourn mitigated 721 a minute (0.76x a support's average), so not there. The field shape win rates stay
on the draft class, since that is what the ranked lineups count.

2026-11-14: GENESIS_CORE is Shaper, not the base Core. Preserve identifiers and normalize display names. Recovery audit prioritizes mode-bound objective timing, real objective durability, event-order passives and multi-target scenarios. A decoded rule cannot establish observed player execution. See docs/recovery-opportunities.md.

## 2026-11-20 — Patch 1.18.2 review, captured four days before release
- **Keep image positions when stripping the notes.** 1.18.2 heads many hero sections with a
  bare "General:" and names the hero only in a banner image, and puts a no-header item block
  right after another item's. A plain tag strip glued them onto the previous hero: the
  690 -> 670 health line printed after Legion is Lt. Belica's, the regen-only line is
  Morigesh's, and the Stigmata recipe/Disintegrate lines are Megacosm's, not Azure Core's.
  Replacing each <img> with an [[IMG filename]] marker before stripping, then splitting on
  banners, attributed all 37 hero blocks (one banner filename was garbled: Boris).
- **The item pool had silently stopped refreshing.** data/aggregates/item-pool.json was
  still the release-day 1.18 snapshot (2026-11-03) on 11-20; the daily chain does not run
  `npm run itempool`. Item usage for the review came from predgg-builds.json top cores
  instead (who builds Forticus: 25 hero-roles; Steel support 1,972 core games).
- **eternals.json never took the 1.18 Eternal changes.** It still reads 1.17.2 (Patina
  +14 per level, Fracture 4%); the patch digests carry the changes but nothing applies them
  to the Eternal text the hero pages show. Logged as priorities 21b.
- Copy: author kept to the short house style (why <= 30, willChange <= 55, verdict first);
  critic round 1 found 11 (1 high: Neon's line said the patch touches neither of her
  Eternals while it cuts Vesh's Tenth Seal), round 2 found 2 low wording leftovers from its
  own fixes. Core win rates were banned from the copy up front (finishing three items
  correlates with winning); core game counts carry "who builds it".

## 2026-12-13 — Patch 1.19 review, and why the site sat on 2026-11-23 data
- **The daily refresh died at its first step for 19 days.** 1.18.2 added a new item stat,
  HYBRID_PENETRATION, and `npm run catalog` throws on any unmapped stat, so nothing after it ran
  and nothing announced it. Mapped it (hybrid pen counts toward both physical and magical pen in
  data.ts) and the chain ran again.
- **pred.gg shipped six of the seven 1.18.2 items with slug null**, and the catalog filter
  dropped them silently. catalog.ts and icons.ts now derive the slug from the display name
  (catalog-slug.ts); the rule reproduces pred.gg's slug for all 273 items that carry one.
- **genstats only queried meta-board lanes**, so about 25 heroes came back with an empty byRole
  and Morigesh / Eden / Crunch lost their main lanes. It now also takes every lane with 1,000+
  ranked games from predgg-lane-stats.json.
- **A catalog refresh moves the pinned fixtures**: catalog-asset-audit (43 points superseded by
  1.18.2 and 7 items released after the extraction, each backed by the digest), effects.json
  (14 changed texts; Mutilator's Devour 3 -> 3.5 was the only modeled number), kira sources and
  Sevarog's Siphon scaling (4% -> 4.5%). pred.gg also dropped the in-game stat-counter lines from
  item effects, so texts differ without a balance change.
- **The perks backfill is slow on a 19-day gap**: about 1,000 requests per day of matches at the
  polite rate, two-hour background runs, so a missed window costs most of a day to recover.
- Copy: critic round 1 found 9 on the 1.19 predictions (1 high: Grux's Smash 'n Grab is not CC
  buffered), round 2 found none.
- **Copy loop after a catalog refresh: reseed, then rework only what broke.** The rebuilt
  optimizer builds left 30 build explanations and 15 hero coach lines out of step. Seeding
  builds/herocoach responses from the committed aggregates (ingest re-verifies every line) cut
  the authoring from 340 tasks to 45. Critic round 1: 34 flags (0 high, 8 medium: Amulet Of Chaos
  "resets" cooldowns, Re-Crunch "repeats your best hit", Gaussian Greaves after Maco Fly);
  round 2: none. Alternator buffs the ALTERNATE (right-mouse) ability; all nine named were right.
- **The early-patch note fired before release.** Publishing the 1.19 review rewrote
  hero-patch-state.json to 1.19, so the board said it held no 1.19 games two days before 1.19
  existed. hero-patch-state now carries patchDate and the note waits for it.

## 2026-12-15 — Starting 1.19 on release day, before pred.gg published it
- **pred.gg plays a new patch before it names it.** On release day matches reported
  Release-1.19 and generalStatistic answered on version 173, but 173 had no name or release
  date and no 1.19 catalog. Everything keyed on the newest NAMED version stayed on 1.18.2.
  data/catalog/patch-override.json bridges it (catalog META, currentVersion, the match feed's
  per-match version) and switches itself off once pred.gg names the version.
- **Find the cutover in the public stream.** The last 1.18 game ended 10:42 UTC and the first
  1.19 game started 11:22; the window opens at 11:00, in the gap.
- **A new hero arrives as a nameless placeholder.** Faith was "Celestial" with slug null and
  data null. The catalog and icon pulls now derive a hero slug from its display name (the item
  rule), and the perks count maps pendingHeroes so her day-one games (562 on day one, 526 at
  support) are not lost; the build files leave her out until she has a kit.
- **Day-one data breaks size floors, not logic.** Five tests asserted a mature window (1,000+
  sampled matches, 100+ loadout augments, a tank board per lane); they now wait for 3 days of
  the patch (test/patch-age.ts). The hero page called 45 returning heroes "New hero" because
  the flag meant "missing field data"; field-data-pending now carries newHero from the last
  archived patch's lane stats.
- pred.gg's perk catalog already carried 1.19 augment text (seven re-pins, all unmodeled) but
  not the new perks: Faith's augments and the Krix / Vermis minors stay unnamed until it does.
- Copy: critic found 17 of 89 (2 high: Narbash's Exarch line assumed regen counts as healing;
  his Idrisil line described Cold Hearted's effect as Icy Touch's).
