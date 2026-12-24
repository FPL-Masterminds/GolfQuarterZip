import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6">
      <div className="font-mono text-xs uppercase tracking-[0.18em] text-fairway-700">
        404 · Out of Bounds
      </div>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium text-navy-950 tracking-tight">
        That Page Isn&apos;t on the Course
      </h1>
      <p className="text-base text-charcoal-800/85 max-w-lg mx-auto leading-relaxed">
        The quarter-zip guide or product profile you looked for may have been moved
        or retired. Jump back into our flagship buying guides or browse all 23
        verified models below.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/best-golf-quarter-zips/"
          className="px-5 py-2.5 bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
        >
          Best Golf Quarter-Zips (2026)
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          href="/products/"
          className="px-5 py-2.5 bg-white border border-stone-300 hover:border-navy-900 text-navy-900 text-sm font-medium transition-colors"
        >
          Browse All 23 Models
        </Link>
        <Link
          href="/"
          className="px-5 py-2.5 text-sm font-medium text-fairway-700 hover:text-navy-950 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
