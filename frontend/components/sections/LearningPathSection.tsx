"use client";

import { useEffect, useRef, useState } from "react";
import { LEARNING_PATH_STAGES } from "@/lib/content";
import {
  ScrollReveal,
  SectionHeader,
} from "@/components/ui/academy-primitives";

/**
 * 7. Learning Path (`components/sections/LearningPathSection.tsx`):
 * - 5-stage horizontal / vertical timeline (Foundation, Core, Specialisation, Capstone, Career)
 *   with scroll-linked progress line in gold (`#C9A227` -> `#E8CF7A`) and nodes that illuminate.
 * - Tinted `--blue-100` (`#E6EEFB`) surface rhythm.
 */
export function LearningPathSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStageIdx, setActiveStageIdx] = useState<number>(2);
  const [scrollProgress, setScrollProgress] = useState<number>(0.5);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight || 800;
      const raw = (viewH * 0.7 - rect.top) / (rect.height * 0.85);
      const clamped = Math.max(0.1, Math.min(1, raw));
      setScrollProgress(clamped);
      const stageIdx = Math.min(
        LEARNING_PATH_STAGES.length - 1,
        Math.floor(clamped * LEARNING_PATH_STAGES.length)
      );
      setActiveStageIdx(stageIdx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="learning-path"
      className="relative bg-[#E6EEFB]/65 py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.08]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-16">
        <ScrollReveal>
          <SectionHeader
            index="04 / LEARNING PATH"
            eyebrow="Five-Stage Pedagogical Progression"
            title={
              <>
                A deliberate arc from{" "}
                <span className="italic font-medium text-[#1D4ED8]">
                  first keystroke to capstone mastery.
                </span>
              </>
            }
            subtitle="Every diploma programme follows a structured five-phase progression connected by continuous practical evaluation."
          />
        </ScrollReveal>

        {/* Scroll-Linked Gold Light-Path Timeline */}
        <div className="relative">
          {/* Desktop Horizontal Gold Progress Rail */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-8 right-8 top-9 h-[2px] bg-[#0A1F44]/10 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#C9A227] via-[#E8CF7A] to-[#1D4ED8] transition-all duration-300"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {LEARNING_PATH_STAGES.map((stage, idx) => {
              const illuminated = idx <= activeStageIdx;
              return (
                <ScrollReveal key={stage.step} delayMs={idx * 80}>
                  <div
                    onMouseEnter={() => setActiveStageIdx(idx)}
                    className="relative flex flex-col h-full space-y-5 group"
                  >
                    {/* Illuminating Timeline Node */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl font-mono-tech text-xs font-semibold transition-all duration-500 ${
                          illuminated
                            ? "bg-[#0A1F44] text-[#E8CF7A] border border-[#C9A227] shadow-[0_10px_24px_rgba(201,162,39,0.28)]"
                            : "bg-white text-[#0A1F44]/60 border border-[#0A1F44]/10"
                        }`}
                      >
                        <span>{stage.step}</span>
                        {illuminated && (
                          <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#C9A227] ring-4 ring-[#F7F9FD]" />
                        )}
                      </div>

                      <div className="lg:hidden h-[1px] flex-1 gold-light-path" />
                    </div>

                    {/* Stage Card */}
                    <div
                      className={`flex-1 rounded-3xl p-6 transition-all duration-500 ${
                        illuminated
                          ? "soft-card-gold"
                          : "soft-card opacity-90 hover:opacity-100"
                      }`}
                    >
                      <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
                        STAGE {stage.step} · {stage.phase}
                      </span>
                      <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44] mt-1.5 leading-snug">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[#0A1F44]/72 leading-[1.68] mt-2.5">
                        {stage.description}
                      </p>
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
