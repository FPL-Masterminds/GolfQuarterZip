import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="bg-paper-50">
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4 text-sm">
          <Link href="/admin/" className="font-semibold text-navy-950">
            Catalogue admin
          </Link>
          <Link href="/admin/products/" className="text-slate-600 hover:text-navy-950">
            Products
          </Link>
          <Link href="/admin/products/new/" className="text-slate-600 hover:text-navy-950">
            Add product
          </Link>
          <Link href="/admin/import/" className="text-slate-600 hover:text-navy-950">
            Import CSV
          </Link>
          <Link href="/admin/acquisition/" className="text-slate-600 hover:text-navy-950">
            Catalogue Acquisition
          </Link>
          <form action="/api/admin/logout/" method="post" className="ml-auto">
            <button type="submit" className="text-slate-600 hover:text-navy-950">
              Sign out
            </button>
          </form>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-5 py-8">{children}</div>
    </div>
  );
}
