"use client";

import Link from "next/link";
import {
  Search,
  Sun,
  Moon,
  ShieldCheck,
  GraduationCap,
  MapPin,
  LayoutDashboard,
} from "lucide-react";
import { SITE_CONTENT } from "@/content/site";
import { useAuth } from "@/providers/auth-provider";

/**
 * Slim macOS glass menu bar (`frontend-revamp.md` Section 9.1).
 * Preserves all existing routes (`/courses`, `/admissions`, `/about`, `/contact`, `/login`)
 * plus Spotlight trigger (`⌘K`) and Day/Night wallpaper toggle.
 */
export function MenuBar({
  isNight,
  onToggleTheme,
  onOpenSpotlight,
  onScrollToEnroll,
}: {
  isNight: boolean;
  onToggleTheme: () => void;
  onOpenSpotlight: () => void;
  onScrollToEnroll: () => void;
}) {
  const { isAuthenticated, role } = useAuth();
  const isAdmin = role === "SUPER_ADMIN" || role === "ADMIN";
  const dashboardHref =
    role === "SUPER_ADMIN"
      ? "/admin"
      : role === "ADMIN"
      ? "/fee-admin"
      : "/student";

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-7xl px-3 sm:px-6">
      <div
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } flex h-14 items-center justify-between px-3.5 sm:px-5 rounded-full`}
      >
        {/* Left: Official Brightway & RGYCSM Logos + Academy Name */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 pressable focus-visible:outline-[#6D4AFF]"
          >
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-9 w-auto rounded-lg bg-white p-0.5 object-contain shadow-xs"
            />
            <img
              src="/rgycsm-logo.png"
              alt="RGYCSM Official Seal"
              className="h-8 w-auto rounded-lg bg-white p-0.5 object-contain shadow-xs hidden xs:block"
            />
            <div className="flex flex-col">
              <span className="font-bricolage text-sm sm:text-base font-bold tracking-tight leading-none">
                {SITE_CONTENT.shortName}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  isNight ? "text-white/65" : "text-slate-600"
                }`}
              >
                RGYCSM · {SITE_CONTENT.affiliation.ascCode}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 pl-3"
          >
            <a
              href="#launchpad"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Courses
            </a>
            <a
              href="#ninety-days"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              First 90 days
            </a>
            <a
              href="#batches"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Batches
            </a>
            <Link
              href="/admissions"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Admission Form
            </Link>
            <Link
              href="/about"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                isNight
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950"
              }`}
            >
              Campus
            </Link>
          </nav>
        </div>

        {/* Right: Spotlight Search (⌘K), Theme Toggle, Portal Logins & Book a Demo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="Open Spotlight search"
            className={`pressable inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              isNight
                ? "border-white/15 bg-white/10 text-white/85 hover:bg-white/15"
                : "border-slate-900/10 bg-white/75 text-slate-800 hover:bg-white"
            }`}
          >
            <Search className="h-3.5 w-3.5 text-[#14B8E6]" />
            <span className="hidden sm:inline">Search</span>
            <kbd
              className={`hidden md:inline-block rounded px-1.5 py-0.5 font-mono text-[10px] ${
                isNight
                  ? "bg-white/10 text-white/70"
                  : "bg-slate-900/10 text-slate-700"
              }`}
            >
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isNight ? "Switch to day wallpaper" : "Switch to night wallpaper"}
            className={`pressable inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer ${
              isNight
                ? "border-white/15 bg-white/10 text-[#FF9A3D] hover:bg-white/15"
                : "border-slate-900/10 bg-white/75 text-[#6D4AFF] hover:bg-white"
            }`}
          >
            {isNight ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <a
            href={SITE_CONTENT.contact.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Campus on Google Maps"
            className={`pressable hidden xl:inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold ${
              isNight
                ? "border-white/15 bg-white/10 text-white/85 hover:bg-white/15"
                : "border-slate-900/10 bg-white/75 text-slate-800 hover:bg-white"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-[#FF4F7B]" />
            <span>Map</span>
          </a>

          {isAuthenticated ? (
            <Link
              href={dashboardHref}
              className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#14B8E6] px-3.5 py-1.5 text-xs font-bold text-[#0B0C1F] shadow-sm"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{isAdmin ? "Admin Desk" : "Student Portal"}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login?mode=fee_admin"
                className={`pressable hidden md:inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                  isNight
                    ? "text-white/75 hover:bg-white/10 hover:text-white"
                    : "text-slate-700 hover:bg-slate-900/5"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF9A3D]" />
                <span>Admin</span>
              </Link>

              <Link
                href="/login"
                className={`pressable inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${
                  isNight
                    ? "border-white/20 bg-white/12 text-white hover:bg-white/20"
                    : "border-slate-900/15 bg-white text-[#0B0C1F] hover:bg-slate-50"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5 text-[#14B8E6]" />
                <span>Student login</span>
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={onScrollToEnroll}
            className="pressable hidden sm:inline-flex items-center rounded-full bg-[#14B8E6] hover:bg-[#38BDF8] px-3.5 py-1.5 text-xs font-bold text-[#0B0C1F] shadow-sm cursor-pointer"
          >
            Book a demo
          </button>
        </div>
      </div>
    </header>
  );
}
