"use client";

import Link from "next/link";
import { ArrowUpRight, Compass, GraduationCap } from "lucide-react";
import { NeuralLatticeVisual } from "@/components/three/NeuralLatticeVisual";
import { ScrollReveal } from "@/components/ui/academy-primitives";

/**
 * Hero Section (`components/sections/HeroSection.tsx`):
 * - Two columns on desktop over `--ivory` (#F7F9FD) with soft radial blue glow,
 *   4% dot-matrix texture, and gold light flare.
 * - Left: Eyebrow with gold hairline, large Cormorant Garamond headline, one-sentence subhead,
 *   two CTAs (primary "Apply for Admission" in blue with gold shimmer; secondary "Explore Programs"
 *   as glass ghost), and a slim trust row.
 * - Right: 3D glass-and-gold Crystalline Neural Lattice inside a soft-UI/glass frame with
 *   floating glass chips ("Graphic Design", "Chip-Level Labs", "Cyber Security").
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F7F9FD] ivory-dot-grid pt-32 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32">
      {/* Soft Radial Blue & Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 22% 30%, rgba(29, 78, 216, 0.075), transparent 70%), radial-gradient(ellipse 50% 45% at 78% 45%, rgba(201, 162, 39, 0.09), transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Eyebrow, Large Serif Headline, One-Sentence Subhead, 2 CTAs & Slim Trust Row */}
          <div className="lg:col-span-7 space-y-7">
            <ScrollReveal>
              <div className="inline-flex items-center gap-3">
                <span className="h-[1px] w-10 bg-gradient-to-r from-[#C9A227] to-[#E8CF7A]" />
                <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0A1F44]/80">
                  WHERE CODE BECOMES CRAFT · KOLKATA
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={80}>
              <h1 className="font-cormorant font-semibold text-[#0A1F44] tracking-[-0.025em] leading-[1.04] text-[clamp(2.65rem,5vw,4.55rem)]">
                Precision computing education,{" "}
                <span className="italic font-medium text-[#1D4ED8]">
                  honed at an individual terminal.
                </span>
              </h1>
            </ScrollReveal>

            <ScrollReveal delayMs={160}>
              <p className="text-base sm:text-[18px] text-[#0A1F44]/75 leading-[1.7] max-w-[56ch]">
                Brightway Computer Academy trains serious learners in computer
                applications, graphic design and desktop publishing, office
                management and accounts, chip-level hardware engineering, mobile
                repair, multimedia, cyber security, and computer teaching.
              </p>
            </ScrollReveal>

            {/* Two Primary/Secondary CTAs + Quick Student Portal Pill */}
            <ScrollReveal delayMs={240}>
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/admissions"
                  className="inline-flex items-center justify-center gap-2 rounded-full btn-primary-gold-shimmer px-7 py-3.5 text-sm font-semibold"
                >
                  <span>Apply for Admission</span>
                  <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
                </Link>

                <a
                  href="#programs"
                  className="glass-panel inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-[#0A1F44] hover:border-[#C9A227]/50 transition-all"
                >
                  <Compass
                    className="h-4 w-4 text-[#1D4ED8]"
                    strokeWidth={1.5}
                  />
                  <span>Explore Programs</span>
                </a>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-semibold text-[#0A1F44]/75 hover:text-[#1D4ED8] transition-colors"
                >
                  <GraduationCap
                    className="h-4 w-4 text-[#C9A227]"
                    strokeWidth={1.5}
                  />
                  <span>Student Portal Sign In &rarr;</span>
                </Link>
              </div>
            </ScrollReveal>

            {/* Slim Trust Row */}
            <ScrollReveal delayMs={320}>
              <div className="pt-6 border-t border-[#0A1F44]/10 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    12{" "}
                    <span className="text-[#C9A227] text-lg font-normal">
                      Diplomas
                    </span>
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    Specialised Tracks
                  </p>
                </div>

                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    1 : 1{" "}
                    <span className="text-[#C9A227] text-lg font-normal">
                      Labs
                    </span>
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    Dedicated Terminals
                  </p>
                </div>

                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    WB-631
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    ISO 9001:2015 · RGYCSM
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Interactive 3D Glass-and-Gold Lattice inside Soft-UI Frame */}
          <div className="lg:col-span-5">
            <ScrollReveal delayMs={180}>
              <NeuralLatticeVisual />
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Bottom Thin Gold Light Path Divider */}
      <div className="absolute inset-x-0 bottom-0 h-[1px] gold-light-path opacity-70" />
    </section>
  );
}
