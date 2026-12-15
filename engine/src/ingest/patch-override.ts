// Release-day bridge: data/catalog/patch-override.json (see its note).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../data/catalog/patch-override.json');

export interface PatchOverride {
  patch: string;
  versionId: number;
  releasedAt: string;
  pendingHeroes?: Record<string, string>;
}

export function readPatchOverride(): PatchOverride | null {
  if (!existsSync(FILE)) return null;
  return JSON.parse(readFileSync(FILE, 'utf8')) as PatchOverride;
}

/** The override while pred.gg has not named a version at or past it; null once it has. */
export function activePatchOverride(namedVersionIds: (string | number)[]): PatchOverride | null {
  const o = readPatchOverride();
  if (!o) return null;
  return namedVersionIds.some((id) => Number(id) >= o.versionId) ? null : o;
}
