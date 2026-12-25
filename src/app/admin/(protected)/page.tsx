import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [total, published, drafts, awaiting, missingImages, missingLinks, discontinued] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: "published" } }),
    prisma.product.count({ where: { status: { in: ["candidate", "researching", "verified", "ready"] } } }),
    prisma.product.count({ where: { status: { in: ["candidate", "researching"] } } }),
    prisma.product.count({ where: { OR: [{ imageUrl: null }, { imageSource: "illustration" }] } }),
    prisma.product.count({ where: { affiliateUrl: null } }),
    prisma.product.count({ where: { status: "discontinued" } }),
  ]);

  const cards = [
    ["Total products", total],
    ["Published", published],
    ["Drafts", drafts],
    ["Awaiting verification", awaiting],
    ["Missing images", missingImages],
    ["Missing affiliate links", missingLinks],
    ["Discontinued", discontinued],
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl text-navy-950">Product catalogue</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Candidates stay off the public website until you publish them. Existing published products remain visible.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-stone-200 bg-white p-4">
            <dt className="text-xs uppercase tracking-wide text-slate-600">{label}</dt>
            <dd className="mt-2 font-serif text-3xl text-navy-950">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/products/" className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
          Manage products
        </Link>
        <Link href="/admin/products/new/" className="border border-navy-950 px-4 py-2 text-sm font-semibold text-navy-950">
          Add a product
        </Link>
        <Link href="/admin/import/" className="border border-navy-950 px-4 py-2 text-sm font-semibold text-navy-950">
          Import CSV
        </Link>
        <Link href="/admin/acquisition/" className="border border-navy-950 px-4 py-2 text-sm font-semibold text-navy-950">
          Catalogue Acquisition
        </Link>
      </div>
      <p className="text-sm text-slate-600">
        Amazon Creators API is not connected. Product search and live Amazon details stay unavailable until the Associates account is eligible. Manual entry and CSV import work now.
      </p>
    </div>
  );
}
