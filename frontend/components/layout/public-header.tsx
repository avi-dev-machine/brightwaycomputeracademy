"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard, ShieldCheck, GraduationCap } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

export const GOOGLE_MAPS_URL = "https://share.google/ckM9UxaHIv8pXOjjd";
export const RGYCSM_COURSES_URL = "https://www.rgycsm.org/courses";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/admissions", label: "Admission" },
  { href: "/contact", label: "Contact" },
];

/**
 * Floating Glass Pill Navbar with solid high-contrast mobile drawer and backdrop overlay.
 * Prevents any overlap between brand title, Student Login CTA, and underlying page content
 * across 360px–412px mobile screens as well as tablet and desktop viewports.
 */
export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Full-viewport backdrop when mobile menu is open so underlying page content is never visually mixed with menu items */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#04070E]/80 backdrop-blur-sm md:hidden"
        />
      )}

      <header className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] max-w-5xl">
        <div
          className="flex items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-full border border-white/15 shadow-[0_16px_44px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          style={{
            backgroundColor: "rgba(8, 12, 22, 0.94)",
          }}
        >
          {/* Brand Identity — min-w-0 prevents collision with right action buttons on 360px screens */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 md:flex-initial"
          >
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-7 sm:h-8 w-auto shrink-0 object-contain rounded-md bg-white px-1 py-0.5"
            />
            <span className="font-sora text-xs sm:text-base font-semibold tracking-tight text-[#EAF2FA] truncate">
              Brightway Computer Education
            </span>
          </Link>

          {/* Desktop Links: Home, About, Courses, Admission, Contact */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 shrink-0"
          >
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-white/15 text-[#22E5FF]"
                      : "text-[#94A7BC] hover:text-[#EAF2FA]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action: Student Login + Mobile Hamburger Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isAuthenticated ? (
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#22E5FF]/50 bg-[#22E5FF]/15 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-[#EAF2FA] hover:bg-[#22E5FF]/25 transition-colors whitespace-nowrap"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#22E5FF]" />
                <span>{isAdmin ? "Admin Desk" : "Dashboard"}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 rounded-full border border-[#22E5FF]/45 bg-[#22E5FF]/10 hover:bg-[#22E5FF]/20 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-[#EAF2FA] transition-colors whitespace-nowrap"
              >
                <span>Student Login</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#EAF2FA] hover:bg-white/[0.12] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4 text-[#22E5FF]" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer — Opaque dark surface so it never bleeds into underlying page text */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="mt-2.5 rounded-2xl border border-white/15 p-4 md:hidden space-y-1.5 shadow-[0_24px_64px_rgba(0,0,0,0.9)]"
            style={{
              backgroundColor: "#0A101D",
            }}
          >
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#22E5FF]/15 text-[#22E5FF] border border-[#22E5FF]/30"
                      : "text-[#EAF2FA] hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22E5FF]" />
                  )}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-white/10 space-y-2">
              <Link
                href={isAuthenticated ? dashboardHref : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-[#22E5FF] py-3 px-4 text-xs font-bold text-[#06080C] shadow-md"
              >
                <GraduationCap className="h-4 w-4" />
                <span>
                  {isAuthenticated ? "Open Student / Admin Dashboard" : "Student Portal Login"}
                </span>
              </Link>

              {!isAuthenticated && (
                <Link
                  href="/login?mode=fee_admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full rounded-xl border border-white/15 bg-white/[0.04] py-2.5 px-4 text-xs font-medium text-[#94A7BC] hover:text-[#EAF2FA]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#22E5FF]" />
                  <span>Fee Admin &amp; Super Admin Login</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
