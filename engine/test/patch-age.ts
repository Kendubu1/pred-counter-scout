// How much of the current patch the committed match data covers. On release day the boards
// start over (maintainer, 2026-12-15), so floors that assume a full window (1,000+ sampled
// matches, 100+ augments with loadouts, a tank board in every lane) wait until it is MATURE.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const st = JSON.parse(readFileSync(path.join(ROOT, 'data/aggregates/perk-stream.json'), 'utf8')) as { patchReleasedAt: string; window: { to: string } };
export const PATCH_DAYS = (Date.parse(st.window.to) - Date.parse(st.patchReleasedAt)) / 86_400_000;
export const MATURE = PATCH_DAYS >= 3;
