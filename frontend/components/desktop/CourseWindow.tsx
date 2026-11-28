"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileCheck2,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import {
  FLAVOR_META,
  SITE_CONTENT,
  type AcademyCourse,
} from "@/content/site";
import { CourseAppIcon } from "./CourseAppIcon";
import { ScrambleText } from "@/components/fx/ScrambleText";
import { usePointerGlow } from "@/hooks/usePointerGlow";

/**
 * macOS/iOS Liquid-Glass Course App Window (`frontend-revamp.md` Section 9.3).
 * Opens when a user taps a Launchpad course icon or Dock icon.
 * Includes traffic-light close button, Esc handler, tool chips, expandable
 * syllabus accordion, "Book a free demo class" CTA, and "Online Admission Form" link.
 */
export function CourseWindow({
  course,
  onClose,
  onBookDemo,
  isNight,
}: {
  course: AcademyCourse | null;
  onClose: () => void;
  onBookDemo: (courseCode: string) => void;
  isNight: boolean;
}) {
  const [openModuleIdx, setOpenModuleIdx] = useState<number>(0);
  const glowRef = usePointerGlow<HTMLDivElement>();

  useEffect(() => {
    setOpenModuleIdx(0);
  }, [course?.slug]);

  useEffect(() => {
    if (!course) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [course, onClose]);

  if (!course) return null;

  const flavor = FLAVOR_META[course.flavor] || FLAVOR_META.bondi;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${course.code} — ${course.title}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B0C1F]/65 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={glowRef}
        onClick={(e) => e.stopPropagation()}
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] border border-white/25 shadow-2xl animate-rise`}
      >
        {/* macOS Window Title Bar with Traffic Lights */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-[#0B0C1F]/65 backdrop-blur-xl px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close course window"
              className="group flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF5F57] hover:brightness-110 cursor-pointer"
            >
              <span className="text-[9px] font-bold text-black/70 opacity-0 group-hover:opacity-100">
                ×
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize course window"
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FEBC2E] hover:brightness-110 cursor-pointer"
            />
            <span className="h-3.5 w-3.5 rounded-full bg-[#28C840]" />
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-white/85">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: flavor.hex }}
            />
            <span>{course.code}.app</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-white/65 hover:text-white cursor-pointer"
          >
            Esc
          </button>
        </div>

        {/* Inner Tinted Content Container (Contrast Safe) */}
        <div
          className={`p-5 sm:p-7 space-y-6 ${
            isNight ? "bg-[#0B0C1F]/70 text-white" : "bg-white/88 text-[#0B0C1F]"
          }`}
        >
          {/* App Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <CourseAppIcon
              slug={course.slug}
              flavor={course.flavor}
              size="lg"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-3 py-0.5 text-xs font-bold text-[#0B0C1F]"
                  style={{ backgroundColor: flavor.hex }}
                >
                  {course.code}
                </span>
                <span className="rounded-full border border-current/15 bg-current/5 px-3 py-0.5 text-xs font-semibold opacity-85">
                  {course.category}
                </span>
              </div>
              <h2 className="font-bricolage text-xl sm:text-2xl font-bold tracking-tight">
                <ScrambleText text={course.title} />
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed opacity-85">
            {course.description}
          </p>

          {/* Meta Pill Row: Duration & Eligibility */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[20px] p-4 ${
              isNight
                ? "bg-white/7 border border-white/12"
                : "bg-slate-900/5 border border-slate-900/10"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs">
              <Clock
                className="h-4 w-4 shrink-0"
                style={{ color: flavor.hex }}
              />
              <div>
                <p className="opacity-65">Duration</p>
                <p className="font-bold text-sm">{course.duration}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs">
              <GraduationCap
                className="h-4 w-4 shrink-0"
                style={{ color: flavor.hex }}
              />
              <div>
                <p className="opacity-65">Who it is for</p>
                <p className="font-bold text-sm">{course.eligibility}</p>
              </div>
            </div>
          </div>

          {/* Tools & Technologies Covered */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold opacity-75">
              Tools & software practiced in lab
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {course.tools.map((tool) => (
                <span
                  key={tool}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isNight
                      ? "bg-white/10 text-white border border-white/15"
                      : "bg-slate-900/6 text-slate-900 border border-slate-900/10"
                  }`}
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {/* Syllabus Accordion */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold opacity-75">
              Curriculum & lab modules
            </h3>
            <div className="space-y-2">
              {course.syllabusModules.map((mod, idx) => {
                const isOpen = openModuleIdx === idx;
                return (
                  <div
                    key={mod.title}
                    className={`rounded-[20px] border transition-colors ${
                      isNight
                        ? "border-white/14 bg-white/6"
                        : "border-slate-900/10 bg-white/90"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenModuleIdx(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-bold cursor-pointer"
                    >
                      <span>{mod.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <ul className="space-y-2 border-t border-current/10 px-4 py-3.5 text-xs">
                        {mod.topics.map((topic) => (
                          <li key={topic} className="flex items-start gap-2">
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 mt-0.5"
                              style={{ color: flavor.hex }}
                            />
                            <span className="opacity-90 leading-relaxed">
                              {topic}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-current/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookDemo(course.code);
                }}
                className="pressable inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-extrabold text-[#0B0C1F] shadow-lg cursor-pointer"
                style={{ backgroundColor: flavor.hex }}
              >
                <Sparkles className="h-4 w-4" />
                <span>Book a free demo class</span>
              </button>

              <Link
                href={`/admissions?course=${encodeURIComponent(course.code)}`}
                onClick={onClose}
                className={`pressable inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs sm:text-sm font-bold ${
                  isNight
                    ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                    : "border-slate-900/15 bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                <FileCheck2 className="h-4 w-4" />
                <span>Online Admission Form</span>
              </Link>
            </div>

            <a
              href={SITE_CONTENT.affiliation.coursesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold opacity-75 hover:opacity-100 underline underline-offset-4"
            >
              <span>Official RGYCSM syllabus</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
