"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  GraduationCap,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { BrightwayCrestWordmark } from "@/components/ui/academy-primitives";
import { ACADEMY_CONTACT } from "@/lib/content";

export const GOOGLE_MAPS_URL = ACADEMY_CONTACT.googleMapsUrl;
export const RGYCSM_COURSES_URL = ACADEMY_CONTACT.rgycsmRegistryUrl;

const primaryNavLinks = [
  { href: "/#programs", pageHref: "/courses", label: "Programs" },
  { href: "/#why-us", pageHref: "/about", label: "Why Us" },
  { href: "/#faculty", pageHref: "/about#faculty", label: "Faculty" },
  { href: "/#admissions-process", pageHref: "/admissions", label: "Admissions" },
  { href: "/#contact-cta", pageHref: "/contact", label: "Contact" },
];

/**
 * Quiet-Luxury Glass & Soft-UI Navbar (`components/layout/public-header.tsx`):
 * - Transparent at top, becomes a frosted glass bar with hairline border on scroll.
 * - Hides smoothly on scroll down, returns immediately on scroll up.
 * - Links: Programs, Why Us, Faculty, Admissions, Contact + "Student Login" / "Portals" + "Apply Now" pill.
 * - Mobile: Opaque ivory/white Sheet drawer with backdrop overlay and staggered links (never overlaps page content).
 */
export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const lastScrollY = useRef(0);

  const pathname = usePathname();
  const { isAuthenticated, role } = useAuth();

  const isAdmin = role === "SUPER_ADMIN" || role === "ADMIN";
  const dashboardHref =
    role === "SUPER_ADMIN"
      ? "/admin"
      : role === "ADMIN"
      ? "/fee-admin"
      : "/student";

  useEffect(() => {
    setMobileMenuOpen(false);
    setPortalsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);
      if (currentY > 180 && currentY > lastScrollY.current + 8 && !mobileMenuOpen) {
        setHiddenOnScroll(true);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 120) {
        setHiddenOnScroll(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const resolveHref = (item: (typeof primaryNavLinks)[number]) => {
    return pathname === "/" ? item.href : item.pageHref;
  };

  return (
    <>
      {/* Full-viewport backdrop when mobile sheet is open */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#050F24]/45 backdrop-blur-xs lg:hidden"
        />
      )}

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          hiddenOnScroll ? "-translate-y-full" : "translate-y-0"
        }`}
        style={{
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Top Gold Hairline Light Path */}
        <div className="h-[1.5px] w-full gold-light-path opacity-80" />

        <div
          className={`mx-auto transition-all duration-500 ${
            scrolled || mobileMenuOpen
              ? "bg-white/88 backdrop-blur-xl border-b border-[#0A1F44]/10 shadow-[0_12px_36px_rgba(10,31,68,0.06)]"
              : "bg-[#F7F9FD]/75 backdrop-blur-md border-b border-[#0A1F44]/[0.06]"
          }`}
        >
          <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: Monogram "B" + Serif Wordmark */}
            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:rounded-xl"
            >
              <BrightwayCrestWordmark compact />
            </Link>

            {/* Center: Primary Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5 soft-inset"
            >
              {primaryNavLinks.map((item) => {
                const targetHref = resolveHref(item);
                const isActive =
                  pathname === item.pageHref && pathname !== "/";
                return (
                  <Link
                    key={item.label}
                    href={targetHref}
                    className={`relative rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all duration-300 whitespace-nowrap ${
                      isActive
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-[#0A1F44]/78 hover:text-[#0A1F44] hover:bg-white/70"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Portals / Student Login + "Apply Now" Pill CTA */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0A1F44]/15 bg-white px-3.5 sm:px-4 py-2 text-xs font-semibold text-[#0A1F44] shadow-xs hover:border-[#1D4ED8]/40 transition-all whitespace-nowrap"
                >
                  <LayoutDashboard
                    className="h-3.5 w-3.5 text-[#1D4ED8]"
                    strokeWidth={1.5}
                  />
                  <span>{isAdmin ? "Admin Desk" : "Student Portal"}</span>
                </Link>
              ) : (
                <div
                  className="relative"
                  onMouseEnter={() => setPortalsOpen(true)}
                  onMouseLeave={() => setPortalsOpen(false)}
                >
                  <div className="flex items-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 rounded-l-full border border-[#0A1F44]/12 bg-white/90 hover:bg-white px-3 sm:px-3.5 py-2 text-xs font-semibold text-[#0A1F44] transition-colors whitespace-nowrap"
                    >
                      <GraduationCap
                        className="h-3.5 w-3.5 text-[#C9A227]"
                        strokeWidth={1.5}
                      />
                      <span>Student Login</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPortalsOpen((prev) => !prev)}
                      aria-label="Open portals menu"
                      className="hidden sm:inline-flex items-center justify-center rounded-r-full border border-l-0 border-[#0A1F44]/12 bg-white/90 hover:bg-white px-2 py-2 text-xs text-[#0A1F44]/70 cursor-pointer"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {portalsOpen && (
                    <div className="hidden sm:block absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-[0_20px_50px_rgba(10,31,68,0.14)] border border-[#0A1F44]/10 z-50">
                      <Link
                        href="/login"
                        onClick={() => setPortalsOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 text-xs hover:bg-[#F7F9FD] transition-colors"
                      >
                        <p className="font-bold text-[#0A1F44]">
                          Student Self-Service Portal
                        </p>
                        <p className="text-[11px] text-[#0A1F44]/65 mt-0.5">
                          12-month fee ledger, Razorpay &amp; ID card
                        </p>
                      </Link>
                      <Link
                        href="/login?mode=fee_admin"
                        onClick={() => setPortalsOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 text-xs hover:bg-[#F7F9FD] transition-colors"
                      >
                        <p className="font-bold text-[#0A1F44]">
                          Fee Admin Workspace
                        </p>
                        <p className="text-[11px] text-[#0A1F44]/65 mt-0.5">
                          Restricted billing &amp; invoice desk (/fee-admin)
                        </p>
                      </Link>
                      <Link
                        href="/login?mode=super_admin"
                        onClick={() => setPortalsOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 text-xs hover:bg-[#F7F9FD] transition-colors"
                      >
                        <p className="font-bold text-[#0A1F44]">
                          Super Admin Portal
                        </p>
                        <p className="text-[11px] text-[#0A1F44]/65 mt-0.5">
                          Institutional governance &amp; cash flow (/admin)
                        </p>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Primary Pill CTA: "Apply Now" with Gold Shimmer */}
              <Link
                href="/admissions"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full btn-primary-gold-shimmer px-5 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap"
              >
                <span>Apply Now</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#E8CF7A]" />
              </Link>

              {/* Mobile Sheet Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={
                  mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={mobileMenuOpen}
                className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#0A1F44]/12 bg-white text-[#0A1F44] shadow-2xs cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 text-[#1D4ED8]" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sheet Drawer — Opaque Ivory/White Card Surface (Zero Overlap) */}
        {mobileMenuOpen && (
          <div className="lg:hidden mx-auto max-w-[1240px] px-4 pt-2">
            <nav
              aria-label="Mobile navigation"
              className="rounded-3xl bg-white border border-[#0A1F44]/12 p-5 shadow-[0_24px_60px_rgba(10,31,68,0.18)] space-y-2"
            >
              <div className="pb-2 mb-2 border-b border-[#0A1F44]/10 flex items-center justify-between">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#C9A227]">
                  BRIGHTWAY NAVIGATION
                </span>
                <span className="font-mono-tech text-[10px] text-[#0A1F44]/60">
                  ASC WB-631 · KOLKATA
                </span>
              </div>

              {primaryNavLinks.map((item, idx) => (
                <Link
                  key={item.label}
                  href={resolveHref(item)}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ transitionDelay: `${idx * 40}ms` }}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-[#0A1F44] hover:bg-[#F7F9FD] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono-tech text-[10px] text-[#C9A227]">
                    0{idx + 1}
                  </span>
                </Link>
              ))}

              <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                <Link
                  href="/courses"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#F7F9FD] px-3.5 py-2.5 font-semibold text-[#0A1F44] text-center"
                >
                  All 12 Diplomas
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-[#F7F9FD] px-3.5 py-2.5 font-semibold text-[#0A1F44] text-center"
                >
                  About &amp; Charter
                </Link>
              </div>

              <div className="pt-3 mt-2 border-t border-[#0A1F44]/10 space-y-2.5">
                <Link
                  href="/admissions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full rounded-full btn-primary-gold-shimmer py-3 px-5 text-xs font-semibold"
                >
                  <span>Apply for Admission</span>
                  <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
                </Link>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Link
                    href={isAuthenticated ? dashboardHref : "/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[#0A1F44]/15 bg-[#F7F9FD] py-2.5 px-4 text-xs font-semibold text-[#0A1F44]"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    <span>
                      {isAuthenticated ? "Open Portal" : "Student Portal Login"}
                    </span>
                  </Link>

                  {!isAuthenticated && (
                    <Link
                      href="/login?mode=fee_admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-full border border-[#0A1F44]/12 bg-white py-2.5 px-4 text-xs font-medium text-[#0A1F44]/75"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#C9A227]" />
                      <span>Admin &amp; Fee Desk</span>
                    </Link>
                  )}
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
