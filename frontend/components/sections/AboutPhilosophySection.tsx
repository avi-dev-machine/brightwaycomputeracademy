"use client";

import { PHILOSOPHY_PRINCIPLES } from "@/lib/content";
import {
  ProgramIconTile,
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

/**
 * About / Philosophy (`components/sections/AboutPhilosophySection.tsx`):
 * - Clean editorial layout without any diagram: large Cormorant Garamond serif statement,
 *   Academic Charter quote, and three soft-UI principle cards.
 */
export function AboutPhilosophySection() {
  return (
    <section
      id="philosophy"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Left Column (7 cols): Section Header & Editorial Statement */}
          <div className="lg:col-span-7">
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
                subtitle="At Brightway Computer Education, competence is measured by what a student can build, balance, design, diagnose, or defend at a live workstation."
              />
            </ScrollReveal>
          </div>

          {/* Right Column (5 cols): Editorial Charter Quote */}
          <div className="lg:col-span-5">
            <ScrollReveal delayMs={100}>
              <blockquote className="rounded-3xl soft-inset p-6 sm:p-8 border-l-2 border-l-[#C9A227]">
                <p className="font-cormorant text-2xl sm:text-[26px] leading-[1.34] text-[#0A1F44] font-medium">
                  “Theory introduces the instrument;{" "}
                  <span className="text-[#1D4ED8] italic">
                    unhurried hours at your own terminal
                  </span>{" "}
                  forge the practitioner.”
                </p>
                <footer className="mt-4 flex items-center gap-3 font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#0A1F44]/65">
                  <span className="h-[1px] w-6 bg-[#C9A227]" />
                  <span>BRIGHTWAY ACADEMIC CHARTER · ASC CENTRE WB-631</span>
                </footer>
              </blockquote>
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
