import { AcquisitionNav } from "@/components/admin/AcquisitionNav";
import { getAcquisitionOverview } from "@/lib/acquisition/overview";

export const dynamic = "force-dynamic";

export default async function AcquisitionOverviewPage() {
  const overview = await getAcquisitionOverview();
  const cards = [
    ["Discovered products", overview.discovered],
    ["Unique candidates", overview.uniqueCandidates],
    ["Published products", overview.published],
    ["Unpublished catalogue rows", overview.unpublished],
    ["Awaiting review", overview.awaitingReview],
    ["Duplicates identified", overview.duplicates],
    ["UK offers", overview.ukOffers],
    ["US offers", overview.usOffers],
    ["Both markets", overview.bothMarkets],
    ["Amazon ASINs", overview.amazon],
    ["Authorised images", overview.authorisedImages],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-navy-950">Catalogue Acquisition</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Discover, review, and import golf midlayers from authorised feeds and research files. Candidates stay unpublished until they are reviewed.
        </p>
      </div>
      <AcquisitionNav current="/admin/acquisition/" />
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-stone-200 bg-white p-4">
            <dt className="text-xs uppercase tracking-wide text-slate-600">{label}</dt>
            <dd className="mt-2 font-serif text-3xl text-navy-950">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border border-stone-200 bg-white p-4">
        <h2 className="font-semibold text-navy-950">Products by brand</h2>
        {overview.byBrand.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">No discovered products yet.</p>
        ) : (
          <ul className="mt-3 grid gap-1 text-sm md:grid-cols-2">
            {overview.byBrand.map((row) => (
              <li key={row.brand}>
                {row.brand}: {row.count}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
