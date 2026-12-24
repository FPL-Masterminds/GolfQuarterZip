/**
 * Checks the finished build in out/: every internal link and image must exist, and every
 * page needs one H1, a title and a canonical address.
 *
 * Usage: node scripts/check-export.mjs (after npm run build)
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const problems = [];
const titles = new Map();

const pages = readdirSync(OUT, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith("index.html") && !/^(404|_not-found)[\\/]/.test(file));

const exists = (url) => {
  const file = path.join(OUT, decodeURIComponent(url.split(/[?#]/)[0]));
  return existsSync(file) && (statSync(file).isFile() || existsSync(path.join(file, "index.html")));
};

for (const page of pages) {
  const html = readFileSync(path.join(OUT, page), "utf8");
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
  const urls = new Set();
  for (const [, url] of body.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) urls.add(url);
  for (const [, set] of body.matchAll(/srcSet="([^"]+)"/gi)) {
    for (const part of set.split(",")) urls.add(part.trim().split(" ")[0]);
  }
  for (const url of urls) if (!exists(url)) problems.push(`${page}: missing ${url}`);

  const headings = body.match(/<h1[\s>]/g)?.length ?? 0;
  if (headings !== 1) problems.push(`${page}: ${headings} H1s`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  if (!title) problems.push(`${page}: no title`);
  else if (titles.has(title)) problems.push(`${page}: same title as ${titles.get(title)}`);
  else titles.set(title, page);
  if (!/<link rel="canonical"/.test(html)) problems.push(`${page}: no canonical`);
  for (const [link] of body.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(link)) problems.push(`${page}: unsafe outbound link ${link}`);
  }
}

console.log(`${pages.length} pages checked, ${problems.length} problems`);
for (const problem of problems) console.log(`- ${problem}`);
process.exitCode = problems.length ? 1 : 0;
