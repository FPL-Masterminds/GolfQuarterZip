import { requireAdminApi } from "@/lib/admin/auth";
import { parseCsv } from "@/lib/admin/csv";
import { validateProductInput, type ProductInput } from "@/lib/admin/product-input";
import { prisma } from "@/lib/prisma";
import { findDuplicate, saveProduct } from "@/lib/admin/save-product";
import { asinFromAmazonUrl } from "@/lib/admin/amazon";
import { isPublicationStatus, type PublicationStatus } from "@/lib/admin/categories";

const FIELDS = [
  "name",
  "brandName",
  "asin",
  "amazonUkUrl",
  "affiliateUrl",
  "categories",
  "gender",
  "price",
  "priceCurrency",
  "description",
  "imageUrl",
  "imageSource",
  "attributes",
  "sourceNote",
  "lastVerifiedDate",
  "fabricComposition",
  "warmthRating",
  "temperatureRange",
  "weatherProtection",
  "weightClass",
  "fitProfile",
  "sizeRun",
] as const;

function emptyInput(): ProductInput {
  return {
    name: "",
    brandName: "",
    asin: "",
    amazonUkUrl: "",
    affiliateUrl: "",
    categories: [],
    gender: "",
    price: "",
    priceCurrency: "GBP",
    description: "",
    imageUrl: "",
    imageSource: "",
    attributes: "",
    sourceNote: "",
    lastVerifiedDate: "",
    status: "candidate",
    fabricComposition: "",
    warmthRating: "",
    temperatureRange: "",
    weatherProtection: "",
    weightClass: "",
    fitProfile: "",
    sizeRun: "",
  };
}

async function preview(text: string, mapping: Record<string, string>) {
  const rows = parseCsv(text);
  const headers = rows[0] ?? [];
  const body = rows.slice(1);
  const previewRows = [];
  for (const [index, row] of body.entries()) {
    const input = emptyInput();
    for (const field of FIELDS) {
      const column = mapping[field];
      const columnIndex = headers.indexOf(column);
      const value = columnIndex >= 0 ? row[columnIndex] ?? "" : "";
      if (field === "categories") input.categories = value.split(/[|;]/).map((item) => item.trim()).filter(Boolean);
      else input[field] = value;
    }
    if (!input.asin && input.amazonUkUrl) input.asin = asinFromAmazonUrl(input.amazonUkUrl) ?? "";
    const checked = validateProductInput(input);
    const duplicate = checked.value
      ? await findDuplicate({
          asin: checked.value.asin,
          amazonUkUrl: checked.value.amazonUkUrl,
          slug: checked.value.slug,
        })
      : null;
    previewRows.push({
      row: index + 2,
      input,
      errors: checked.errors,
      duplicate: duplicate ? { id: duplicate.id, name: `${duplicate.brandName} ${duplicate.name}` } : null,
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
    decisions?: Record<string, "skip" | "update">;
    status?: string;
  };
  if (!body.csv || !body.mapping) {
    return Response.json({ error: "Upload a CSV and map its columns." }, { status: 400 });
  }
  const importStatus: PublicationStatus =
    body.status && isPublicationStatus(body.status) ? body.status : "candidate";
  const result = await preview(body.csv, body.mapping);
  if (!body.commit) return Response.json(result);

  const imported = [];
  const rejected = [];
  for (const row of result.rows) {
    if (row.errors.length > 0) {
      rejected.push({ row: row.row, reason: row.errors.join(" ") });
      continue;
    }
    if (row.duplicate) {
      const decision = body.decisions?.[String(row.row)] ?? "skip";
      if (decision !== "update") {
        rejected.push({ row: row.row, reason: `Skipped duplicate of ${row.duplicate.name}.` });
        continue;
      }
      const current = await prisma.product.findUnique({ where: { id: row.duplicate.id } });
      const saved = await saveProduct({
        id: row.duplicate.id,
        input: { ...row.input, status: current?.status ?? "candidate" },
        publish: current?.status === "published",
      });
      if ("error" in saved) rejected.push({ row: row.row, reason: saved.error });
      else imported.push({ row: row.row, id: saved.product.id, action: "updated" });
      continue;
    }
    const saved = await saveProduct({
      input: { ...row.input, status: importStatus },
      publish: importStatus === "published",
    });
    if ("error" in saved) rejected.push({ row: row.row, reason: saved.error });
    else imported.push({ row: row.row, id: saved.product.id, action: "created" });
  }
  return Response.json({ imported, rejected });
}
