export const ACQUISITION_BRANDS = [
  { slug: "under-armour", name: "Under Armour", aliases: ["under armour", "under armour golf", "ua"] },
  { slug: "nike", name: "Nike", aliases: ["nike", "nike golf"] },
  { slug: "adidas", name: "adidas", aliases: ["adidas", "adidas golf"] },
  { slug: "puma", name: "PUMA", aliases: ["puma", "puma golf"] },
  { slug: "callaway", name: "Callaway", aliases: ["callaway", "callaway apparel", "callaway golf"] },
  { slug: "galvin-green", name: "Galvin Green", aliases: ["galvin green"] },
  { slug: "footjoy", name: "FootJoy", aliases: ["footjoy", "foot joy", "fj"] },
  { slug: "ping", name: "Ping", aliases: ["ping", "ping golf"] },
  { slug: "peter-millar", name: "Peter Millar", aliases: ["peter millar"] },
  { slug: "travismathew", name: "TravisMathew", aliases: ["travismathew", "travis mathew"] },
  { slug: "j-lindeberg", name: "J.Lindeberg", aliases: ["j.lindeberg", "j lindeberg", "jlindeberg"] },
  { slug: "ralph-lauren", name: "Ralph Lauren", aliases: ["ralph lauren", "rlx", "polo ralph lauren"] },
  { slug: "oscar-jacobson", name: "Oscar Jacobson", aliases: ["oscar jacobson"] },
  { slug: "greg-norman", name: "Greg Norman", aliases: ["greg norman"] },
  { slug: "zero-restriction", name: "Zero Restriction", aliases: ["zero restriction"] },
  { slug: "cutter-buck", name: "Cutter & Buck", aliases: ["cutter & buck", "cutter and buck", "cutter buck"] },
  { slug: "sunderland", name: "Sunderland", aliases: ["sunderland", "sunderland of scotland"] },
  { slug: "lyle-scott", name: "Lyle & Scott", aliases: ["lyle & scott", "lyle and scott", "lyle scott"] },
  { slug: "glenmuir", name: "Glenmuir", aliases: ["glenmuir"] },
  { slug: "macade", name: "Macade", aliases: ["macade", "macade golf"] },
  { slug: "maelreg", name: "MAELREG", aliases: ["maelreg"] },
] as const;

export function slugifyBrand(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function resolveBrand(value: string | undefined): { slug: string; name: string } | null {
  const raw = value?.trim();
  if (!raw) return null;
  const needle = raw.toLowerCase().replace(/[^a-z0-9&]+/g, " ").trim();
  for (const brand of ACQUISITION_BRANDS) {
    if (brand.aliases.some((alias) => needle === alias || needle.includes(alias))) {
      return { slug: brand.slug, name: brand.name };
    }
  }
  return { slug: slugifyBrand(raw), name: raw };
}
