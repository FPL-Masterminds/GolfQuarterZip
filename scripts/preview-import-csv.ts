/**
 * Read-only import preview against DATABASE_URL (production-safe: no commit).
 * Usage: npx tsx scripts/preview-import-csv.ts path/to/file.csv
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";

config({ path: resolve(process.cwd(), ".env.local") });

const file = process.argv[2];
if (!file) {
  console.error("Usage: npx tsx scripts/preview-import-csv.ts <csv-file>");
  process.exit(1);
}

const text = readFileSync(resolve(process.cwd(), file), "utf8");
const headers = text.split(/\r?\n/)[0]?.split(",").map((h) => h.trim().replace(/^"|"$/g, "")) ?? [];

async function main() {
  const { IMPORT_CSV_FIELDS } = await import("../src/lib/admin/import-partial");
  const { buildImportPreview } = await import("../src/app/api/admin/import/route");

  const mapping: Record<string, string> = {};
  for (const field of IMPORT_CSV_FIELDS) {
    const match = headers.find((header) => header.toLowerCase().replace(/[^a-z]/g, "") === field.toLowerCase());
    if (match) mapping[field] = match;
  }

  const result = await buildImportPreview(text, mapping, "candidate");

  for (const row of result.rows) {
    const label =
      row.intent === "update"
        ? "Update"
        : row.intent === "skip"
          ? "Skip"
          : row.intent === "create"
            ? "Create"
            : "Invalid";
    console.log(`\nRow ${row.row}: ${label}`);
    if (row.matched) {
      console.log(`  Matched: ${row.matched.id} (${row.matched.slug}) via ${row.matchedBy}`);
      console.log(`  Status preserved: ${row.matched.status}`);
    }
    if (row.errors.length) console.log(`  Errors: ${row.errors.join(" ")}`);
    if (row.changed.length) {
      for (const c of row.changed) {
        console.log(`  Change ${c.field}: ${c.from || "(empty)"} -> ${c.to || "(empty)"}`);
      }
    }
  }

  const { prisma } = await import("../src/lib/prisma");
  await prisma.$disconnect();
}

void main();