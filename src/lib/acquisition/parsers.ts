import { parseCsv } from "@/lib/admin/csv";
import { isShopifyProductFeed, shopifyProductsToTable } from "@/lib/acquisition/shopify";
import type { FeedFormat } from "@/lib/acquisition/types";

export interface ParsedTable {
  headers: string[];
  rows: Record<string, string>[];
}

function recordsFromMatrix(matrix: string[][]): ParsedTable {
  const headers = (matrix[0] ?? []).map((header) => header.trim());
  const rows = matrix.slice(1).map((row) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = (row[index] ?? "").trim();
    });
    return record;
  });
  return { headers, rows };
}

export function parseCsvTable(text: string): ParsedTable {
  return recordsFromMatrix(parseCsv(text));
}

export function parseJsonTable(text: string): ParsedTable {
  const parsed = JSON.parse(text) as unknown;
  if (isShopifyProductFeed(parsed)) {
    return shopifyProductsToTable(parsed.products, {
      brandName: "",
      retailer: "Manufacturer catalogue",
      market: "US",
      currency: "USD",
      baseUrl: "",
    });
  }
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { products?: unknown }).products)
      ? (parsed as { products: unknown[] }).products
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { items?: unknown }).items)
        ? (parsed as { items: unknown[] }).items
        : null;
  if (!list) throw new Error("JSON feed must be an array or contain a products/items array.");
  const rows = list.map((item) => {
    if (!item || typeof item !== "object") return {};
    const record: Record<string, string> = {};
    for (const [key, value] of Object.entries(item as Record<string, unknown>)) {
      if (value == null) continue;
      record[key] = typeof value === "string" ? value : String(value);
    }
    return record;
  });
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return { headers, rows };
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function parseXmlTable(text: string): ParsedTable {
  const itemMatches = [...text.matchAll(/<(product|item|entry|row)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  if (itemMatches.length === 0) throw new Error("XML feed does not contain product, item, entry, or row nodes.");
  const rows = itemMatches.map((match) => {
    const body = match[2] ?? "";
    const record: Record<string, string> = {};
    for (const field of body.matchAll(/<([A-Za-z0-9_:-]+)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
      const key = field[1]?.split(":").pop() ?? "";
      if (!key) continue;
      record[key] = decodeXml(field[2] ?? "");
    }
    return record;
  });
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return { headers, rows };
}

export async function parseXlsxTable(buffer: ArrayBuffer | Uint8Array): Promise<ParsedTable> {
  const excelModule = (await import("exceljs")) as typeof import("exceljs") & {
    default?: typeof import("exceljs");
  };
  const ExcelJS = excelModule.Workbook ? excelModule : excelModule.default;
  if (!ExcelJS) throw new Error("ExcelJS failed to load.");
  const workbook = new ExcelJS.Workbook();
  const bytes = buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : buffer;
  await workbook.xlsx.load(bytes as unknown as ArrayBuffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("XLSX file has no worksheet.");
  const matrix: string[][] = [];
  sheet.eachRow((row) => {
    const values = Array.isArray(row.values) ? row.values.slice(1) : [];
    matrix.push(values.map((value) => (value == null ? "" : String(value).trim())));
  });
  if (matrix.length === 0) throw new Error("XLSX worksheet is empty.");
  return recordsFromMatrix(matrix);
}

export async function parseFeedTable(options: {
  format: FeedFormat;
  text?: string;
    buffer?: ArrayBuffer | Uint8Array;
}): Promise<ParsedTable> {
  switch (options.format) {
    case "csv":
      return parseCsvTable(options.text ?? "");
    case "json":
      return parseJsonTable(options.text ?? "");
    case "xml":
      return parseXmlTable(options.text ?? "");
    case "xlsx":
      if (!options.buffer) throw new Error("XLSX import requires a file upload.");
      return parseXlsxTable(options.buffer);
    default: {
      const exhaustive: never = options.format;
      throw new Error(`Unsupported feed format: ${exhaustive}`);
    }
  }
}
