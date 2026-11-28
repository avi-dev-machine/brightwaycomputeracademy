"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, GraduationCap, Sparkles, FileCheck2 } from "lucide-react";
import {
  ACADEMY_COURSES,
  FLAVOR_META,
  type AcademyCourse,
  type CourseTrack,
} from "@/content/site";
import { CourseAppIcon } from "@/components/desktop/CourseAppIcon";
import { usePointerGlow } from "@/hooks/usePointerGlow";

const TRACKS: CourseTrack[] = [
  "All",
  "Diploma",
  "Certificate",
  "School & Coding",
];

function CourseGlassCard({
  course,
  isNight,
  onSelect,
  onBookDemo,
}: {
  course: AcademyCourse;
  isNight: boolean;
  onSelect: (c: AcademyCourse) => void;
  onBookDemo: (code: string) => void;
}) {
  const glowRef = usePointerGlow<HTMLDivElement>();
  const flavor = FLAVOR_META[course.flavor] || FLAVOR_META.bondi;

  return (
    <div
      ref={glowRef}
      className={`glass ${
        isNight ? "text-white" : "glass-day text-[#0B0C1F]"
      } rounded-[28px] overflow-hidden border border-white/25 flex flex-col justify-between`}
    >
      <div
        className={`p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5 ${
          isNight
            ? "bg-[#0B0C1F]/68 text-white"
            : "bg-white/85 text-[#0B0C1F]"
        }`}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelect(course)}
              className="pressable flex items-center gap-3.5 text-left cursor-pointer"
            >
              <CourseAppIcon
                slug={course.slug}
                flavor={course.flavor}
                size="md"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-[#0B0C1F]"
                    style={{ backgroundColor: flavor.hex }}
                  >
                    {course.code}
                  </span>
                  <span className="text-xs font-semibold opacity-70">
                    {course.category}
                  </span>
                </div>
                <h3 className="font-bricolage text-lg sm:text-xl font-bold mt-1 leading-snug">
                  {course.title}
                </h3>
              </div>
            </button>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed opacity-80">
            {course.description}
          </p>

          {/* Concentric inner card (radius 20px inside 28px window) */}
          <div
            className={`rounded-[20px] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs ${
              isNight
                ? "bg-white/7 border border-white/12"
                : "bg-slate-900/5 border border-slate-900/10"
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: flavor.hex }}
              />
              <span>
                Duration: <strong>{course.duration}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <GraduationCap
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: flavor.hex }}
              />
              <span>
                Eligibility: <strong>{course.eligibility}</strong>
              </span>
            </div>
          </div>

          {/* Tool Chips */}
          <div className="flex flex-wrap gap-1.5">
            {course.tools.slice(0, 6).map((tool) => (
              <span
                key={tool}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  isNight
                    ? "bg-white/10 text-white/90"
                    : "bg-slate-900/6 text-slate-800"
                }`}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Actions (No monthly fee badges, preserving previous request) */}
        <div className="pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(course)}
              className="pressable rounded-full px-4 py-2 text-xs font-extrabold text-[#0B0C1F] shadow-sm cursor-pointer"
              style={{ backgroundColor: flavor.hex }}
            >
              Open course window
            </button>
            <button
              type="button"
              onClick={() => onBookDemo(course.code)}
              className={`pressable inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                isNight
                  ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
                  : "border-slate-900/15 bg-white text-[#0B0C1F] hover:bg-slate-50"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: flavor.hex }} />
              <span>Book demo</span>
            </button>
          </div>

          <Link
            href={`/admissions?course=${encodeURIComponent(course.code)}`}
            className="inline-flex items-center gap-1 text-xs font-bold opacity-80 hover:opacity-100 underline underline-offset-4"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Admission form</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Section 9.3: Courses "Launchpad" (Signature Interaction #2).
 * - iOS segmented control filter (`All | Diploma | Certificate | School & Coding`)
 * - Squircle app icons floating over the wallpaper with name labels beneath
 * - Tapping any icon opens the full liquid-glass CourseWindow
 * - Complete course cards below with tools, duration, eligibility, and admission links
 */
export function LaunchpadSection({
  isNight,
  onSelectCourse,
  onBookDemo,
}: {
  isNight: boolean;
  onSelectCourse: (course: AcademyCourse) => void;
  onBookDemo: (courseCode: string) => void;
}) {
  const [activeTrack, setActiveTrack] = useState<CourseTrack>("All");

  const filtered =
    activeTrack === "All"
      ? ACADEMY_COURSES
      : ACADEMY_COURSES.filter((c) => c.track === activeTrack);

  return (
    <section
      id="launchpad"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 space-y-10"
    >
      {/* Heading + iOS Segmented Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2
            className={`font-bricolage text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${
              isNight ? "text-white" : "text-[#0B0C1F]"
            }`}
          >
            Course Launchpad
          </h2>
          <p
            className={`text-sm sm:text-base max-w-xl ${
              isNight ? "text-white/75" : "text-slate-700"
            }`}
          >
            Tap any app icon to open its syllabus window, tools practiced in
            the lab, and admission form.
          </p>
        </div>

        {/* iOS Segmented Control */}
        <div
          role="tablist"
          aria-label="Filter courses by track"
          className={`inline-flex flex-wrap rounded-full p-1 border self-start ${
            isNight
              ? "bg-white/10 border-white/15"
              : "bg-slate-900/8 border-slate-900/10"
          }`}
        >
          {TRACKS.map((track) => {
            const active = activeTrack === track;
            return (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTrack(track)}
                className={`pressable rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#14B8E6] text-[#0B0C1F] shadow-sm"
                    : isNight
                    ? "text-white/75 hover:text-white"
                    : "text-slate-700 hover:text-slate-950"
                }`}
              >
                {track}
              </button>
            );
          })}
        </div>
      </div>

      {/* macOS Launchpad App Icon Grid */}
      <div
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } rounded-[28px] p-6 sm:p-8`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 justify-items-center">
          {filtered.map((course) => (
            <button
              key={course.slug}
              type="button"
              onClick={() => onSelectCourse(course)}
              className="pressable group flex flex-col items-center text-center gap-2.5 cursor-pointer focus-visible:outline-[#6D4AFF]"
            >
              <div className="transition-transform duration-200 group-hover:scale-105">
                <CourseAppIcon
                  slug={course.slug}
                  flavor={course.flavor}
                  size="lg"
                />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-extrabold tracking-tight">
                  {course.code}
                </p>
                <p
                  className={`text-[11px] font-medium ${
                    isNight ? "text-white/70" : "text-slate-600"
                  }`}
                >
                  {course.shortName}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Course Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((course) => (
          <CourseGlassCard
            key={course.slug}
            course={course}
            isNight={isNight}
            onSelect={onSelectCourse}
            onBookDemo={onBookDemo}
          />
        ))}
      </div>
    </section>
  );
}
