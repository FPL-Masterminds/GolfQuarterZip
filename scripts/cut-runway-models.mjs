/**
 * Cuts runway styling photographs out of their flat studio backdrop and places every
 * figure on an identical 9:16 canvas: same floor line, same centre, consistent height.
 *
 * Usage: node scripts/cut-runway-models.mjs <folder containing the raw images>
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const RAW_DIR = process.argv[2];
const OUT_DIR = path.resolve("public/images/runway");
const CANVAS = { width: 900, height: 1600 };
const FLOOR_Y = 1580;

const MODELS = [
  { raw: "look-1-raw.jpg", out: "premium-mens", key: "green", height: 1540 },
  { raw: "look-2b-raw.jpg", out: "womens-course", key: "green", height: 1470 },
  { raw: "look-7-raw.jpg", out: "contemporary-mens", key: "magenta", height: 1550 },
  { raw: "look-6-raw.jpg", out: "summer-layer", key: "green", height: 1540 },
  { raw: "look-3-raw.jpg", out: "winter-round", key: "green", height: 1540 },
  { raw: "look-4-raw.jpg", out: "womens-winter", key: "green", height: 1475 },
  { raw: "look-5-raw.jpg", out: "wet-weather-layers", key: "green", height: 1545 },
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const keyAmount = (key, r, g, b) =>
  key === "green" ? g - Math.max(r, b) : Math.min(r, b) - g;

async function cut({ raw, out, key, height }) {
  const { data, info } = await sharp(path.join(RAW_DIR, raw))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const rgba = Buffer.alloc(w * h * 4);
  let left = w;
  let right = 0;
  let top = h;
  let bottom = 0;

  for (let y = 0; y < h; y++) {
    // The backdrop drifts slightly from top to bottom, so sample it on every row.
    const edge = [[0, 0, 0], [0, 0, 0]];
    for (let s = 0; s < 12; s++) {
      for (let c = 0; c < 3; c++) {
        edge[0][c] += data[(y * w + 2 + s) * 3 + c] / 12;
        edge[1][c] += data[(y * w + w - 3 - s) * 3 + c] / 12;
      }
    }
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const t = x / w;
      const bg = [0, 1, 2].map((c) => edge[0][c] * (1 - t) + edge[1][c] * t);
      const px = [data[i], data[i + 1], data[i + 2]];
      const ratio = keyAmount(key, ...px) / keyAmount(key, ...bg);
      const alpha = clamp((1 - ratio - 0.16) / 0.72, 0, 1);
      const o = (y * w + x) * 4;
      if (alpha === 0) continue;

      let [r, g, b] = px.map((v, c) => clamp((v - (1 - alpha) * bg[c]) / alpha, 0, 255));
      if (key === "green") {
        g = Math.min(g, Math.max(r, b));
      } else {
        const spill = Math.max(0, Math.min(r, b) - g);
        r -= spill;
        b -= spill;
        // Removing magenta leaves half-covered edge pixels slightly green.
        if (alpha < 0.98) g = Math.min(g, (r + b) / 2 + 12);
      }
      rgba[o] = r;
      rgba[o + 1] = g;
      rgba[o + 2] = b;
      rgba[o + 3] = Math.round(alpha * 255);
      if (alpha > 0.6) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
  }

  const figure = { width: right - left + 1, height: bottom - top + 1 };
  const scale = height / figure.height;
  const scaledWidth = Math.round(figure.width * scale);
  const cutout = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, ...figure })
    .resize({ width: scaledWidth, height, fit: "fill", kernel: "lanczos3" })
    .png()
    .toBuffer();

  const canvas = await sharp({
    create: { ...CANVAS, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      {
        input: cutout,
        left: Math.round((CANVAS.width - scaledWidth) / 2),
        top: FLOOR_Y - height,
      },
    ])
    .png()
    .toBuffer();

  await sharp(canvas).webp({ quality: 86, alphaQuality: 95 }).toFile(path.join(OUT_DIR, `${out}.webp`));
  await sharp(canvas)
    .resize({ width: 480 })
    .webp({ quality: 82, alphaQuality: 92 })
    .toFile(path.join(OUT_DIR, `${out}-480.webp`));
  return { out, source: `${w}x${h}`, figure, scaledWidth };
}

await mkdir(OUT_DIR, { recursive: true });
for (const model of MODELS) console.log(await cut(model));

// Contact sheet on two backgrounds, for checking the cut edges by eye.
if (process.argv[3]) {
  const cell = { width: 300, height: 533 };
  const layers = await Promise.all(
    MODELS.map(async ({ out }, i) => ({
      input: await sharp(path.join(OUT_DIR, `${out}.webp`)).resize(cell).png().toBuffer(),
      left: i * cell.width,
      top: 0,
    })),
  );
  await sharp({
    create: { width: cell.width * MODELS.length, height: cell.height, channels: 3, background: "#e9e4d9" },
  })
    .composite(layers)
    .jpeg({ quality: 90 })
    .toFile(process.argv[3]);
}
