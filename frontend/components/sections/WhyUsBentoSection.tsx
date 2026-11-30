"use client";

import { useEffect, useState } from "react";
import {
  Monitor,
  Terminal,
  Award,
  Briefcase,
  Users,
} from "lucide-react";
import {
  AnimatedCounter,
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

const CODE_LINES = [
  "// Brightway Practical Lab Evaluation — Terminal 04",
  "module.verify({ track: 'ADCA / DCLE / ADCS' });",
  "ledger.reconcileGST({ status: 'BALANCED', precision: '100%' });",
  "prepress.exportCMYK({ dpi: 300, cropMarks: true });",
  "security.auditNetwork({ firewall: 'HARDENED', ports: 'VERIFIED' });",
];

/**
 * 6. Why Us Asymmetric Bento Grid (`components/sections/WhyUsBentoSection.tsx`):
 * - Asymmetric 12-column grid mixing soft-UI cards:
 *   1. Hands-on practical labs (with animated counter)
 *   2. Project-based learning (with live-code-style typing snippet in JetBrains Mono)
 *   3. Certified diploma programmes (with mini geometric SVG crest visual)
 *   4. Career and placement guidance
 *   5. Small batches & direct faculty mentorship
 */
export function WhyUsBentoSection() {
  const [activeLineIdx, setActiveLineIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLineIdx((prev) => (prev + 1) % CODE_LINES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="why-us"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-14">
        <ScrollReveal>
          <SectionHeader
            index="03 / WHY BRIGHTWAY"
            eyebrow="Institutional Distinction"
            title={
              <>
                Five structural advantages that turn{" "}
                <span className="italic font-medium text-[#1D4ED8]">
                  syllabus into skill.
                </span>
              </>
            }
            subtitle="Designed around dedicated hardware, small laboratory cohorts, and tangible project deliverables."
          />
        </ScrollReveal>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bento Card 1 (7 cols): Hands-on Practical Labs + Animated Counter */}
          <ScrollReveal className="lg:col-span-7">
            <TiltCard goldEdge className="p-7 sm:p-9 h-full flex flex-col justify-between space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-blue text-[#1D4ED8]">
                  <Monitor className="h-5 w-5" strokeWidth={1.25} />
                </div>
                <div className="text-right">
                  <p className="font-cormorant text-4xl sm:text-5xl font-semibold text-[#0A1F44]">
                    <AnimatedCounter target={100} suffix="%" />
                  </p>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#C9A227]">
                    1 : 1 TERMINAL ALLOCATION
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#1D4ED8] font-semibold">
                  01 // HANDS-ON PRACTICAL LABS
                </span>
                <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                  Individual workstations &amp; chip-level benches in every session
                </h3>
                <p className="text-sm text-[#0A1F44]/72 leading-[1.7] max-w-xl">
                  Every learner is assigned a dedicated desktop terminal or
                  hardware rework station for the full duration of class. You
                  never queue behind another student to execute an exercise.
                </p>
              </div>
            </TiltCard>
          </ScrollReveal>

          {/* Bento Card 2 (5 cols): Project-Based Learning + Live Code Snippet */}
          <ScrollReveal delayMs={90} className="lg:col-span-5">
            <TiltCard className="p-7 sm:p-8 h-full flex flex-col justify-between space-y-6">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-gold text-[#C9A227]">
                  <Terminal className="h-5 w-5" strokeWidth={1.25} />
                </div>
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#C9A227]">
                  02 // PROJECT-BASED
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                  Project-based learning with live deliverables
                </h3>
                <p className="text-sm text-[#0A1F44]/72 leading-[1.68]">
                  Build real GST books, commercial prepress files, working PCB
                  repairs, and hardened network setups rather than memorising
                  menu definitions.
                </p>
              </div>

              {/* Live Typing Code / Terminal Snippet in JetBrains Mono */}
              <div className="rounded-2xl bg-[#050F24] p-4 border border-[#C9A227]/30 font-mono-tech text-[11px] text-[#E6EEFB] space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-[#E8CF7A] pb-1.5 border-b border-white/10">
                  <span>BRIGHTWAY_LAB_CONSOLE</span>
                  <span>ACTIVE</span>
                </div>
                {CODE_LINES.map((line, idx) => (
                  <p
                    key={line}
                    className={`truncate transition-opacity duration-500 ${
                      idx === activeLineIdx
                        ? "text-[#E8CF7A] opacity-100 font-medium"
                        : "text-[#E6EEFB]/55 opacity-75"
                    }`}
                  >
                    {idx === activeLineIdx ? "▸ " : "  "}
                    {line}
                  </p>
                ))}
              </div>
            </TiltCard>
          </ScrollReveal>

          {/* Bento Card 3 (4 cols): Certified Diploma Programmes + Geometric Crest SVG */}
          <ScrollReveal delayMs={140} className="lg:col-span-4">
            <TiltCard className="p-7 h-full flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-gold text-[#C9A227]">
                  <Award className="h-5 w-5" strokeWidth={1.25} />
                </div>
                {/* Mini SVG Precision Seal */}
                <svg
                  viewBox="0 0 64 64"
                  className="h-12 w-12"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="#C9A227"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <polygon
                    points="32,10 50,21 50,43 32,54 14,43 14,21"
                    stroke="#1D4ED8"
                    strokeWidth="1.2"
                    fill="rgba(230,238,251,0.45)"
                  />
                  <circle cx="32" cy="32" r="5" fill="#C9A227" />
                </svg>
              </div>

              <div className="space-y-2">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#C9A227]">
                  03 // CERTIFIED DIPLOMAS
                </span>
                <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                  Structured diploma programmes &amp; digital ledger
                </h3>
                <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-[1.68]">
                  Formal semester evaluations, verifiable credentials, online
                  Razorpay fee receipts, and downloadable digital Student ID
                  cards.
                </p>
              </div>
            </TiltCard>
          </ScrollReveal>

          {/* Bento Card 4 (4 cols): Career & Placement Guidance */}
          <ScrollReveal delayMs={200} className="lg:col-span-4">
            <TiltCard className="p-7 h-full flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-blue text-[#1D4ED8]">
                  <Briefcase className="h-5 w-5" strokeWidth={1.25} />
                </div>
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#1D4ED8]">
                  04 // CAREER GUIDANCE
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                  Career, freelance &amp; enterprise readiness
                </h3>
                <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-[1.68]">
                  Dedicated portfolio reviews, technical interview preparation,
                  and practical guidance for launching independent design or
                  hardware service practices.
                </p>
              </div>
            </TiltCard>
          </ScrollReveal>

          {/* Bento Card 5 (4 cols): Small Batches */}
          <ScrollReveal delayMs={260} className="lg:col-span-4">
            <TiltCard className="p-7 h-full flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl icon-tile-blue text-[#1D4ED8]">
                  <Users className="h-5 w-5" strokeWidth={1.25} />
                </div>
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#1D4ED8]">
                  05 // SMALL COHORTS
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                  Small batches with direct faculty supervision
                </h3>
                <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-[1.68]">
                  Controlled batch sizes across morning and evening laboratory
                  slots ensure every learner receives personal troubleshooting
                  and critique.
                </p>
              </div>
            </TiltCard>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
