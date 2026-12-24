"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-paper-50/95 backdrop-blur-sm border-b border-stone-200">
      {/* Subtle publication dateline bar */}
      <div className="bg-navy-950 text-paper-100/80 text-[11px] tracking-[0.14em] uppercase font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
          <span>US Edition · Verified Manufacturer Specs</span>
          <div className="hidden lg:flex items-center gap-5">
            <Link
              href="/products/"
              className="hover:text-white transition-colors"
            >
              Compare All 23 Models
            </Link>
            <span className="text-white/25">|</span>
            <Link
              href="/affiliate-disclosure/"
              className="hover:text-white transition-colors"
            >
              Reader-Supported Editorial
            </Link>
          </div>
        </div>
      </div>

      {/* Main editorial masthead navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex flex-col group shrink-0"
            aria-label="GolfQuarterZip.com Home"
          >
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-navy-950 group-hover:text-fairway-700 transition-colors leading-none">
              GolfQuarterZip
              <span className="text-fairway-700 font-normal">.com</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-600 mt-1">
              Specialist Golf Apparel Edit
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {SITE_CONFIG.mainNav.map((item) => {
              const isActive =
                pathname === item.href || Boolean(pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium tracking-tight transition-colors relative py-1 ${
                    isActive
                      ? "text-navy-950 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-fairway-700"
                      : "text-charcoal-800/80 hover:text-navy-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/products/"
              className="ml-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white transition-colors"
            >
              All Models
            </Link>
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center p-2 text-navy-900 border border-stone-200 bg-white hover:bg-paper-100 transition-colors"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-stone-200 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
            {SITE_CONFIG.mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 text-base font-medium text-navy-900 hover:bg-paper-100 transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-3 border-t border-stone-200 grid grid-cols-2 gap-2">
              <Link
                href="/affordable-golf-quarter-zips/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-xs font-medium text-center border border-stone-200 bg-paper-50 text-navy-900"
              >
                Budget Under $80
              </Link>
              <Link
                href="/golf-quarter-zips-for-winter/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-xs font-medium text-center border border-stone-200 bg-paper-50 text-navy-900"
              >
                Cold Weather
              </Link>
              <Link
                href="/lightweight-golf-quarter-zips/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-xs font-medium text-center border border-stone-200 bg-paper-50 text-navy-900"
              >
                Lightweight &amp; UPF
              </Link>
              <Link
                href="/products/"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-center bg-navy-900 text-white"
              >
                Compare All 23
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
