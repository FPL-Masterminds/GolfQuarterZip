import { requireAdminApi } from "@/lib/admin/auth";
import { parseCsv } from "@/lib/admin/csv";
import { isPublicationStatus, type PublicationStatus } from "@/lib/admin/categories";
import {
  IMPORT_CSV_FIELDS,
  asinFromRow,
  asinUsFromRow,
  amazonUsUrlFromRow,
  derivedSlugFromRow,
  diffImportFields,
  mergePartialInput,
  parseCsvRowToPartial,
  productToInput,
  resolveImportMatch,
  validateImportRow,
  type ImportCsvField,
} from "@/lib/admin/import-partial";
import { prisma } from "@/lib/prisma";
import { findDuplicate, saveProduct } from "@/lib/admin/save-product";

async function lookupImportMatch(csvSlug: string, partial: ReturnType<typeof parseCsvRowToPartial>["partial"]) {
  const asin = asinFromRow(partial);
  const amazonUkUrl = partial.amazonUkUrl.trim() || null;
  const asinUs = asinUsFromRow(partial);
  const amazonUsUrl = amazonUsUrlFromRow(partial);
  const derived = derivedSlugFromRow(partial);

  const bySlug = csvSlug ? await prisma.product.findUnique({ where: { slug: csvSlug } }) : null;
  const byAsin = asin ? await prisma.product.findFirst({ where: { asin } }) : null;
  const byUrl = amazonUkUrl ? await prisma.product.findFirst({ where: { amazonUkUrl } }) : null;
  const byAsinUs = asinUs ? await prisma.product.findFirst({ where: { asinUs } }) : null;
  const byUsUrl = amazonUsUrl ? await prisma.product.findFirst({ where: { amazonUsUrl } }) : null;
  const byDerived = derived ? await prisma.product.findUnique({ where: { slug: derived } }) : null;

  return resolveImportMatch({
    slug: bySlug,
    asin: byAsin,
    amazonUkUrl: byUrl,
    asinUs: byAsinUs,
    amazonUsUrl: byUsUrl,
    derivedSlug: byDerived,
  });
}

export async function buildImportPreview(
  text: string,
  mapping: Record<string, string>,
  importStatus: PublicationStatus = "candidate",
) {
  const rows = parseCsv(text);
  const headers = rows[0] ?? [];
  const body = rows.slice(1);
  const previewRows = [];

  for (const [index, row] of body.entries()) {
    const { csvSlug, partial, touched } = parseCsvRowToPartial(headers, row, mapping);
    const match = await lookupImportMatch(csvSlug, partial);

    if (match.kind === "conflict") {
      previewRows.push({
        row: index + 2,
        intent: "invalid" as const,
        errors: [match.message],
        matched: null,
        matchedBy: null,
        changed: [],
        unchanged: [],
        touched: [...touched],
        hasChanges: false,
      });
      continue;
    }

    if (match.kind === "matched") {
      const baseline = productToInput(match.product);
      const merged = mergePartialInput(baseline, partial, touched);
      merged.status = match.product.status;
      const checked = validateImportRow({
        merged,
        touched,
        partialUpdate: true,
        publishingNew: false,
      });
      const { changed, unchanged } = diffImportFields(baseline, merged, touched);

      const hasChanges = changed.length > 0;
      let intent: "update" | "skip" | "invalid";
      if (checked.errors.length > 0) intent = "invalid";
      else if (!hasChanges) intent = "skip";
      else intent = "update";

      previewRows.push({
        row: index + 2,
        intent,
        errors: checked.errors,
        matched: {
          id: match.product.id,
          slug: match.product.slug,
          name: `${match.product.brandName} ${match.product.name}`,
          status: match.product.status,
        },
        matchedBy: match.method,
        changed,
        unchanged,
        touched: [...touched],
        hasChanges,
        duplicateId: match.product.id,
      });
      continue;
    }

    const merged = { ...partial, status: importStatus };
    const checked = validateImportRow({
      merged,
      touched,
      partialUpdate: false,
      publishingNew: importStatus === "published",
    });
    const unmatchedErrors = [...checked.errors];
    if (csvSlug) {
      unmatchedErrors.unshift(`No catalogue product with slug "${csvSlug}".`);
    } else if (touched.size > 0) {
      unmatchedErrors.unshift("No matching product for the provided identifiers.");
    }

    previewRows.push({
      row: index + 2,
      intent: unmatchedErrors.length > 0 ? ("invalid" as const) : ("create" as const),
      errors: unmatchedErrors,
      matched: null,
      matchedBy: null,
      changed: [],
      unchanged: [],
      touched: [...touched],
      hasChanges: touched.size > 0,
      unmatched: true,
    });
  }

  return { headers, rows: previewRows };
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const body = (await request.json()) as {
    csv?: string;
    mapping?: Record<string, string>;
    commit?: boolean;
    confirmed?: boolean;
    decisions?: Record<string, "skip" | "update" | "create">;
    status?: string;
  };
  if (!body.csv || !body.mapping) {
    return Response.json({ error: "Upload a CSV and map its columns." }, { status: 400 });
  }
  const importStatus: PublicationStatus =
    body.status && isPublicationStatus(body.status) ? body.status : "candidate";
  const result = await buildImportPreview(body.csv, body.mapping, importStatus);
  if (!body.commit) return Response.json(result);

  if (!body.confirmed) {
    return Response.json({ error: "Confirm the preview before applying updates." }, { status: 400 });
  }

  const imported = [];
  const rejected = [];
  for (const row of result.rows) {
    if (row.intent === "invalid" || row.intent === "skip") {
      if (row.intent === "skip") {
        rejected.push({ row: row.row, reason: "No fields to change (skipped)." });
      } else {
        rejected.push({ row: row.row, reason: row.errors.join(" ") });
      }
      continue;
    }

    const parsed = parseCsv(body.csv!);
    const fileHeaders = parsed[0] ?? [];
    const dataRow = parsed[row.row - 1] ?? [];
    const { csvSlug, partial, touched } = parseCsvRowToPartial(fileHeaders, dataRow, body.mapping!);

    if (row.intent === "update" && row.duplicateId) {
      const decision = body.decisions?.[String(row.row)] ?? "update";
      if (decision !== "update") {
        rejected.push({ row: row.row, reason: "Skipped update." });
        continue;
      }
      const existing = await prisma.product.findUnique({ where: { id: row.duplicateId } });
      if (!existing) {
        rejected.push({ row: row.row, reason: "Matched product no longer exists." });
        continue;
      }
      if (!row.hasChanges) {
        rejected.push({ row: row.row, reason: "No fields to change (all mapped cells were blank)." });
        continue;
      }
      const baseline = productToInput(existing);
      const merged = mergePartialInput(baseline, partial, touched);
      merged.status = existing.status;
      const saved = await saveProduct({
        id: existing.id,
        input: merged,
        partialUpdate: true,
        touchedFields: touched,
      });
      if ("error" in saved) rejected.push({ row: row.row, reason: saved.error });
      else imported.push({ row: row.row, id: saved.product.id, action: "updated" });
      continue;
    }

    if (row.intent === "create") {
      const match = await lookupImportMatch(csvSlug, partial);
      if (match.kind === "matched") {
        rejected.push({
          row: row.row,
          reason: "Row matches an existing product. Use slug and choose Update instead of creating a duplicate.",
        });
        continue;
      }
      const decision = body.decisions?.[String(row.row)] ?? "skip";
      if (decision !== "create") {
        rejected.push({ row: row.row, reason: "Skipped new product." });
        continue;
      }
      const publishNew = importStatus === "published";
      const checked = validateImportRow({
        merged: { ...partial, status: importStatus },
        touched,
        partialUpdate: false,
        publishingNew: publishNew,
      });
      if (checked.errors.length > 0) {
        rejected.push({ row: row.row, reason: checked.errors.join(" ") });
        continue;
      }
      const duplicate = await findDuplicate({
        asin: checked.value?.asin ?? null,
        amazonUkUrl: checked.value?.amazonUkUrl ?? null,
        asinUs: checked.value?.usCommerce.asinUs ?? null,
        amazonUsUrl: checked.value?.usCommerce.amazonUsUrl ?? null,
        slug: checked.value?.slug ?? "",
      });
      if (duplicate) {
        rejected.push({
          row: row.row,
          reason: `Would duplicate ${duplicate.brandName} ${duplicate.name}. Use Update on slug ${duplicate.slug}.`,
        });
        continue;
      }
      const saved = await saveProduct({
        input: { ...partial, status: importStatus },
        publish: publishNew,
      });
      if ("error" in saved) rejected.push({ row: row.row, reason: saved.error });
      else imported.push({ row: row.row, id: saved.product.id, action: "created" });
    }
  }

  return Response.json({ imported, rejected });
}