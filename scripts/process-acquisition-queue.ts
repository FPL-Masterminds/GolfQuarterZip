import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";

config({ path: path.resolve(process.cwd(), ".env.local") });

async function main() {
  const apply = process.argv.includes("--apply");
  const enrich = process.argv.includes("--enrich");
  const { processAcquisitionQueue } = await import("../src/lib/acquisition/process-queue");
  const report = await processAcquisitionQueue({ apply, enrich });
  const outDir = path.join(process.cwd(), "research/catalogue-acquisition");
  await mkdir(outDir, { recursive: true });
  const out = path.join(outDir, apply ? "queue-process-report.json" : "queue-process-dry-run.json");
  await writeFile(out, JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify(
      {
        apply,
        enrich,
        out,
        initialCandidates: report.initialCandidates,
        distinctModels: report.distinctModels,
        confirmed: report.confirmed,
        likely: report.likely,
        related: report.related,
        rejected: report.rejected,
        exactDuplicates: report.exactDuplicates,
        colourwayGroups: report.colourwayGroups,
        marketMatches: report.marketMatches,
        existingProductMatches: report.existingProductMatches,
        autoApproved: report.autoApproved,
        imported: report.imported,
        created: report.created,
        updated: report.updated,
        remainingReview: report.remainingReview,
        exceptions: report.exceptions.map((row) => ({
          brand: row.brandName,
          name: row.name,
          class: row.catalogueClass,
          score: row.score,
          reason: row.reason,
        })),
      },
      null,
      2,
    ),
  );
}

void main();
