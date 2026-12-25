import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { config } from "dotenv";
import { mapTableToProducts } from "../src/lib/acquisition/adapters";
import { recordAcquisitionImport } from "../src/lib/acquisition/history";
import { ingestNormalisedProducts } from "../src/lib/acquisition/ingest";
import { parseCsvTable } from "../src/lib/acquisition/parsers";
import { prisma } from "../src/lib/prisma";

config({ path: resolve(process.cwd(), ".env.local") });

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Pass a CSV path.");
  const text = await readFile(resolve(process.cwd(), file), "utf8");
  const table = parseCsvTable(text);
  const mapped = mapTableToProducts({
    table,
    network: "research",
    mapping: {},
    sourceName: file,
    defaultMarket: "US",
    filters: { brands: [], categories: [], genders: [], markets: [] },
  });
  const ingested = await ingestNormalisedProducts({ products: mapped.products, sourceName: file });
  await recordAcquisitionImport({
    sourceName: file,
    received: table.rows.length,
    valid: mapped.products.length,
    duplicates: ingested.duplicates,
    rejected: mapped.rejected.length,
    created: ingested.created,
    updated: ingested.updated,
    errors: mapped.rejected,
  });
  const total = await prisma.acquisitionCandidate.count();
  const review = await prisma.acquisitionCandidate.count({ where: { status: "review" } });
  console.log(JSON.stringify({ mapped: mapped.products.length, rejected: mapped.rejected, ingested, total, review }, null, 2));
  await prisma.$disconnect();
}

void main();
