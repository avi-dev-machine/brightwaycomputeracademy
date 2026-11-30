"use client";

import { OUTCOMES_STATS } from "@/lib/content";
import {
  AnimatedCounter,
  ScrollReveal,
  SectionHeader,
} from "@/components/ui/academy-primitives";

/**
 * 9. Outcomes Section (`components/sections/OutcomesSection.tsx`):
 * - Large stats with animated count-up in the Cormorant Garamond display serif (gold numerals),
 *   on a deep `--navy-950` (`#050F24`) section with the architectural glowing circuit arch behind at low opacity.
 */
export function OutcomesSection() {
  return (
    <section
      id="outcomes"
      className="relative overflow-hidden bg-[#050F24] py-20 sm:py-28 lg:py-36 text-white"
    >
      {/* Top & Bottom Gold Light-Path Hairlines */}
      <div className="absolute inset-x-0 top-0 h-[1px] gold-light-path opacity-75" />
      <div className="absolute inset-x-0 bottom-0 h-[1px] gold-light-path opacity-75" />

      {/* Low-Opacity Architectural Circuit Arch Backdrop */}
      <svg
        viewBox="0 0 1200 500"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="navyArchGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#C9A227" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#050F24" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="500" fill="url(#navyArchGlow)" />
        <path
          d="M260 500 V240 C260 95 412 20 600 20 C788 20 940 95 940 240 V500"
          stroke="#E8CF7A"
          strokeWidth="1.2"
        />
        <path
          d="M360 500 V250 C360 135 468 70 600 70 C732 70 840 135 840 250 V500"
          stroke="#3B82F6"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <line x1="600" y1="20" x2="600" y2="500" stroke="#C9A227" strokeWidth="1" />
        <line x1="120" y1="380" x2="1080" y2="380" stroke="#E8CF7A" strokeWidth="0.8" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-16">
        <ScrollReveal>
          <SectionHeader
            index="06 / OUTCOMES & STANDARDS"
            eyebrow="Measured By Terminal Competency"
            title={
              <>
                Academic rigour quantified through{" "}
                <span className="italic font-medium text-[#E8CF7A]">
                  practical execution.
                </span>
              </>
            }
            subtitle="Every metric reflects our commitment to individual terminal access, structured diploma syllabi, and verifiable student outcomes."
            dark
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {OUTCOMES_STATS.map((stat, idx) => (
            <ScrollReveal key={stat.label} delayMs={idx * 90}>
              <div className="rounded-3xl bg-[#0A1F44]/85 border border-[#C9A227]/30 p-7 sm:p-8 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.35)] h-full flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.22em] text-[#E8CF7A]/80">
                    METRIC 0{idx + 1}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" />
                </div>

                <p className="font-cormorant text-5xl sm:text-6xl font-semibold text-[#E8CF7A] tracking-tight">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>

                <div className="pt-3 border-t border-white/10 space-y-1">
                  <h3 className="font-semibold text-sm sm:text-base text-white">
                    {stat.label}
                  </h3>
                  <p className="text-xs text-[#E6EEFB]/70 leading-relaxed">
                    {stat.detail}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
