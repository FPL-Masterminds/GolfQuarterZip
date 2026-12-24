"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_CATEGORIES, PUBLICATION_STATUSES } from "@/lib/admin/categories";
import type { ProductInput } from "@/lib/admin/product-input";

const EMPTY: ProductInput = {
  name: "",
  brandName: "",
  asin: "",
  amazonUkUrl: "",
  affiliateUrl: "",
  categories: [],
  gender: "men",
  price: "",
  priceCurrency: "GBP",
  description: "",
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

export function ProductForm({ id, initial, publicSlug }: { id?: string; initial?: Partial<ProductInput>; publicSlug?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>({ ...EMPTY, ...initial });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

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
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Product name" value={form.name} onChange={(value) => update("name", value)} />
        <Field label="Brand" value={form.brandName} onChange={(value) => update("brandName", value)} />
        <Field label="ASIN or Amazon URL" value={form.asin} onChange={(value) => update("asin", value)} />
        <Field label="Amazon UK product URL" value={form.amazonUkUrl} onChange={(value) => update("amazonUkUrl", value)} />
        <Field label="Affiliate URL" value={form.affiliateUrl} onChange={(value) => update("affiliateUrl", value)} />
        <label className="text-sm">
          Gender
          <select value={form.gender} onChange={(event) => update("gender", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
            <option value="men">Men</option>
            <option value="women">Women</option>
          </select>
        </label>
        <Field label="Price" value={form.price} onChange={(value) => update("price", value)} />
        <label className="text-sm">
          Currency
          <select value={form.priceCurrency} onChange={(event) => update("priceCurrency", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
            <option value="GBP">Pounds</option>
            <option value="USD">Dollars</option>
          </select>
        </label>
        <label className="text-sm">
          Status
          <select value={form.status} onChange={(event) => update("status", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
            {PUBLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <Field label="Verification date" value={form.lastVerifiedDate} onChange={(value) => update("lastVerifiedDate", value)} />
        <Field label="Fabric composition" value={form.fabricComposition} onChange={(value) => update("fabricComposition", value)} />
        <Field label="Warmth rating 1 to 5" value={form.warmthRating} onChange={(value) => update("warmthRating", value)} />
        <Field label="Temperature range" value={form.temperatureRange} onChange={(value) => update("temperatureRange", value)} />
        <Field label="Weight class" value={form.weightClass} onChange={(value) => update("weightClass", value)} />
        <Field label="Weather protection" value={form.weatherProtection} onChange={(value) => update("weatherProtection", value)} />
        <Field label="Fit" value={form.fitProfile} onChange={(value) => update("fitProfile", value)} />
        <Field label="Sizes" value={form.sizeRun} onChange={(value) => update("sizeRun", value)} />
        <Field label="Image URL" value={form.imageUrl} onChange={(value) => update("imageUrl", value)} />
        <label className="text-sm">
          Image source
          <select value={form.imageSource} onChange={(event) => update("imageSource", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2">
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
        Description
        <textarea value={form.description} onChange={(event) => update("description", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" rows={3} />
      </label>
      <label className="block text-sm">
        Verified attributes, one per line
        <textarea value={form.attributes} onChange={(event) => update("attributes", event.target.value)} className="mt-1 w-full border border-stone-300 px-3 py-2" rows={3} />
      </label>
      <Field label="Source of information" value={form.sourceNote} onChange={(value) => update("sourceNote", value)} />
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
          <a href={`/products/${publicSlug}/`} className="px-4 py-2 text-sm underline">
            View on the website
          </a>
        ) : null}
      </div>
    </form>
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
