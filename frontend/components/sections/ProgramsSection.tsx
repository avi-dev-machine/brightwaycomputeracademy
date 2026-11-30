"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Sparkles,
  X,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
} from "lucide-react";
import {
  BRIGHTWAY_PROGRAMS,
  COURSE_RECOMMENDER_GOALS,
  PROGRAM_CATEGORIES,
  type AcademyProgram,
  type ProgramCategory,
} from "@/lib/content";
import {
  ProgramIconTile,
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

/**
 * 5. Programs Section (`components/sections/ProgramsSection.tsx`):
 * - Uses strictly the 12 approved diploma courses from Section 5 of the specification.
 * - Highlights the 3 Flagship programmes (`ADCA`, `DCAGD`, `ADCS`) as larger feature cards
 *   at the top with a faint gold edge.
 * - Filterable course catalogue with pill tabs: All, Computer Applications, Design & Publishing,
 *   Office & Accounts, Hardware & Mobile, Security, Teaching.
 * - Interactive "Which course is right for me?" helper by goal (Job, Design, Hardware/Business, Teaching).
 * - Clicking any course opens a detailed Syllabus & Eligibility Dialog (using clearly marked `TBD`
 *   placeholders in `lib/content.ts` where client values are pending).
 */
export function ProgramsSection() {
  const [selectedCategory, setSelectedCategory] =
    useState<ProgramCategory>("All");
  const [selectedGoalId, setSelectedGoalId] = useState<string>(
    COURSE_RECOMMENDER_GOALS[0].id
  );
  const [activeProgramModal, setActiveProgramModal] =
    useState<AcademyProgram | null>(null);

  const flagshipPrograms = BRIGHTWAY_PROGRAMS.filter((p) => p.flagship);
  const filteredPrograms =
    selectedCategory === "All"
      ? BRIGHTWAY_PROGRAMS
      : BRIGHTWAY_PROGRAMS.filter((p) => p.category === selectedCategory);

  const activeGoal =
    COURSE_RECOMMENDER_GOALS.find((g) => g.id === selectedGoalId) ||
    COURSE_RECOMMENDER_GOALS[0];
  const recommendedPrograms = BRIGHTWAY_PROGRAMS.filter((p) =>
    activeGoal.recommendedCodes.includes(p.code)
  );

  return (
    <section
      id="programs"
      className="relative bg-[#F7F9FD] ivory-dot-grid py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <ScrollReveal>
            <SectionHeader
              index="02 / PROGRAMS"
              eyebrow="12 Professional Diploma Tracks"
              title={
                <>
                  Curated technical diplomas built for{" "}
                  <span className="italic font-medium text-[#1D4ED8]">
                    professional command.
                  </span>
                </>
              }
              subtitle="Explore our twelve diploma programmes across computer applications, graphic design and publishing, office management and accounts, chip-level hardware engineering, mobile repair, cyber security, and computer teaching."
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-full btn-primary-gold-shimmer px-6 py-3 text-xs font-semibold self-start lg:self-auto"
            >
              <span>Proceed to Online Admission</span>
              <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
            </Link>
          </ScrollReveal>
        </div>

        {/* =================================================================
            A. THREE FLAGSHIP PROGRAMMES (ADCA · DCAGD · ADCS) WITH GOLD EDGE
           ================================================================= */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#C9A227]" />
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#0A1F44]">
                FLAGSHIP DIPLOMA PROGRAMMES
              </span>
            </div>
            <span className="font-mono-tech text-[11px] text-[#0A1F44]/60 hidden sm:inline">
              ADCA · DCAGD · ADCS
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {flagshipPrograms.map((prog, idx) => (
              <ScrollReveal key={prog.code} delayMs={idx * 90}>
                <TiltCard
                  goldEdge
                  onClick={() => setActiveProgramModal(prog)}
                  className="p-7 sm:p-8 h-full flex flex-col justify-between cursor-pointer group"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <ProgramIconTile name={prog.icon} tone="gold" size="lg" />
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF7EA] border border-[#C9A227]/35 px-3 py-1 font-mono-tech text-[10.5px] font-semibold text-[#0A1F44]">
                          <Sparkles className="h-3 w-3 text-[#C9A227]" />
                          FLAGSHIP · {prog.code}
                        </span>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#0A1F44]/55 mt-1">
                          {prog.category}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="font-cormorant text-2xl sm:text-[26px] font-semibold leading-[1.18] text-[#0A1F44] group-hover:text-[#1D4ED8] transition-colors">
                        {prog.title}
                      </h3>
                      <p className="text-sm text-[#0A1F44]/72 leading-[1.68]">
                        {prog.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#0A1F44]/[0.08] flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] text-[#0A1F44]/65">
                      {prog.labFormat}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] relative after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-0 after:bg-[#C9A227] group-hover:after:w-full after:transition-all">
                      <span>View details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* =================================================================
            B. FILTERABLE 12-COURSE CATALOGUE (PILL TABS + SOFT-UI CARDS)
           ================================================================= */}
        <div className="space-y-8">
          {/* Pill Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter diploma programmes by discipline"
            className="flex flex-wrap items-center gap-2 rounded-3xl p-2 soft-inset"
          >
            {PROGRAM_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0A1F44] text-white shadow-sm"
                      : "text-[#0A1F44]/75 hover:text-[#0A1F44] hover:bg-white/70"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((prog, idx) => (
              <ScrollReveal key={prog.code} delayMs={(idx % 6) * 60}>
                <TiltCard
                  goldEdge={prog.flagship}
                  onClick={() => setActiveProgramModal(prog)}
                  className="p-6 sm:p-7 h-full flex flex-col justify-between cursor-pointer group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <ProgramIconTile
                        name={prog.icon}
                        tone={prog.flagship ? "gold" : "blue"}
                      />
                      <div className="text-right">
                        <span className="inline-block rounded-full bg-[#E6EEFB] px-3 py-1 font-mono-tech text-xs font-semibold text-[#1D4ED8]">
                          {prog.code}
                        </span>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#0A1F44]/55 mt-1">
                          {prog.category}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-cormorant text-[22px] font-semibold leading-[1.2] text-[#0A1F44] group-hover:text-[#1D4ED8] transition-colors">
                        {prog.title}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[#0A1F44]/72 leading-[1.65] line-clamp-2">
                        {prog.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#0A1F44]/[0.07] flex items-center justify-between">
                    <span className="font-mono-tech text-[10.5px] text-[#0A1F44]/60">
                      1:1 Practical Lab
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] relative after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-0 after:bg-[#C9A227] group-hover:after:w-full after:transition-all">
                      <span>View details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* =================================================================
            C. "WHICH COURSE IS RIGHT FOR ME?" INTERACTIVE GOAL HELPER
           ================================================================= */}
        <ScrollReveal>
          <div className="rounded-[28px] soft-card-gold p-7 sm:p-10 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#0A1F44]/10 pb-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2.5">
                  <span className="h-[1px] w-8 bg-[#C9A227]" />
                  <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
                    ACADEMIC ADVISOR HELPER
                  </span>
                </div>
                <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                  Which diploma programme fits your objective?
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#0A1F44]/70 max-w-md">
                Select your primary career or learning direction below to view
                the recommended Brightway diploma tracks.
              </p>
            </div>

            {/* 4 Goal Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {COURSE_RECOMMENDER_GOALS.map((goal, idx) => {
                const isSelected = goal.id === activeGoal.id;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={`rounded-2xl p-4 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#0A1F44] text-white shadow-md"
                        : "soft-inset text-[#0A1F44] hover:bg-white"
                    }`}
                  >
                    <span
                      className={`font-mono-tech text-[10px] uppercase tracking-[0.18em] ${
                        isSelected ? "text-[#E8CF7A]" : "text-[#C9A227]"
                      }`}
                    >
                      GOAL 0{idx + 1}
                    </span>
                    <p className="font-semibold text-xs sm:text-sm mt-1">
                      {goal.goalLabel}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Recommended Courses Output */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-2.5">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#1D4ED8] font-semibold">
                  RECOMMENDED PATHWAY
                </span>
                <h4 className="font-cormorant text-2xl font-semibold text-[#0A1F44]">
                  {activeGoal.promptTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#0A1F44]/72 leading-relaxed">
                  {activeGoal.rationale}
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {recommendedPrograms.map((rec) => (
                  <button
                    key={rec.code}
                    type="button"
                    onClick={() => setActiveProgramModal(rec)}
                    className="rounded-2xl bg-white border border-[#0A1F44]/10 hover:border-[#C9A227] p-4 text-left shadow-xs transition-all flex items-start justify-between gap-3 cursor-pointer group"
                  >
                    <div>
                      <span className="font-mono-tech text-xs font-bold text-[#1D4ED8]">
                        {rec.code}
                      </span>
                      <p className="font-cormorant text-lg font-semibold text-[#0A1F44] group-hover:text-[#1D4ED8] mt-0.5 leading-snug">
                        {rec.title}
                      </p>
                      <p className="font-mono-tech text-[10px] text-[#0A1F44]/55 mt-1">
                        Click for syllabus &amp; eligibility
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#C9A227] shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* =================================================================
          D. COURSE DETAIL DIALOG (SYLLABUS, DURATION & ELIGIBILITY)
         ================================================================= */}
      {activeProgramModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#050F24]/60 backdrop-blur-sm"
          onClick={() => setActiveProgramModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-[28px] bg-[#F7F9FD] border border-[#C9A227]/40 p-6 sm:p-8 shadow-[0_28px_72px_rgba(5,15,36,0.38)] max-h-[90vh] overflow-y-auto space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#0A1F44]/10 pb-5">
              <div className="flex items-center gap-4">
                <ProgramIconTile
                  name={activeProgramModal.icon}
                  tone={activeProgramModal.flagship ? "gold" : "blue"}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0A1F44] px-3 py-0.5 font-mono-tech text-xs font-semibold text-[#E8CF7A]">
                      {activeProgramModal.code}
                    </span>
                    <span className="font-mono-tech text-xs text-[#0A1F44]/65">
                      {activeProgramModal.category}
                    </span>
                  </div>
                  <h3
                    id="course-dialog-title"
                    className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44] mt-1"
                  >
                    {activeProgramModal.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveProgramModal(null)}
                aria-label="Close programme details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0A1F44]/15 bg-white text-[#0A1F44] hover:bg-[#E6EEFB] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#0A1F44]/80 leading-relaxed">
              {activeProgramModal.summary}
            </p>

            {/* Metadata Grid: Duration, Eligibility, Laboratory Format */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl soft-inset p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#C9A227]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>DURATION</span>
                </div>
                <p className="text-xs font-semibold text-[#0A1F44] mt-1">
                  {activeProgramModal.duration}
                </p>
              </div>

              <div className="rounded-2xl soft-inset p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#1D4ED8]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>ELIGIBILITY</span>
                </div>
                <p className="text-xs font-semibold text-[#0A1F44] mt-1">
                  {activeProgramModal.eligibility}
                </p>
              </div>

              <div className="rounded-2xl soft-inset p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#0A1F44]/70">
                  <Layers className="h-3.5 w-3.5" />
                  <span>LAB FORMAT</span>
                </div>
                <p className="text-xs font-semibold text-[#0A1F44] mt-1">
                  {activeProgramModal.labFormat}
                </p>
              </div>
            </div>

            {/* Syllabus Modules */}
            <div className="space-y-3">
              <h4 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#0A1F44]">
                CURRICULUM &amp; SYLLABUS OUTLINE
              </h4>
              <ul className="space-y-2.5">
                {activeProgramModal.syllabusModules.map((mod) => (
                  <li
                    key={mod}
                    className="flex items-start gap-2.5 rounded-2xl bg-white border border-[#0A1F44]/[0.07] p-3.5 text-xs sm:text-sm text-[#0A1F44]/85"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Career Pathways */}
            <div className="space-y-2">
              <h4 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#0A1F44]">
                PROFESSIONAL PATHWAYS
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeProgramModal.careerPathways.map((role) => (
                  <span
                    key={role}
                    className="rounded-full bg-[#E6EEFB] px-3.5 py-1 text-xs font-semibold text-[#1D4ED8]"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal Footer CTAs */}
            <div className="pt-4 border-t border-[#0A1F44]/10 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono-tech text-[11px] text-[#0A1F44]/60">
                Fee structure &amp; batch schedule confirmed at admission counselling.
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveProgramModal(null)}
                  className="rounded-full border border-[#0A1F44]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#0A1F44] cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href="/admissions"
                  onClick={() => setActiveProgramModal(null)}
                  className="inline-flex items-center gap-1.5 rounded-full btn-primary-gold-shimmer px-6 py-2.5 text-xs font-semibold"
                >
                  <span>Apply for {activeProgramModal.code}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#E8CF7A]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
