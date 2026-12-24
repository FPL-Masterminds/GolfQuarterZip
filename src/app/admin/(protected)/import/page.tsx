"use client";

import { useState } from "react";
import { IMPORT_CSV_FIELDS } from "@/lib/admin/import-partial";
import { PUBLICATION_STATUSES } from "@/lib/admin/categories";

type PreviewRow = {
  row: number;
  intent: "update" | "create" | "invalid" | "skip";
  errors: string[];
  matched: { id: string; slug: string; name: string; status: string } | null;
  matchedBy: string | null;
  changed: { field: string; label?: string; from: string; to: string }[];
  unchanged: string[];
  touched: string[];
  hasChanges: boolean;
  unmatched?: boolean;
};

export default function ImportPage() {
  const [csv, setCsv] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<PreviewRow[]>([]);
  const [decisions, setDecisions] = useState<Record<string, "skip" | "update" | "create">>({});
  const [status, setStatus] = useState("candidate");
  const [confirmed, setConfirmed] = useState(false);
  const [report, setReport] = useState("");

  async function onFile(file: File) {
    const text = await file.text();
    setCsv(text);
    setConfirmed(false);
    const first = text.split(/\r?\n/)[0] ?? "";
    const nextHeaders = first.split(",").map((item) => item.trim().replace(/^"|"$/g, ""));
    setHeaders(nextHeaders);
    const nextMapping: Record<string, string> = {};
    for (const field of IMPORT_CSV_FIELDS) {
      const match = nextHeaders.find((header) => header.toLowerCase().replace(/[^a-z]/g, "") === field.toLowerCase());
      if (match) nextMapping[field] = match;
    }
    setMapping(nextMapping);
  }

  async function run(commit: boolean) {
    const response = await fetch("/api/admin/import/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv, mapping, commit, confirmed: commit ? confirmed : undefined, decisions, status }),
    });
    const data = await response.json();
    if (!response.ok) {
      setReport(data.error || "Import failed.");
      return;
    }
    if (!commit) {
      setHeaders(data.headers);
      setPreview(data.rows);
      setConfirmed(false);
      setReport("");
      const nextDecisions: Record<string, "skip" | "update" | "create"> = {};
      for (const row of data.rows as PreviewRow[]) {
        nextDecisions[String(row.row)] =
          row.intent === "update" ? "update" : "skip";
      }
      setDecisions(nextDecisions);
      return;
    }
    setReport(`Imported ${data.imported.length}. Rejected ${data.rejected.length}. ${data.rejected.map((row: { row: number; reason: string }) => `Row ${row.row}: ${row.reason}`).join(" ")}`);
    setConfirmed(false);
  }

  const updateRows = preview.filter((row) => row.intent === "update" && row.hasChanges);
  const canCommit =
    confirmed &&
    preview.length > 0 &&
    preview.every(
      (row) =>
        row.intent === "invalid" ||
        row.intent === "skip" ||
        decisions[String(row.row)] !== undefined,
    ) &&
    preview.some(
      (row) =>
        row.intent !== "invalid" &&
        row.intent !== "skip" &&
        ((row.intent === "update" && decisions[String(row.row)] === "update" && row.hasChanges) ||
          (row.intent === "create" && decisions[String(row.row)] === "create")),
    );

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-4xl text-navy-950">Import CSV</h1>
      <p className="text-sm text-slate-600 max-w-2xl">
        Blank cells are ignored during updates — existing database values are kept. Use the{" "}
        <strong className="font-semibold">slug</strong> column to match catalogue rows. New products are never created
        from a partial row unless you explicitly choose Create after preview.
      </p>
      <label className="block text-sm">
        Status for newly created rows only
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 w-full max-w-sm border border-stone-300 px-3 py-2">
          {PUBLICATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <input type="file" accept=".csv,text/csv" onChange={(event) => event.target.files?.[0] && void onFile(event.target.files[0])} />
      {headers.length > 0 ? (
        <div className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-2">
          {IMPORT_CSV_FIELDS.map((field) => (
            <label key={field} className="text-sm">
              {field}
              <select
                value={mapping[field] ?? ""}
                onChange={(event) => setMapping((current) => ({ ...current, [field]: event.target.value }))}
                className="mt-1 w-full border border-stone-300 px-3 py-2"
              >
                <option value="">Not mapped</option>
                {headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="button" onClick={() => void run(false)} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white md:col-span-2 md:w-fit">
            Preview changes
          </button>
        </div>
      ) : null}
      {preview.length > 0 ? (
        <div className="space-y-3">
          {preview.map((row) => (
            <div key={row.row} className="border border-stone-200 bg-white p-3 text-sm space-y-2">
              <p className="font-medium">
                Row {row.row}:{" "}
                {row.intent === "update"
                  ? "Update"
                  : row.intent === "skip"
                    ? "Skip"
                    : row.intent === "create"
                      ? "New product"
                      : "Invalid"}
              </p>
              {row.matched ? (
                <p>
                  Matched <span className="font-mono">{row.matched.slug}</span> ({row.matched.name}) via{" "}
                  {row.matchedBy ?? "unknown"} · status stays <span className="font-mono">{row.matched.status}</span>
                </p>
              ) : row.unmatched ? (
                <p className="text-amber-900">No matching product. Choose Skip or explicit Create.</p>
              ) : null}
              {row.errors.length > 0 ? <p className="text-red-800">{row.errors.join(" ")}</p> : null}
              {row.changed.length > 0 ? (
                <div>
                  <p className="font-medium">Fields that will change</p>
                  <ul className="list-disc pl-5 text-slate-700">
                    {row.changed.map((item) => (
                      <li key={item.field}>
                        <span className="font-mono">{item.label ?? item.field}</span>: {item.from || "(empty)"} →{" "}
                        {item.to || "(empty)"}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : row.intent === "update" || row.intent === "skip" ? (
                <p className="text-slate-600">No populated fields to apply (blank cells preserve existing values).</p>
              ) : null}
              {row.unchanged.length > 0 && (row.intent === "update" || row.intent === "skip") ? (
                <p className="text-slate-600">
                  Unchanged: {row.unchanged.length} field(s) (blank or same value) — editorial JSON and other columns are
                  preserved.
                </p>
              ) : null}
              {row.intent === "update" && row.hasChanges ? (
                <label className="block">
                  Apply to matched product
                  <select
                    value={decisions[String(row.row)] ?? "update"}
                    onChange={(event) =>
                      setDecisions((current) => ({
                        ...current,
                        [String(row.row)]: event.target.value as "skip" | "update",
                      }))
                    }
                    className="ml-2 border border-stone-300 px-2 py-1"
                  >
                    <option value="update">Update</option>
                    <option value="skip">Skip</option>
                  </select>
                </label>
              ) : null}
              {row.intent === "create" && row.errors.length === 0 ? (
                <label className="block">
                  New row action
                  <select
                    value={decisions[String(row.row)] ?? "skip"}
                    onChange={(event) =>
                      setDecisions((current) => ({
                        ...current,
                        [String(row.row)]: event.target.value as "skip" | "create",
                      }))
                    }
                    className="ml-2 border border-stone-300 px-2 py-1"
                  >
                    <option value="skip">Skip (default)</option>
                    <option value="create">Create new product</option>
                  </select>
                </label>
              ) : null}
            </div>
          ))}
          {updateRows.length > 0 || preview.some((row) => row.intent === "create") ? (
            <label className="flex items-center gap-2 text-sm border border-stone-300 bg-paper-50 p-3">
              <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
              I have reviewed the preview and confirm applying the selected updates and creates.
            </label>
          ) : null}
          <button
            type="button"
            disabled={!canCommit}
            onClick={() => void run(true)}
            className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Apply selected changes
          </button>
        </div>
      ) : null}
      {report ? <p className="text-sm">{report}</p> : null}
    </div>
  );
}