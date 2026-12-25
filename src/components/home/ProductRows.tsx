import Link from "next/link";
import type { ProductRecord } from "@/data/products";
import { formatProductPrice } from "@/lib/price";
import { marketPath } from "@/lib/market/paths";
import type { PublicMarket } from "@/lib/market/types";

interface ProductRowsProps {
  products: ProductRecord[];
  market?: PublicMarket;
  dark?: boolean;
}

/** A short, text-led list of products that links to their profiles. */
export function ProductRows({ products, market = "UK", dark = false }: ProductRowsProps) {
  const rule = dark ? "border-white/20" : "border-stone-300";
  const muted = dark ? "text-white/70" : "text-slate-600";
  const strong = dark ? "text-white" : "text-navy-950";

  return (
    <ul className={`border-b ${rule}`}>
      {products.map((product) => (
        <li key={product.id} className={`border-t ${rule}`}>
          <Link
            href={marketPath(`/products/${product.slug}/`, market)}
            prefetch={false}
            className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-4"
          >
            <span className={`text-sm ${muted}`}>{product.brandName}</span>
            <span className={`row-span-2 self-center text-base font-semibold tabular-nums ${strong}`}>
              {formatProductPrice(product)}
            </span>
            <span
              className={`text-base font-semibold leading-snug underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current ${strong}`}
            >
              {product.name}
            </span>
            {product.editorialDistinction && (
              <span className={`mt-1 text-sm ${muted}`}>{product.editorialDistinction}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
