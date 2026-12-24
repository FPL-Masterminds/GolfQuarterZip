import { LOOKS } from "@/data/looks";

/** Products the current homepage and runway already depend on. */
export const PROTECTED_PUBLIC_SLUGS = new Set([
  "peter-millar-perth-performance-quarter-zip",
  "adidas-womens-ultimate365-textured-quarter-zip",
  "footjoy-thermoseries-textured-half-zip",
  "callaway-lightweight-quarter-zip-pullover",
  "peter-millar-stealth-performance-quarter-zip",
  "travismathew-cloud-quarter-zip-2-0",
  "under-armour-drive-midlayer-mens",
  "nike-victory-womens-dri-fit-quarter-zip",
  "under-armour-drive-midlayer-womens",
  "footjoy-womens-thermoseries-quarter-zip-midlayer",
  ...LOOKS.flatMap((look) => look.pins.map((pin) => pin.productSlug)),
]);
