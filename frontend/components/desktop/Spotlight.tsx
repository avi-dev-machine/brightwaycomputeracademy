"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  GraduationCap,
  FileCheck2,
  MapPin,
  Sun,
  Moon,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import {
  ACADEMY_COURSES,
  SITE_CONTENT,
  type AcademyCourse,
} from "@/content/site";
import { CourseAppIcon } from "./CourseAppIcon";
import { ScrambleText } from "@/components/fx/ScrambleText";

/**
 * Spotlight Command Palette (`⌘K` / `Ctrl K`) (`frontend-revamp.md` Section 9.11).
 * Searches courses, admissions, student/admin login, campus map, and theme toggle.
 */
export function Spotlight({
  open,
  onClose,
  isNight,
  onToggleTheme,
  onSelectCourse,
  onScrollToEnroll,
}: {
  open: boolean;
  onClose: () => void;
  isNight: boolean;
  onToggleTheme: () => void;
  onSelectCourse: (course: AcademyCourse) => void;
  onScrollToEnroll: () => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedCourses = ACADEMY_COURSES.filter(
    (c) =>
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.tools.some((t) => t.toLowerCase().includes(q)) ||
      c.category.toLowerCase().includes(q)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight command search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0B0C1F]/65 backdrop-blur-sm p-4 pt-20"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } w-full max-w-xl overflow-hidden rounded-[28px] border border-white/25 shadow-2xl`}
      >
        {/* Spotlight Input Row */}
        <div className="flex items-center gap-3 border-b border-white/15 px-5 py-4">
          <Search className="h-5 w-5 text-[#14B8E6] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses (ADOAP, Tally, Python, DTP), student login, demo class..."
            className="w-full bg-transparent text-sm font-medium focus:outline-none placeholder:text-current/50"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Spotlight"
            className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          <div>
            <p className="px-3 pb-1.5 text-[11px] font-semibold opacity-60">
              Courses & Launchpad apps ({matchedCourses.length})
            </p>
            <div className="space-y-1">
              {matchedCourses.map((course) => (
                <button
                  key={course.slug}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectCourse(course);
                  }}
                  className="pressable flex w-full items-center justify-between gap-3 rounded-[18px] px-3 py-2.5 text-left hover:bg-white/12 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <CourseAppIcon
                      slug={course.slug}
                      flavor={course.flavor}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-bold">
                        <ScrambleText text={`${course.code} — ${course.title}`} />
                      </p>
                      <p className="text-xs opacity-70">
                        {course.duration} · {course.eligibility}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
                    Open window
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <p className="px-3 pb-1.5 text-[11px] font-semibold opacity-60">
              Quick actions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScrollToEnroll();
                }}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#14B8E6]" />
                <span>Book a free demo class</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/login");
                }}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left cursor-pointer"
              >
                <GraduationCap className="h-4 w-4 text-[#7BE05A]" />
                <span>Student Portal & Online Fee Desk</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/admissions");
                }}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left cursor-pointer"
              >
                <FileCheck2 className="h-4 w-4 text-[#FF9A3D]" />
                <span>Printable CERT & NON-CERT Admission Form</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  onClose();
                }}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left cursor-pointer"
              >
                {isNight ? (
                  <Sun className="h-4 w-4 text-[#FF9A3D]" />
                ) : (
                  <Moon className="h-4 w-4 text-[#6D4AFF]" />
                )}
                <span>
                  Switch to {isNight ? "Day" : "Night"} dynamic wallpaper
                </span>
              </button>

              <a
                href={SITE_CONTENT.contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left"
              >
                <MapPin className="h-4 w-4 text-[#FF4F7B]" />
                <span>Open Rajdanga Gold Park Campus on Maps</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/login?mode=fee_admin");
                }}
                className="pressable flex items-center gap-2.5 rounded-[16px] bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-bold text-left cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-[#A78BFA]" />
                <span>Fee Admin & Super Admin Sign In</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
