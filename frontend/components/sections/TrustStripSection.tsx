"use client";

import { TRUST_STRIP_ITEMS } from "@/lib/content";

/**
 * 3. Trust Strip (`components/sections/TrustStripSection.tsx`):
 * Monochrome navy institutional recognition & credential marquee with hairline borders.
 */
export function TrustStripSection() {
  const doubled = [...TRUST_STRIP_ITEMS, ...TRUST_STRIP_ITEMS];

  return (
    <section
      aria-label="Institutional credentials and laboratory standards"
      className="relative overflow-hidden border-y border-[#0A1F44]/[0.08] bg-white py-5"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2.5 shrink-0 pr-6 border-r border-[#0A1F44]/10">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
          <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#0A1F44]">
            INSTITUTIONAL LEDGER
          </span>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent"
          />
          <div className="animate-marquee-slow items-center gap-10">
            {doubled.map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-10 whitespace-nowrap"
              >
                <span className="font-mono-tech text-xs font-medium tracking-[0.18em] text-[#0A1F44]/75">
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-[#C9A227]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
