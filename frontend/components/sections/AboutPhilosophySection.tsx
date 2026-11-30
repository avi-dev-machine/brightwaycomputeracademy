"use client";

import { PHILOSOPHY_PRINCIPLES } from "@/lib/content";
import {
  ProgramIconTile,
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

/**
 * 4. About / Philosophy (`components/sections/AboutPhilosophySection.tsx`):
 * - Split layout: large Cormorant Garamond serif statement with highlighted words,
 *   three principle cards (soft-UI tiles with 1.25-stroke icons), and a supporting
 *   architectural laboratory visual in an arched frame with a thin gold light-path border.
 */
export function AboutPhilosophySection() {
  return (
    <section
      id="philosophy"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left Column (7 cols): Section Header + Large Editorial Serif Statement */}
          <div className="lg:col-span-7 space-y-8">
            <ScrollReveal>
              <SectionHeader
                index="01 / PHILOSOPHY"
                eyebrow="Academic Gravitas & Practical Discipline"
                title={
                  <>
                    We treat technical education as an{" "}
                    <span className="italic font-medium text-[#1D4ED8]">
                      applied craft
                    </span>
                    , never a lecture-hall spectator sport.
                  </>
                }
                subtitle="At Brightway Computer Academy, competence is measured by what a student can build, balance, design, diagnose, or defend at a live workstation."
              />
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <blockquote className="rounded-3xl soft-inset p-6 sm:p-8 border-l-2 border-l-[#C9A227]">
                <p className="font-cormorant text-2xl sm:text-[28px] leading-[1.32] text-[#0A1F44] font-medium">
                  “Theory introduces the instrument;{" "}
                  <span className="text-[#1D4ED8] italic">
                    unhurried hours at your own terminal
                  </span>{" "}
                  forge the practitioner.”
                </p>
                <footer className="mt-4 flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#0A1F44]/65">
                  <span className="h-[1px] w-6 bg-[#C9A227]" />
                  <span>BRIGHTWAY ACADEMIC CHARTER · ASC CENTRE WB-631</span>
                </footer>
              </blockquote>
            </ScrollReveal>
          </div>

          {/* Right Column (5 cols): Supporting Architectural Lab Visual in Arched Frame */}
          <div className="lg:col-span-5">
            <ScrollReveal delayMs={160}>
              <div className="relative mx-auto max-w-[440px]">
                {/* Outer Arched Soft-UI Frame */}
                <div className="rounded-t-[180px] rounded-b-[28px] soft-card-gold p-4 sm:p-5">
                  <div className="relative overflow-hidden rounded-t-[164px] rounded-b-[22px] bg-gradient-to-b from-[#050F24] via-[#0A1F44] to-[#112F87] p-7 sm:p-9 text-white min-h-[390px] flex flex-col justify-between">
                    {/* Architectural Arch & Gold Light-Path SVG */}
                    <svg
                      viewBox="0 0 360 320"
                      className="w-full h-56 mx-auto"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      role="img"
                      aria-label="Architectural arch of glowing circuit traces and champagne-gold light paths"
                    >
                      <defs>
                        <linearGradient
                          id="archGold"
                          x1="40"
                          y1="20"
                          x2="320"
                          y2="300"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop offset="0%" stopColor="#E8CF7A" />
                          <stop offset="50%" stopColor="#C9A227" />
                          <stop offset="100%" stopColor="#3B82F6" />
                        </linearGradient>
                      </defs>

                      {/* Concentric Architectural Arches */}
                      <path
                        d="M50 290 V140 C50 68 108 18 180 18 C252 18 310 68 310 140 V290"
                        stroke="url(#archGold)"
                        strokeWidth="1.4"
                        strokeOpacity="0.75"
                      />
                      <path
                        d="M82 290 V146 C82 90 126 48 180 48 C234 48 278 90 278 146 V290"
                        stroke="#3B82F6"
                        strokeWidth="1"
                        strokeOpacity="0.45"
                        strokeDasharray="4 4"
                      />
                      <path
                        d="M114 290 V152 C114 114 144 82 180 82 C216 82 246 114 246 152 V290"
                        stroke="#E8CF7A"
                        strokeWidth="1"
                        strokeOpacity="0.4"
                      />

                      {/* Central Vertical Gold Light Beam */}
                      <line
                        x1="180"
                        y1="18"
                        x2="180"
                        y2="290"
                        stroke="url(#archGold)"
                        strokeWidth="1.5"
                      />

                      {/* Perspective Horizon Lines */}
                      <line
                        x1="30"
                        y1="290"
                        x2="330"
                        y2="290"
                        stroke="#E8CF7A"
                        strokeWidth="1.2"
                        strokeOpacity="0.6"
                      />
                      <line
                        x1="70"
                        y1="230"
                        x2="290"
                        y2="230"
                        stroke="#3B82F6"
                        strokeWidth="0.8"
                        strokeOpacity="0.35"
                      />
                      <line
                        x1="100"
                        y1="175"
                        x2="260"
                        y2="175"
                        stroke="#3B82F6"
                        strokeWidth="0.8"
                        strokeOpacity="0.35"
                      />

                      {/* Luminous Circuit Nodes */}
                      <circle cx="180" cy="82" r="5" fill="#E8CF7A" />
                      <circle
                        cx="180"
                        cy="82"
                        r="14"
                        stroke="#E8CF7A"
                        strokeOpacity="0.35"
                      />
                      <circle cx="180" cy="175" r="4" fill="#3B82F6" />
                      <circle cx="114" cy="175" r="3.5" fill="#C9A227" />
                      <circle cx="246" cy="175" r="3.5" fill="#C9A227" />
                      <circle cx="82" cy="230" r="3.5" fill="#3B82F6" />
                      <circle cx="278" cy="230" r="3.5" fill="#3B82F6" />
                    </svg>

                    <div className="space-y-1.5 border-t border-white/15 pt-4">
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#E8CF7A]">
                        ARCHITECTURAL DISCIPLINE
                      </p>
                      <p className="font-cormorant text-xl font-medium text-white">
                        18, Rajdanga Gold Park · Dedicated Terminal &amp;
                        Chip-Level Laboratories
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Three Principle Cards (Soft-UI Tiles with 1.25-Stroke Icons) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PHILOSOPHY_PRINCIPLES.map((item, idx) => (
            <ScrollReveal key={item.number} delayMs={idx * 90}>
              <TiltCard className="p-7 sm:p-8 h-full flex flex-col justify-between space-y-6">
                <div className="flex items-center justify-between">
                  <ProgramIconTile
                    name={item.icon}
                    tone={idx === 1 ? "gold" : "blue"}
                  />
                  <span className="font-mono-tech text-xs font-semibold text-[#C9A227]">
                    {item.number} // PRINCIPLE
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#0A1F44]/72 leading-[1.7]">
                    {item.description}
                  </p>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
