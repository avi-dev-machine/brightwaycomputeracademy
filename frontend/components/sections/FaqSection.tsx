"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/content";
import { ScrollReveal, SectionHeader } from "@/components/ui/academy-primitives";

/**
 * 13. FAQ Section (`components/sections/FaqSection.tsx`):
 * - Accessible Accordion restyled to the Soft-UI / Ivory / Gold system with smooth height animation.
 */
export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative bg-[#E6EEFB]/55 py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.08]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <ScrollReveal>
              <SectionHeader
                index="10 / FAQ"
                eyebrow="Academic & Laboratory Clarifications"
                title={
                  <>
                    Frequently asked{" "}
                    <span className="italic font-medium text-[#1D4ED8]">
                      questions.
                    </span>
                  </>
                }
                subtitle="Clear answers regarding diploma selection, 1:1 terminal allocation, laboratory schedules, and the digital student portal."
              />
            </ScrollReveal>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <ScrollReveal key={item.question} delayMs={idx * 65}>
                  <div
                    className={`rounded-3xl transition-all duration-300 ${
                      isOpen ? "soft-card-gold" : "soft-card"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                    >
                      <span className="font-cormorant text-xl sm:text-2xl font-semibold text-[#0A1F44] leading-snug">
                        {item.question}
                      </span>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ${
                          isOpen
                            ? "bg-[#0A1F44] text-[#E8CF7A] rotate-180"
                            : "soft-inset text-[#0A1F44]"
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-6 pb-6 pt-1 text-xs sm:text-sm text-[#0A1F44]/75 leading-[1.7] border-t border-[#0A1F44]/[0.06]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
