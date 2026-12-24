import type { ProductRecord } from "@/data/products";

export interface LookPin {
  id: string;
  /** Slug of an existing record in PRODUCTS. Product facts are never repeated here. */
  productSlug: string;
  /** Must match a colorway name on the product record. */
  colorway: string;
  /** What the pin is attached to, in plain words. */
  garment: string;
  /** Position on the figure image, in percent of its width and height. */
  x: number;
  y: number;
}

export interface Look {
  id: string;
  name: string;
  occasion: string;
  note: string;
  /** Backdrop colour behind this look. */
  tone: string;
  image: {
    src: string;
    srcSmall: string;
    alt: string;
  };
  collection: { label: string; href: string };
  pins: LookPin[];
}

export interface ResolvedPin extends LookPin {
  product: ProductRecord;
}

export interface ResolvedLook extends Omit<Look, "pins"> {
  pins: ResolvedPin[];
}

/** Every runway image shares this canvas, so figures keep one scale and one floor line. */
export const LOOK_IMAGE_SIZE = { width: 900, height: 1600 } as const;

const runwayImage = (file: string, alt: string): Look["image"] => ({
  src: `/images/runway/${file}.webp`,
  srcSmall: `/images/runway/${file}-480.webp`,
  alt,
});

export const LOOKS: Look[] = [
  {
    id: "clubhouse-navy",
    name: "Clubhouse Navy",
    occasion: "Premium men's",
    note: "A navy quarter-zip over a white polo with stone trousers. It works on the first tee and it works at dinner.",
    tone: "#ebe6db",
    image: runwayImage(
      "premium-mens",
      "Male golfer in a navy quarter-zip over a white polo, stone trousers and white golf shoes",
    ),
    collection: { label: "All men's picks", href: "/best-mens-golf-quarter-zips/" },
    pins: [
      {
        id: "quarter-zip",
        productSlug: "peter-millar-perth-performance-quarter-zip",
        colorway: "Navy",
        garment: "Quarter-zip",
        x: 50,
        y: 30,
      },
    ],
  },
  {
    id: "morning-tee-time",
    name: "Morning Tee Time",
    occasion: "Women's",
    note: "A light blue-toned layer with a white zip, worn with a pleated skort. For mornings that warm up by the turn.",
    tone: "#e4e6e5",
    image: runwayImage(
      "womens-course",
      "Female golfer in a slate blue quarter-zip with a white zip, white pleated skort and white golf shoes",
    ),
    collection: { label: "All women's picks", href: "/best-womens-golf-quarter-zips/" },
    pins: [
      {
        id: "quarter-zip",
        productSlug: "nike-victory-womens-dri-fit-quarter-zip",
        colorway: "Thunder Blue",
        garment: "Quarter-zip",
        x: 46,
        y: 32,
      },
    ],
  },
  {
    id: "fairway-green",
    name: "Fairway Green",
    occasion: "Contemporary men's",
    note: "Deep green against clean white trousers. One strong colour, and nothing else competing with it.",
    tone: "#e3e5dc",
    image: runwayImage(
      "contemporary-mens",
      "Male golfer in a dark green quarter-zip, white trousers, white cap and white golf shoes",
    ),
    collection: { label: "All men's picks", href: "/best-mens-golf-quarter-zips/" },
    pins: [
      {
        id: "quarter-zip",
        productSlug: "adidas-ultimate365-classic-quarter-zip",
        colorway: "Collegiate Green",
        garment: "Quarter-zip",
        x: 48,
        y: 32,
      },
    ],
  },
  {
    id: "summer-evening",
    name: "Summer Evening",
    occasion: "Lightweight layers",
    note: "Grey over white with navy shorts. The layer you carry in the bag all day and want by the last few holes.",
    tone: "#ece8df",
    image: runwayImage(
      "summer-layer",
      "Male golfer in a light grey quarter-zip over a white polo, navy shorts and white golf shoes",
    ),
    collection: { label: "Lightweight picks", href: "/lightweight-golf-quarter-zips/" },
    pins: [
      {
        id: "quarter-zip",
        productSlug: "adidas-lightweight-upf-golf-quarter-zip",
        colorway: "Heather Grey",
        garment: "Lightweight quarter-zip",
        x: 50,
        y: 32,
      },
    ],
  },
  {
    id: "frost-delay",
    name: "Frost Delay",
    occasion: "Winter",
    note: "Taupe knit, a cream base layer and a navy beanie. Dressed for the round everyone else cancelled.",
    tone: "#e6e1d8",
    image: runwayImage(
      "winter-round",
      "Male golfer in a taupe knitted quarter-zip over a cream base layer, navy trousers, navy beanie and brown golf shoes",
    ),
    collection: { label: "Winter picks", href: "/golf-quarter-zips-for-winter/" },
    pins: [
      {
        id: "quarter-zip",
        productSlug: "under-armour-sweaterfleece-quarter-zip",
        colorway: "Timberwolf Taupe",
        garment: "Fleece quarter-zip",
        x: 50,
        y: 32,
      },
    ],
  },
  {
    id: "cold-links",
    name: "Cold Links",
    occasion: "Women's winter",
    note: "A charcoal midlayer over a white roll-neck, with somewhere to put your hands between shots.",
    tone: "#e5e5e2",
    image: runwayImage(
      "womens-winter",
      "Female golfer in a charcoal quarter-zip midlayer over a white roll-neck, ecru trousers and white golf shoes",
    ),
    collection: { label: "Winter picks", href: "/golf-quarter-zips-for-winter/" },
    pins: [
      {
        id: "midlayer",
        productSlug: "footjoy-womens-thermoseries-quarter-zip-midlayer",
        colorway: "Charcoal Heathered",
        garment: "Thermal midlayer",
        x: 50,
        y: 32,
      },
    ],
  },
  {
    id: "rain-or-shine",
    name: "Rain or Shine",
    occasion: "Wet-weather layering",
    note: "A half-sleeve rain shell over a long-sleeve quarter-zip. Two layers, each doing its own job.",
    tone: "#e1e5e7",
    image: runwayImage(
      "wet-weather-layers",
      "Male golfer in a navy half-sleeve rain shell over a pale blue long-sleeve quarter-zip, grey trousers and white golf shoes",
    ),
    collection: { label: "Premium picks", href: "/premium-golf-quarter-zips/" },
    pins: [
      {
        id: "shell",
        productSlug: "zero-restriction-power-torque-waterproof-quarter-zip",
        colorway: "Navy / White",
        garment: "Rain shell",
        x: 50,
        y: 36,
      },
      {
        id: "midlayer",
        productSlug: "peter-millar-stealth-performance-quarter-zip",
        colorway: "Blue Frost",
        garment: "Quarter-zip underneath",
        x: 72.6,
        y: 41,
      },
    ],
  },
];

/** Joins looks to live catalogue records. A bad slug or colour fails the build, not the visitor. */
export function getResolvedLooks(products: ProductRecord[]): ResolvedLook[] {
  return LOOKS.map((look) => ({
    ...look,
    pins: look.pins.map((pin) => {
      const product = products.find((item) => item.slug === pin.productSlug);
      if (!product) {
        throw new Error(`Look "${look.id}" points to an unknown product: ${pin.productSlug}`);
      }
      if (!product.colorways.some((color) => color.name === pin.colorway)) {
        throw new Error(`Look "${look.id}": ${product.name} has no colorway "${pin.colorway}"`);
      }
      return { ...pin, product };
    }),
  }));
}
