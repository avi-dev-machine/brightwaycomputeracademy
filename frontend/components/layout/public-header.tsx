"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard } from "lucide-react";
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
 * Floating Glass Pill Navbar (`fixed top-4 left-1/2 -translate-x-1/2, .glass, px-6 py-3`).
 * Links: Home, About, Courses, Admission, Contact + "Student Login" small outlined pill button.
 * The top RGYCSM Registry / address strip has been moved into the footer per spec.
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

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-5xl">
      <div className="glass flex items-center justify-between gap-4 px-5 sm:px-6 py-3 !rounded-full">
        {/* Brand Identity */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/brightway-logo.png"
            alt="Brightway Computer Education"
            className="h-8 w-auto object-contain rounded-md bg-white px-1 py-0.5"
          />
          <span className="font-sora text-sm sm:text-base font-semibold tracking-tight text-[var(--text)] whitespace-nowrap">
            Brightway
          </span>
        </Link>

        {/* Desktop Links: Home, About, Courses, Admission, Contact */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-white/12 text-[var(--cyan)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action: Student Login small outlined button */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cyan)]/50 bg-[var(--cyan)]/10 px-4 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--cyan)]/20 transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[var(--cyan)]" />
              <span>{isAdmin ? "Admin Desk" : "Dashboard"}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-full border border-[var(--glass-brd)] hover:border-[var(--cyan)]/60 bg-white/[0.03] hover:bg-white/[0.08] px-4 py-1.5 text-xs font-medium text-[var(--text)] transition-colors whitespace-nowrap"
            >
              Student Login
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-brd)] text-[var(--text)]"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Pill Sheet */}
      {mobileMenuOpen && (
        <div className="glass mt-2 p-4 md:hidden space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive
                    ? "bg-white/10 text-[var(--cyan)]"
                    : "text-[var(--text)] hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[var(--glass-brd)]">
            <Link
              href={isAuthenticated ? dashboardHref : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full rounded-full border border-[var(--cyan)]/50 bg-[var(--cyan)]/15 py-2.5 text-xs font-semibold text-[var(--text)]"
            >
              {isAuthenticated ? "Open Dashboard" : "Student Login"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
