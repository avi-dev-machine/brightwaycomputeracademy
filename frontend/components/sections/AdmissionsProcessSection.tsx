"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ADMISSIONS_STEPS } from "@/lib/content";
import {
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

/**
 * 12. Admissions Process (`components/sections/AdmissionsProcessSection.tsx`):
 * - 4 numbered steps (01 Enquire, 02 Assessment, 03 Counselling, 04 Enrol)
 *   in connected soft-UI cards with a thin gold light-path connector.
 */
export function AdmissionsProcessSection() {
  return (
    <section
      id="admissions-process"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <ScrollReveal>
            <SectionHeader
              index="09 / ADMISSIONS PROCESS"
              eyebrow="Clear Four-Step Enrolment"
              title={
                <>
                  From initial counselling to your{" "}
                  <span className="italic font-medium text-[#1D4ED8]">
                    assigned terminal.
                  </span>
                </>
              }
              subtitle="Our admissions desk guides you through course selection, batch timing, and digital student portal onboarding."
            />
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-full btn-primary-gold-shimmer px-6 py-3 text-xs font-semibold self-start lg:self-auto"
            >
              <span>Open Online Admission Form</span>
              <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
            </Link>
          </ScrollReveal>
        </div>

        {/* 4 Connected Soft-UI Cards */}
        <div className="relative">
          {/* Desktop Horizontal Connecting Gold Hairline */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-16 right-16 top-1/2 -translate-y-1/2 h-[1px] gold-light-path"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {ADMISSIONS_STEPS.map((item, idx) => (
              <ScrollReveal key={item.step} delayMs={idx * 90}>
                <TiltCard
                  goldEdge={idx === 3}
                  className="p-7 h-full flex flex-col justify-between space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-gold font-cormorant text-2xl font-semibold text-[#C9A227]">
                      {item.step}
                    </span>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#0A1F44]/55">
                      STEP {item.step} / 04
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1D4ED8]">
                      {item.subtitle}
                    </p>
                    <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-[1.68]">
                      {item.description}
                    </p>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
