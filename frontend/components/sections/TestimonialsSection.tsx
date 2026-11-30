"use client";

import { useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { STUDENT_TESTIMONIALS } from "@/lib/content";
import { ScrollReveal, SectionHeader } from "@/components/ui/academy-primitives";

/**
 * 11. Testimonials (`components/sections/TestimonialsSection.tsx`):
 * - Refined carousel with large quote marks in gold (`#C9A227`), student monogram/portrait,
 *   course code, and career outcome.
 * - Pointer & keyboard accessible (ArrowLeft / ArrowRight).
 */
export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const prevSlide = () => {
    setActiveIndex(
      (prev) =>
        (prev - 1 + STUDENT_TESTIMONIALS.length) % STUDENT_TESTIMONIALS.length
    );
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % STUDENT_TESTIMONIALS.length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") prevSlide();
    if (e.key === "ArrowRight") nextSlide();
  };

  const active = STUDENT_TESTIMONIALS[activeIndex];

  return (
    <section
      id="testimonials"
      className="relative bg-[#F7F9FD] ivory-dot-grid py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <ScrollReveal>
            <SectionHeader
              index="08 / STUDENT VOICES"
              eyebrow="Alumni & Practitioner Reflections"
              title={
                <>
                  Quiet confidence earned through{" "}
                  <span className="italic font-medium text-[#1D4ED8]">
                    laboratory practice.
                  </span>
                </>
              }
            />
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full soft-card text-[#0A1F44] hover:text-[#1D4ED8] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next testimonial"
                className="flex h-11 w-11 items-center justify-center rounded-full soft-card text-[#0A1F44] hover:text-[#1D4ED8] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal delayMs={120}>
          <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            role="region"
            aria-roledescription="carousel"
            aria-label="Student testimonials carousel"
            className="rounded-[28px] soft-card-gold p-8 sm:p-12 lg:p-14 focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Large Gold Serif Quote Mark + Testimonial Quote */}
              <div className="lg:col-span-8 space-y-4">
                <span
                  aria-hidden="true"
                  className="block font-cormorant text-7xl sm:text-8xl leading-none text-[#C9A227]/75 select-none"
                >
                  “
                </span>
                <p className="font-cormorant text-2xl sm:text-3xl lg:text-[34px] font-medium leading-[1.32] text-[#0A1F44] -mt-6">
                  {active.quote}
                </p>
              </div>

              {/* Student Attribution Card */}
              <div className="lg:col-span-4 rounded-3xl soft-inset p-6 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0A1F44] text-[#E8CF7A] font-cormorant text-xl font-semibold border border-[#C9A227]/40">
                    {active.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-cormorant text-xl font-semibold text-[#0A1F44]">
                      {active.name}
                    </p>
                    <p className="font-mono-tech text-[10.5px] text-[#C9A227] uppercase tracking-[0.14em]">
                      VERIFIED GRADUATE
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#0A1F44]/10 space-y-1 text-xs">
                  <p className="font-semibold text-[#1D4ED8]">{active.course}</p>
                  <p className="text-[#0A1F44]/70">{active.outcome}</p>
                </div>

                {/* Pagination Indicators */}
                <div className="pt-2 flex items-center gap-2">
                  {STUDENT_TESTIMONIALS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View testimonial ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? "w-8 bg-[#C9A227]"
                          : "w-2.5 bg-[#0A1F44]/20 hover:bg-[#0A1F44]/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
