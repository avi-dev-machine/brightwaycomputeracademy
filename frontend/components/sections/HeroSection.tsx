"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  GraduationCap,
  ShieldCheck,
  PenTool,
  CircuitBoard,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/academy-primitives";

/**
 * Hero Section (`components/sections/HeroSection.tsx`):
 * - Two columns on desktop over `--ivory` (#F7F9FD) with soft radial blue glow,
 *   4% dot-matrix texture, and gold light flare.
 * - Left: Eyebrow with gold hairline, large Cormorant Garamond headline, one-sentence subhead,
 *   CTAs ("Apply for Admission", "Explore Programs", plus separate "Student Login" & "Admin Portal" links),
 *   and slim trust row.
 * - Right: Quiet-luxury AI editorial computer workstation image (`/images/hero-workstation.jpg`)
 *   framed inside a Soft-UI / Glass frame with a faint gold hairline and subtle floating glass tags.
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
          {/* Left Column: Eyebrow, Large Serif Headline, One-Sentence Subhead, CTAs & Slim Trust Row */}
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

            {/* Primary & Secondary CTAs */}
            <ScrollReveal delayMs={240}>
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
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
                </div>

                {/* Separate Student Portal & Admin Portal Quick Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0A1F44]/12 bg-white px-4 py-2 text-xs font-semibold text-[#0A1F44] hover:border-[#1D4ED8] transition-colors"
                  >
                    <GraduationCap
                      className="h-3.5 w-3.5 text-[#1D4ED8]"
                      strokeWidth={1.5}
                    />
                    <span>Student Portal Login</span>
                  </Link>

                  <Link
                    href="/admin-login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 bg-[#FBF7EA] px-4 py-2 text-xs font-semibold text-[#0A1F44] hover:border-[#C9A227] transition-colors"
                  >
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#C9A227]"
                      strokeWidth={1.5}
                    />
                    <span>Admin Portal (Fee &amp; Super Admin)</span>
                  </Link>
                </div>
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

          {/* Right Column: Subtle Editorial Computer Workstation Photograph inside Soft-UI / Glass Frame */}
          <div className="lg:col-span-5">
            <ScrollReveal delayMs={180}>
              <div className="relative mx-auto w-full max-w-[540px]">
                {/* Soft Champagne Gold & Sapphire Ambient Backlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-5 rounded-[36px] opacity-75 blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle at 60% 35%, rgba(232, 207, 122, 0.32), rgba(29, 78, 216, 0.12) 55%, transparent 78%)",
                  }}
                />

                {/* Soft-UI Frame with Faint Gold Edge */}
                <div className="relative overflow-hidden rounded-[28px] soft-card-gold p-4 sm:p-5">
                  <div className="flex items-center justify-between border-b border-[#0A1F44]/[0.07] pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#C9A227]" />
                      <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#0A1F44]/70">
                        BRIGHTWAY // TERMINAL WORKSTATION
                      </span>
                    </div>
                    <span className="font-mono-tech text-[10.5px] text-[#1D4ED8] font-medium">
                      1 : 1 PRACTICAL LAB
                    </span>
                  </div>

                  {/* AI-Generated Quiet-Luxury Workstation Photograph */}
                  <div className="relative overflow-hidden rounded-2xl bg-[#E6EEFB]/40">
                    <img
                      src="/images/hero-workstation.jpg"
                      alt="Brightway Computer Academy dedicated desktop workstation displaying editorial typography, design layout grids, and accounting ledgers"
                      className="w-full h-[310px] sm:h-[370px] object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050F24]/25 via-transparent to-transparent"
                    />
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#0A1F44]/[0.07] flex items-center justify-between text-[11px] font-mono-tech text-[#0A1F44]/65">
                    <span>WHERE CODE BECOMES CRAFT</span>
                    <span className="text-[#C9A227]">ASC CENTRE WB-631</span>
                  </div>
                </div>

                {/* 3 Subtle Floating Glass Chips */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-0">
                  <div
                    className="glass-panel rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#0A1F44] sm:absolute sm:top-12 sm:-left-4"
                    style={{ animation: "chip-drift-1 6s ease-in-out infinite" }}
                  >
                    <PenTool
                      className="h-3.5 w-3.5 text-[#1D4ED8]"
                      strokeWidth={1.5}
                    />
                    <span>Graphic Design</span>
                  </div>

                  <div
                    className="glass-panel rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#0A1F44] sm:absolute sm:top-1/2 sm:-right-4"
                    style={{ animation: "chip-drift-2 7s ease-in-out infinite" }}
                  >
                    <CircuitBoard
                      className="h-3.5 w-3.5 text-[#C9A227]"
                      strokeWidth={1.5}
                    />
                    <span>Chip-Level Labs</span>
                  </div>

                  <div
                    className="glass-panel rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#0A1F44] sm:absolute sm:bottom-14 sm:left-4"
                    style={{ animation: "chip-drift-3 6.5s ease-in-out infinite" }}
                  >
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#1D4ED8]"
                      strokeWidth={1.5}
                    />
                    <span>Cyber Security</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Bottom Thin Gold Light Path Divider */}
      <div className="absolute inset-x-0 bottom-0 h-[1px] gold-light-path opacity-70" />
    </section>
  );
}
