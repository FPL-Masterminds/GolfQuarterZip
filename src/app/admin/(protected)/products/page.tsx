import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ADMIN_CATEGORIES, PUBLICATION_STATUSES } from "@/lib/admin/categories";
import { BRANDS } from "@/data/brands";
import type { ProductRecord } from "@/data/products";
import { coverageLabel, productMarketCoverage } from "@/lib/admin/market-coverage";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const brand = typeof params.brand === "string" ? params.brand : "";
  const category = typeof params.category === "string" ? params.category : "";
  const gender = typeof params.gender === "string" ? params.gender : "";
  const status = typeof params.status === "string" ? params.status : "";
  const page = Math.max(1, Number(typeof params.page === "string" ? params.page : "1"));
  const pageSize = 20;

  const where: Prisma.ProductWhereInput = {
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    ...(brand ? { brandSlug: brand } : {}),
    ...(category ? { categories: { has: category } } : {}),
    ...(gender ? { gender } : {}),
    ...(status ? { status: status as Prisma.ProductWhereInput["status"] } : {}),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-navy-950">Products</h1>
      <form className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-5">
        <input name="q" defaultValue={q} placeholder="Search name" className="border border-stone-300 px-3 py-2 text-sm" />
        <select name="brand" defaultValue={brand} className="border border-stone-300 px-3 py-2 text-sm">
          <option value="">All brands</option>
          {BRANDS.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={category} className="border border-stone-300 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {ADMIN_CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <select name="gender" defaultValue={gender} className="border border-stone-300 px-3 py-2 text-sm">
          <option value="">All genders</option>
          <option value="men">Men</option>
          <option value="women">Women</option>
        </select>
        <select name="status" defaultValue={status} className="border border-stone-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {PUBLICATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button type="submit" className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white md:col-span-5 md:w-fit">
          Filter
        </button>
      </form>
      <p className="text-sm text-slate-600">
        {total} products. Page {page} of {pages}.
      </p>
      <div className="overflow-x-auto border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-paper-50 text-xs uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">Brand</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Markets</th>
              <th className="px-3 py-2">UK ASIN</th>
              <th className="px-3 py-2">Image</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-stone-100">
                <td className="px-3 py-2">
                  <Link href={`/admin/products/${product.id}/`} className="font-medium text-navy-950 underline">
                    {product.name}
                  </Link>
                </td>
                <td className="px-3 py-2">{product.brandName}</td>
                <td className="px-3 py-2">{product.status}</td>
                <td className="px-3 py-2 text-xs">
                  {coverageLabel(
                    productMarketCoverage(
                      product,
                      (product.record as unknown as ProductRecord).referenceMsrpUsd ??
                        (product.record as unknown as ProductRecord).msrpUsd,
                    ),
                  )}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{product.asin ?? "—"}</td>
                <td className="px-3 py-2">{product.imageUrl ? product.imageSource : "Illustration"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-3 text-sm">
        {page > 1 ? (
          <Link href={`/admin/products/?page=${page - 1}`} className="underline">
            Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link href={`/admin/products/?page=${page + 1}`} className="underline">
            Next
          </Link>
        ) : null}
      </div>
    </div>
  );
}
