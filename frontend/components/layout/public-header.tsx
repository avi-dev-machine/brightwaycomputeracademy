"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShieldCheck,
  KeyRound,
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
  { href: "/#philosophy", pageHref: "/about", label: "Philosophy" },
  { href: "/#gallery", pageHref: "/#gallery", label: "Gallery" },
  { href: "/#admissions-process", pageHref: "/admissions", label: "Admissions" },
  { href: "/#contact-cta", pageHref: "/contact", label: "Contact" },
];

/**
 * Quiet-Luxury Glass & Soft-UI Navbar (`components/layout/public-header.tsx`):
 * - Separate "Student Login" button (/login) and separate "Admin Portal" button (/admin-login)
 *   containing distinct buttons for Fee Admin Login (/admin-login?mode=fee_admin) and
 *   Super Admin Login (/admin-login?mode=super_admin), mandatorily requiring password verification.
 */
export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const lastScrollY = useRef(0);
  const adminMenuRef = useRef<HTMLDivElement | null>(null);

  const pathname = usePathname();
  const { isAuthenticated, role } = useAuth();
  const isStudentLoggedIn = isAuthenticated && role === "STUDENT";

  useEffect(() => {
    setMobileMenuOpen(false);
    setAdminMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!adminMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (
        adminMenuRef.current &&
        !adminMenuRef.current.contains(e.target as Node)
      ) {
        setAdminMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAdminMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [adminMenuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);
      if (
        currentY > 180 &&
        currentY > lastScrollY.current + 8 &&
        !mobileMenuOpen
      ) {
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
        <div className="h-[1.5px] w-full gold-light-path opacity-90" />

        <div
          className={`mx-auto transition-all duration-500 ${
            scrolled || mobileMenuOpen
              ? "bg-gradient-to-r from-[#0A1F44]/95 via-[#133883]/92 to-[#1D4ED8]/88 backdrop-blur-2xl border-b border-white/15 shadow-[0_14px_40px_rgba(10,31,68,0.24)]"
              : "bg-gradient-to-r from-[#0A1F44]/88 via-[#153C8C]/84 to-[#1D4ED8]/80 backdrop-blur-xl border-b border-white/15 shadow-[0_8px_28px_rgba(10,31,68,0.14)]"
          }`}
        >
          <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: Monogram "B" + Serif Wordmark */}
            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:rounded-xl"
            >
              <BrightwayCrestWordmark compact dark />
            </Link>

            {/* Center: Primary Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5 bg-white/10 border border-white/15 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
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
                        ? "bg-white text-[#0A1F44] shadow-xs"
                        : "text-white/85 hover:text-white hover:bg-white/15"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Separate Student Login Button + Separate Admin Portal Button + Apply Now */}
            <div className="flex items-center gap-2 shrink-0">
              {/* 1. Dedicated Highlighted Student Login Button */}
              <Link
                href={isStudentLoggedIn ? "/student" : "/login"}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A]/80 bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#FBBF24] px-3.5 sm:px-4 py-2 text-xs font-extrabold text-[#0A1F44] shadow-[0_6px_18px_rgba(245,158,11,0.38)] transition-all whitespace-nowrap"
              >
                <GraduationCap
                  className="h-3.5 w-3.5 text-[#0A1F44]"
                  strokeWidth={2}
                />
                <span>
                  {isStudentLoggedIn ? "Student Dashboard" : "Student Login"}
                </span>
              </Link>

              {/* 2. Separate Admin Portal Button (Click-controlled dropdown — stays open smoothly until clicked outside or a link is chosen) */}
              <div ref={adminMenuRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen((prev) => !prev)}
                  aria-expanded={adminMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8CF7A]/45 bg-[#050F24]/75 hover:bg-[#050F24] backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-all whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#E8CF7A]"
                    strokeWidth={1.5}
                  />
                  <span>Admin Portal</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#E8CF7A] transition-transform duration-200 ${
                      adminMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {adminMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white p-2.5 shadow-[0_20px_50px_rgba(10,31,68,0.22)] border border-[#C9A227]/35 z-50 space-y-1.5"
                  >
                    <p className="px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A227]">
                      SELECT ADMIN PORTAL (PASSWORD REQUIRED)
                    </p>
                    <Link
                      href="/admin-login?mode=fee_admin"
                      onClick={() => setAdminMenuOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl bg-[#F7F9FD] hover:bg-[#E6EEFB]/70 border border-[#0A1F44]/10 px-3 py-2.5 text-xs transition-colors"
                    >
                      <KeyRound className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-[#0A1F44]">
                          Fee Admin Login
                        </p>
                        <p className="text-[11px] text-[#0A1F44]/65 mt-0.5">
                          Fee &amp; Invoice Workspace (/fee-admin)
                        </p>
                      </div>
                    </Link>

                    <Link
                      href="/admin-login?mode=super_admin"
                      onClick={() => setAdminMenuOpen(false)}
                      className="flex items-start gap-2.5 rounded-xl bg-[#0A1F44] hover:bg-[#050F24] px-3 py-2.5 text-xs text-white transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#E8CF7A] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-white">
                          Super Admin Login
                        </p>
                        <p className="text-[11px] text-[#E6EEFB]/75 mt-0.5">
                          Governance &amp; Cash Flow (/admin)
                        </p>
                      </div>
                    </Link>
                  </div>
                )}
              </div>

              {/* 3. Primary Pill CTA: "Apply Now" */}
              <Link
                href="/admissions"
                className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F7F9FD] text-[#0A1F44] border border-white/80 shadow-[0_6px_20px_rgba(5,15,36,0.2)] px-4.5 py-2 text-xs font-bold tracking-wide transition-all whitespace-nowrap"
              >
                <span>Apply Now</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#1D4ED8]" />
              </Link>

              {/* Mobile Sheet Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={
                  mobileMenuOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
                aria-expanded={mobileMenuOpen}
                className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md shadow-2xs cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 text-[#E8CF7A]" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sheet Drawer */}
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
                  className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold text-[#0A1F44] hover:bg-[#F7F9FD] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono-tech text-[10px] text-[#C9A227]">
                    0{idx + 1}
                  </span>
                </Link>
              ))}

              <div className="pt-3 mt-2 border-t border-[#0A1F44]/10 space-y-2.5">
                {/* Separate Student Login Button */}
                <Link
                  href={isStudentLoggedIn ? "/student" : "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full rounded-full border border-[#1D4ED8]/30 bg-[#E6EEFB]/60 py-2.5 px-4 text-xs font-bold text-[#0A1F44]"
                >
                  <GraduationCap className="h-4 w-4 text-[#1D4ED8]" />
                  <span>
                    {isStudentLoggedIn
                      ? "Open Student Dashboard"
                      : "Student Portal Login (/login)"}
                  </span>
                </Link>

                {/* Separate Admin Portal Section with distinct Fee Admin & Super Admin buttons */}
                <div className="rounded-2xl bg-[#F7F9FD] border border-[#C9A227]/30 p-3 space-y-2">
                  <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A227] text-center">
                    ADMIN PORTAL (PASSWORD MANDATORY)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/admin-login?mode=fee_admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-full border border-[#0A1F44]/15 bg-white py-2.5 px-3 text-xs font-semibold text-[#0A1F44]"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      <span>Fee Admin</span>
                    </Link>
                    <Link
                      href="/admin-login?mode=super_admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-full bg-[#0A1F44] py-2.5 px-3 text-xs font-semibold text-white"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#E8CF7A]" />
                      <span>Super Admin</span>
                    </Link>
                  </div>
                </div>

                <Link
                  href="/admissions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full rounded-full btn-primary-gold-shimmer py-3 px-5 text-xs font-semibold"
                >
                  <span>Apply for Admission</span>
                  <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
