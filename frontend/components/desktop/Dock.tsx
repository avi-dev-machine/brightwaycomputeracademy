"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Home,
  Search,
  GraduationCap,
  FileCheck2,
  Terminal,
  Sparkles,
} from "lucide-react";
import { ACADEMY_COURSES, type AcademyCourse } from "@/content/site";
import { CourseAppIcon } from "./CourseAppIcon";

/**
 * macOS magnifying Dock on desktop (`>= 1024px`) and iOS floating tab bar on
 * phones/tablets (`frontend-revamp.md` Section 9.1).
 * Uses distance-based spring magnification (52px -> 82px) on pointer move.
 */
export function Dock({
  isNight,
  onSelectCourse,
  onOpenSpotlight,
  onReopenCodeWindow,
  isCodeWindowClosed,
  onScrollToEnroll,
}: {
  isNight: boolean;
  onSelectCourse: (course: AcademyCourse) => void;
  onOpenSpotlight: () => void;
  onReopenCodeWindow: () => void;
  isCodeWindowClosed: boolean;
  onScrollToEnroll: () => void;
}) {
  const dockRef = useRef<HTMLElement>(null);
  const [pointerRatio, setPointerRatio] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const getScale = (index: number, total: number) => {
    if (pointerRatio === null) return 1;
    const itemRatio = (index + 0.5) / total;
    const dist = Math.abs(pointerRatio - itemRatio);
    if (dist > 0.22) return 1;
    const factor = 1 - dist / 0.22;
    return 1 + factor * 0.42;
  };

  return (
    <>
      {/* Desktop Magnifying macOS Dock */}
      <nav
        ref={dockRef}
        aria-label="Desktop Dock"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width > 0) {
            setPointerRatio((e.clientX - rect.left) / rect.width);
          }
        }}
        onPointerLeave={() => {
          setPointerRatio(null);
          setHoveredId(null);
        }}
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } fixed inset-x-0 bottom-4 z-40 mx-auto hidden lg:flex w-fit items-end gap-2.5 px-3.5 pb-2.5 pt-2 rounded-[26px]`}
      >
        {/* Home */}
        <a
          href="#desktop-hero"
          onPointerEnter={() => setHoveredId("home")}
          className="relative flex flex-col items-center group"
          aria-label="Desktop Home"
        >
          {hoveredId === "home" && (
            <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              Desktop
            </span>
          )}
          <div
            style={{
              transform: `scale(${getScale(0, ACADEMY_COURSES.length + 5)})`,
              transformOrigin: "bottom center",
            }}
            className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white/15 border border-white/25 transition-transform duration-150 ease-out"
          >
            <Home className="h-5 w-5 text-[#14B8E6]" />
          </div>
          <span className="mt-1 h-1 w-1 rounded-full bg-[#14B8E6]" />
        </a>

        {/* Reopen / Focus Code Editor Window */}
        <button
          type="button"
          onClick={onReopenCodeWindow}
          onPointerEnter={() => setHoveredId("terminal")}
          className="relative flex flex-col items-center cursor-pointer"
          aria-label="first-app.py Lab Terminal"
        >
          {hoveredId === "terminal" && (
            <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              {isCodeWindowClosed ? "Reopen first-app.py" : "first-app.py"}
            </span>
          )}
          <div
            style={{
              transform: `scale(${getScale(1, ACADEMY_COURSES.length + 5)})`,
              transformOrigin: "bottom center",
            }}
            className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#0B0C1F] border border-white/25 transition-transform duration-150 ease-out"
          >
            <Terminal className="h-5 w-5 text-[#7BE05A]" />
          </div>
          <span
            className={`mt-1 h-1 w-1 rounded-full ${
              isCodeWindowClosed ? "bg-amber-400" : "bg-[#7BE05A]"
            }`}
          />
        </button>

        <div className="mx-0.5 h-9 w-px bg-white/15 self-center" />

        {/* 5 Flavored Course App Icons */}
        {ACADEMY_COURSES.map((course, idx) => (
          <button
            key={course.slug}
            type="button"
            onClick={() => onSelectCourse(course)}
            onPointerEnter={() => setHoveredId(course.slug)}
            className="relative flex flex-col items-center cursor-pointer"
            aria-label={`Open ${course.code} window`}
          >
            {hoveredId === course.slug && (
              <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
                {course.code} · {course.shortName}
              </span>
            )}
            <div
              style={{
                transform: `scale(${getScale(
                  idx + 2,
                  ACADEMY_COURSES.length + 5
                )})`,
                transformOrigin: "bottom center",
              }}
              className="transition-transform duration-150 ease-out"
            >
              <CourseAppIcon
                slug={course.slug}
                flavor={course.flavor}
                size="sm"
              />
            </div>
            <span
              className="mt-1 h-1 w-1 rounded-full"
              style={{ backgroundColor: course.flavorHex }}
            />
          </button>
        ))}

        <div className="mx-0.5 h-9 w-px bg-white/15 self-center" />

        {/* Spotlight Search */}
        <button
          type="button"
          onClick={onOpenSpotlight}
          onPointerEnter={() => setHoveredId("spotlight")}
          className="relative flex flex-col items-center cursor-pointer"
          aria-label="Open Spotlight Search"
        >
          {hoveredId === "spotlight" && (
            <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              Spotlight (⌘K)
            </span>
          )}
          <div
            style={{
              transform: `scale(${getScale(
                ACADEMY_COURSES.length + 2,
                ACADEMY_COURSES.length + 5
              )})`,
              transformOrigin: "bottom center",
            }}
            className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#6D4AFF] to-[#14B8E6] text-white transition-transform duration-150 ease-out"
          >
            <Search className="h-5 w-5" />
          </div>
          <span className="mt-1 h-1 w-1 rounded-full bg-transparent" />
        </button>

        {/* Student Portal */}
        <Link
          href="/login"
          onPointerEnter={() => setHoveredId("portal")}
          className="relative flex flex-col items-center"
          aria-label="Student Portal Login"
        >
          {hoveredId === "portal" && (
            <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              Student Portal & Fee Desk
            </span>
          )}
          <div
            style={{
              transform: `scale(${getScale(
                ACADEMY_COURSES.length + 3,
                ACADEMY_COURSES.length + 5
              )})`,
              transformOrigin: "bottom center",
            }}
            className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-[#FBBF24] transition-transform duration-150 ease-out"
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="mt-1 h-1 w-1 rounded-full bg-transparent" />
        </Link>

        {/* Book a Demo / Online Admission */}
        <button
          type="button"
          onClick={onScrollToEnroll}
          onPointerEnter={() => setHoveredId("demo")}
          className="relative flex flex-col items-center cursor-pointer"
          aria-label="Book a free demo class"
        >
          {hoveredId === "demo" && (
            <span className="absolute -top-9 whitespace-nowrap rounded-lg bg-[#0B0C1F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
              Book a free demo class
            </span>
          )}
          <div
            style={{
              transform: `scale(${getScale(
                ACADEMY_COURSES.length + 4,
                ACADEMY_COURSES.length + 5
              )})`,
              transformOrigin: "bottom center",
            }}
            className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#FF9A3D] to-[#FF4F7B] text-white transition-transform duration-150 ease-out"
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="mt-1 h-1 w-1 rounded-full bg-transparent" />
        </button>
      </nav>

      {/* Mobile iOS-style Floating Tab Bar (4–5 items, 44px+ touch targets) */}
      <nav
        aria-label="Mobile Navigation"
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } fixed inset-x-3 bottom-3 z-40 flex lg:hidden items-center justify-around py-2 px-2 rounded-full`}
      >
        <a
          href="#launchpad"
          className="pressable flex flex-col items-center justify-center min-h-[44px] px-3 text-[11px] font-semibold"
        >
          <Terminal className="h-4 w-4 text-[#14B8E6]" />
          <span>Courses</span>
        </a>
        <button
          type="button"
          onClick={onOpenSpotlight}
          className="pressable flex flex-col items-center justify-center min-h-[44px] px-3 text-[11px] font-semibold cursor-pointer"
        >
          <Search className="h-4 w-4 text-[#6D4AFF]" />
          <span>Search</span>
        </button>
        <button
          type="button"
          onClick={onScrollToEnroll}
          className="pressable flex items-center gap-1.5 rounded-full bg-[#14B8E6] text-[#0B0C1F] px-3.5 py-2 text-xs font-extrabold shadow-sm cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Book demo</span>
        </button>
        <Link
          href="/admissions"
          className="pressable flex flex-col items-center justify-center min-h-[44px] px-2.5 text-[11px] font-semibold"
        >
          <FileCheck2 className="h-4 w-4 text-[#FF9A3D]" />
          <span>Form</span>
        </Link>
        <Link
          href="/login"
          className="pressable flex flex-col items-center justify-center min-h-[44px] px-2.5 text-[11px] font-semibold"
        >
          <GraduationCap className="h-4 w-4 text-[#7BE05A]" />
          <span>Portal</span>
        </Link>
      </nav>
    </>
  );
}
