"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_CATEGORIES, PUBLICATION_STATUSES } from "@/lib/admin/categories";
import { coverageFromInput, coverageLabel } from "@/lib/admin/market-coverage";
import type { ProductInput } from "@/lib/admin/product-input";

const EMPTY: ProductInput = {
  name: "",
  brandName: "",
  asin: "",
  amazonUkUrl: "",
  affiliateUrl: "",
  availabilityUk: "",
  retailerUrlUk: "",
  categories: [],
  gender: "men",
  price: "",
  priceCurrency: "GBP",
  asinUs: "",
  amazonUsUrl: "",
  affiliateUrlUs: "",
  priceUs: "",
  availabilityUs: "",
  retailerUrlUs: "",
  sourceNoteUs: "",
  lastVerifiedDateUs: "",
  description: "",
  shortSummaryUk: "",
  shortSummaryUs: "",
  bestForUk: "",
  bestForUs: "",
  editorialAssessmentUk: "",
  editorialAssessmentUs: "",
  imageUrl: "",
  imageSource: "illustration",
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

type Tab = "shared" | "uk" | "us" | "editorial";

export function ProductForm({
  id,
  initial,
  publicSlug,
  referenceMsrpUsd,
}: {
  id?: string;
  initial?: Partial<ProductInput>;
  publicSlug?: string;
  referenceMsrpUsd?: number | null;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>({ ...EMPTY, ...initial });
  const [tab, setTab] = useState<Tab>("shared");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const coverage = useMemo(() => coverageFromInput(form, referenceMsrpUsd), [form, referenceMsrpUsd]);

  function update<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(publish: boolean) {
    setBusy(true);
    setMessage("");
    const response = await fetch(id ? `/api/admin/products/${id}/` : "/api/admin/products/", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, publish }),
    });
    const data = (await response.json()) as { error?: string; product?: { id: string } };
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error || "Could not save.");
      return;
    }
    router.push(`/admin/products/${data.product?.id ?? id}/`);
    router.refresh();
  }

  async function setStatus(status: string) {
    if (!id) return;
    setBusy(true);
    const response = await fetch(`/api/admin/products/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusOnly: status }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    setMessage(response.ok ? `Status set to ${status}.` : data.error || "Could not update status.");
    if (response.ok) router.refresh();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3 text-sm">
        <span className="font-medium text-navy-950">Market coverage:</span>
        <span className="rounded bg-paper-50 px-2 py-1 font-mono text-xs">{coverageLabel(coverage)}</span>
      </div>
      <nav className="flex flex-wrap gap-2 border-b border-stone-100 pb-3 text-sm">
        {(
          [
            ["shared", "Shared catalogue"],
            ["uk", "UK commerce"],
            ["us", "US commerce"],
            ["editorial", "Regional editorial"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 ${tab === key ? "bg-navy-950 text-white" : "border border-stone-300"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "shared" ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Product name" value={form.name} onChange={(value) => update("name", value)} />
            <Field label="Brand" value={form.brandName} onChange={(value) => update("brandName", value)} />
            <label className="text-sm">
              Gender
              <select
                value={form.gender}
                onChange={(event) => update("gender", event.target.value)}
                className="mt-1 w-full border border-stone-300 px-3 py-2"
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </label>
            <label className="text-sm">
              Status
              <select
                value={form.status}
                onChange={(event) => update("status", event.target.value)}
                className="mt-1 w-full border border-stone-300 px-3 py-2"
              >
                {PUBLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Fabric composition" value={form.fabricComposition} onChange={(v) => update("fabricComposition", v)} />
            <Field label="Warmth rating 1 to 5" value={form.warmthRating} onChange={(v) => update("warmthRating", v)} />
            <Field label="Temperature range" value={form.temperatureRange} onChange={(v) => update("temperatureRange", v)} />
            <Field label="Weight class" value={form.weightClass} onChange={(v) => update("weightClass", v)} />
            <Field label="Weather protection" value={form.weatherProtection} onChange={(v) => update("weatherProtection", v)} />
            <Field label="Fit" value={form.fitProfile} onChange={(v) => update("fitProfile", v)} />
            <Field label="Sizes" value={form.sizeRun} onChange={(v) => update("sizeRun", v)} />
            <Field label="Image URL" value={form.imageUrl} onChange={(v) => update("imageUrl", v)} />
            <label className="text-sm">
              Image source
              <select
                value={form.imageSource}
                onChange={(event) => update("imageSource", event.target.value)}
                className="mt-1 w-full border border-stone-300 px-3 py-2"
              >
                <option value="illustration">Site illustration</option>
                <option value="manufacturer">Manufacturer, with permission</option>
                <option value="licensed">Licensed photograph</option>
                <option value="existing">Existing site image</option>
              </select>
            </label>
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Categories</legend>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {ADMIN_CATEGORIES.map((category) => (
                <label key={category.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.categories.includes(category.id)}
                    onChange={(event) =>
                      update(
                        "categories",
                        event.target.checked
                          ? [...form.categories, category.id]
                          : form.categories.filter((item) => item !== category.id),
                      )
                    }
                  />
                  {category.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm">
            Shared description (fallback when regional copy is blank)
            <textarea
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              className="mt-1 w-full border border-stone-300 px-3 py-2"
              rows={3}
            />
          </label>
          <label className="block text-sm">
            Verified attributes, one per line
            <textarea
              value={form.attributes}
              onChange={(event) => update("attributes", event.target.value)}
              className="mt-1 w-full border border-stone-300 px-3 py-2"
              rows={3}
            />
          </label>
        </>
      ) : null}

      {tab === "uk" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="UK ASIN" value={form.asin} onChange={(v) => update("asin", v)} />
          <Field label="Amazon UK product URL" value={form.amazonUkUrl} onChange={(v) => update("amazonUkUrl", v)} />
          <Field label="UK affiliate URL" value={form.affiliateUrl} onChange={(v) => update("affiliateUrl", v)} />
          <Field label="UK price" value={form.price} onChange={(v) => update("price", v)} />
          <label className="text-sm">
            UK currency
            <select
              value={form.priceCurrency}
              onChange={(event) => update("priceCurrency", event.target.value)}
              className="mt-1 w-full border border-stone-300 px-3 py-2"
            >
              <option value="GBP">GBP</option>
              <option value="USD">USD (UK column — use only if verified in pounds context)</option>
            </select>
          </label>
          <Field label="UK availability" value={form.availabilityUk} onChange={(v) => update("availabilityUk", v)} />
          <Field label="UK retailer URL" value={form.retailerUrlUk} onChange={(v) => update("retailerUrlUk", v)} />
          <Field label="UK verification date" value={form.lastVerifiedDate} onChange={(v) => update("lastVerifiedDate", v)} />
          <Field label="UK source notes" value={form.sourceNote} onChange={(v) => update("sourceNote", v)} />
        </div>
      ) : null}

      {tab === "us" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="US ASIN" value={form.asinUs} onChange={(v) => update("asinUs", v)} />
          <Field label="Amazon US product URL" value={form.amazonUsUrl} onChange={(v) => update("amazonUsUrl", v)} />
          <Field label="US affiliate URL" value={form.affiliateUrlUs} onChange={(v) => update("affiliateUrlUs", v)} />
          <Field label="US verified price (USD)" value={form.priceUs} onChange={(v) => update("priceUs", v)} />
          <Field label="US availability" value={form.availabilityUs} onChange={(v) => update("availabilityUs", v)} />
          <Field label="US retailer URL" value={form.retailerUrlUs} onChange={(v) => update("retailerUrlUs", v)} />
          <Field label="US verification date" value={form.lastVerifiedDateUs} onChange={(v) => update("lastVerifiedDateUs", v)} />
          <Field label="US source notes" value={form.sourceNoteUs} onChange={(v) => update("sourceNoteUs", v)} />
          {referenceMsrpUsd ? (
            <p className="md:col-span-2 text-xs text-slate-600">
              Catalogue reference MSRP in JSON: ${referenceMsrpUsd} (editorial only — not live US commerce until US fields above are verified).
            </p>
          ) : null}
        </div>
      ) : null}

      {tab === "editorial" ? (
        <div className="grid gap-6 md:grid-cols-2">
          <EditorialBlock
            title="UK edition copy"
            shortSummary={form.shortSummaryUk}
            bestFor={form.bestForUk}
            assessment={form.editorialAssessmentUk}
            onShort={(v) => update("shortSummaryUk", v)}
            onBest={(v) => update("bestForUk", v)}
            onAssessment={(v) => update("editorialAssessmentUk", v)}
          />
          <EditorialBlock
            title="US edition copy"
            shortSummary={form.shortSummaryUs}
            bestFor={form.bestForUs}
            assessment={form.editorialAssessmentUs}
            onShort={(v) => update("shortSummaryUs", v)}
            onBest={(v) => update("bestForUs", v)}
            onAssessment={(v) => update("editorialAssessmentUs", v)}
          />
        </div>
      ) : null}

      {form.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={form.imageUrl} alt="" className="h-40 w-40 border border-stone-200 object-contain" />
      ) : (
        <p className="text-sm text-slate-600">
          No photograph in the catalogue. Visitors see the technical garment drawing until you add an https image URL
          and set image source to manufacturer, licensed, or existing (not illustration).
        </p>
      )}
      {message ? <p className="text-sm text-navy-950">{message}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
          Save
        </button>
        <button type="button" disabled={busy} onClick={() => void submit(true)} className="border border-navy-950 px-4 py-2 text-sm font-semibold">
          Save and publish
        </button>
        {id ? (
          <>
            <button type="button" disabled={busy} onClick={() => void setStatus("ready")} className="border border-stone-300 px-4 py-2 text-sm">
              Unpublish
            </button>
            <button type="button" disabled={busy} onClick={() => void setStatus("discontinued")} className="border border-stone-300 px-4 py-2 text-sm">
              Mark discontinued
            </button>
          </>
        ) : null}
        {publicSlug ? (
          <>
            <a href={`/products/${publicSlug}/`} className="px-4 py-2 text-sm underline">
              View UK page
            </a>
            <a href={`/us/products/${publicSlug}/`} className="px-4 py-2 text-sm underline">
              View US page
            </a>
          </>
        ) : null}
      </div>
    </form>
  );
}

function EditorialBlock({
  title,
  shortSummary,
  bestFor,
  assessment,
  onShort,
  onBest,
  onAssessment,
}: {
  title: string;
  shortSummary: string;
  bestFor: string;
  assessment: string;
  onShort: (v: string) => void;
  onBest: (v: string) => void;
  onAssessment: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h3 className="font-medium text-navy-950">{title}</h3>
      <label className="block text-sm">
        Short summary
        <textarea value={shortSummary} onChange={(e) => onShort(e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" rows={2} />
      </label>
      <label className="block text-sm">
        Best for
        <textarea value={bestFor} onChange={(e) => onBest(e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" rows={2} />
      </label>
      <label className="block text-sm">
        Editorial assessment
        <textarea value={assessment} onChange={(e) => onAssessment(e.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" rows={4} />
      </label>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" />
    </label>
  );
}