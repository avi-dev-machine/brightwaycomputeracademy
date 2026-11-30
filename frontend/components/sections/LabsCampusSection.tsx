"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { ACADEMY_CONTACT, LABS_GALLERY_ITEMS } from "@/lib/content";
import { ScrollReveal, SectionHeader } from "@/components/ui/academy-primitives";

/**
 * 8. Labs & Campus (`components/sections/LabsCampusSection.tsx`):
 * - Horizontal-scroll gallery with large rounded architectural cards, subtle zoom on hover,
 *   and technical laboratory captions.
 */
export function LabsCampusSection() {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollByCards = (direction: "prev" | "next") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const offset = direction === "next" ? 420 : -420;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section
      id="labs-campus"
      className="relative bg-[#F7F9FD] ivory-dot-grid py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <ScrollReveal>
            <SectionHeader
              index="05 / LABS & CAMPUS"
              eyebrow="18, Rajdanga Gold Park · Kolkata 700107"
              title={
                <>
                  Purpose-built laboratories designed for{" "}
                  <span className="italic font-medium text-[#1D4ED8]">
                    quiet concentration.
                  </span>
                </>
              }
              subtitle="From software and accounting terminals to chip-level SMD rework benches, each room is engineered for hands-on technical execution."
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollByCards("prev")}
                aria-label="Scroll laboratory gallery left"
                className="flex h-11 w-11 items-center justify-center rounded-full soft-card text-[#0A1F44] hover:text-[#1D4ED8] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards("next")}
                aria-label="Scroll laboratory gallery right"
                className="flex h-11 w-11 items-center justify-center rounded-full soft-card text-[#0A1F44] hover:text-[#1D4ED8] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </ScrollReveal>
        </div>

        {/* Horizontal Scroll Gallery */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin"
        >
          {LABS_GALLERY_ITEMS.map((lab, idx) => (
            <div
              key={lab.id}
              className="min-w-[310px] sm:min-w-[420px] lg:min-w-[460px] snap-start"
            >
              <div className="soft-card overflow-hidden p-4 sm:p-5 h-full flex flex-col justify-between group">
                {/* Architectural Laboratory Visual Frame with Subtle Zoom on Hover */}
                <div className="relative h-60 sm:h-64 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#050F24] via-[#0A1F44] to-[#1D4ED8]/90 p-6 flex flex-col justify-between">
                  {/* Subtle Zoom SVG Architectural Schematic */}
                  <svg
                    viewBox="0 0 420 220"
                    className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                    fill="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={`labGrad-${idx}`}
                        x1="0"
                        y1="0"
                        x2="420"
                        y2="220"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#E8CF7A" stopOpacity="0.65" />
                        <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#C9A227" stopOpacity="0.65" />
                      </linearGradient>
                    </defs>

                    {/* Isometric Workstation / Workbench Grid */}
                    <path
                      d="M30 180 L140 120 L390 120 L280 180 Z"
                      stroke={`url(#labGrad-${idx})`}
                      strokeWidth="1.2"
                      fill="rgba(255,255,255,0.03)"
                    />
                    {/* Terminal Monitors / Instruments */}
                    <rect
                      x={85 + idx * 12}
                      y="52"
                      width="110"
                      height="68"
                      rx="6"
                      stroke="#E8CF7A"
                      strokeWidth="1.4"
                      fill="rgba(5, 15, 36, 0.72)"
                    />
                    <rect
                      x={220 - idx * 8}
                      y="44"
                      width="120"
                      height="74"
                      rx="6"
                      stroke="#3B82F6"
                      strokeWidth="1.3"
                      fill="rgba(5, 15, 36, 0.68)"
                    />
                    {/* Gold Light Traces */}
                    <line
                      x1="100"
                      y1="74"
                      x2="175"
                      y2="74"
                      stroke="#E8CF7A"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="100"
                      y1="90"
                      x2="155"
                      y2="90"
                      stroke="#3B82F6"
                      strokeWidth="1.2"
                    />
                    <line
                      x1="236"
                      y1="66"
                      x2="318"
                      y2="66"
                      stroke="#3B82F6"
                      strokeWidth="1.4"
                    />
                    <line
                      x1="236"
                      y1="84"
                      x2="298"
                      y2="84"
                      stroke="#E8CF7A"
                      strokeWidth="1.2"
                    />
                    <circle cx="140" cy="120" r="3.5" fill="#E8CF7A" />
                    <circle cx="280" cy="180" r="3.5" fill="#3B82F6" />
                  </svg>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3 py-1 font-mono-tech text-[10.5px] font-semibold text-[#E8CF7A]">
                      {lab.code}
                    </span>
                    <span className="font-mono-tech text-[10px] text-white/75">
                      ASC WB-631
                    </span>
                  </div>

                  <div className="relative z-10">
                    <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#E8CF7A]">
                      {lab.spec}
                    </p>
                  </div>
                </div>

                {/* Caption Block */}
                <div className="pt-5 px-1 space-y-2">
                  <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                    {lab.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-[1.68]">
                    {lab.caption}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Campus Location Strip */}
        <div className="rounded-3xl soft-inset px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#0A1F44]">
            <MapPin className="h-4 w-4 text-[#C9A227] shrink-0" />
            <span className="font-semibold">{ACADEMY_CONTACT.address}</span>
          </div>
          <a
            href={ACADEMY_CONTACT.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-tech text-[11px] font-semibold text-[#1D4ED8] hover:underline"
          >
            OPEN CAMPUS IN GOOGLE MAPS &rarr;
          </a>
        </div>
      </div>
    </section>
  );
}
