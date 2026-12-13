// Shared by catalog.ts and icons.ts (catalog.ts runs its pull on import).
/** pred.gg's item slug form: "Berserker's Axe" -> "berserkers-axe". */
export function itemSlugFromName(name: string): string {
  return name.toLowerCase().normalize('NFKD').replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

