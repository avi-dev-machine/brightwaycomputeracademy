"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  ShieldCheck,
  MapPin,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useThemeMode } from "@/hooks/useThemeMode";

export const GOOGLE_MAPS_URL = "https://share.google/ckM9UxaHIv8pXOjjd";
export const RGYCSM_COURSES_URL = "https://www.rgycsm.org/courses";

const navItems = [
  { href: "/", label: "Institution" },
  { href: "/about", label: "About & Affiliation" },
  { href: "/courses", label: "Academic Programs" },
  { href: "/admissions", label: "Online Admission" },
  { href: "/contact", label: "Campus" },
];

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalsDropdownOpen, setPortalsDropdownOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, role } = useAuth();
  const { isDark, toggleTheme } = useThemeMode();

  const isAdmin = role === "SUPER_ADMIN" || role === "ADMIN";
  const dashboardHref =
    role === "SUPER_ADMIN"
      ? "/admin"
      : role === "ADMIN"
      ? "/fee-admin"
      : "/student";

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: "var(--bw-nav-bg, rgba(8, 9, 11, 0.86))",
        borderBottom: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
      }}
    >
      {/* Subtle Top Institutional Bar */}
      <div
        className="text-[11px] py-1.5 px-4"
        style={{
          borderBottom: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
          color: "var(--bw-text-secondary, #9A9DA5)",
        }}
      >
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] tracking-wider uppercase px-2 py-0.5 rounded border border-current/15">
              ASC Centre WB-631
            </span>
            <span className="hidden sm:inline">
              Affiliated to Rajiv Gandhi Youth Computer Saksharta Mission
              (RGYCSM) · ISO 9001:2015 Certified
            </span>
            <span className="sm:hidden">RGYCSM Affiliated · ISO 9001:2015</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={RGYCSM_COURSES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 hover:opacity-100 opacity-80 transition-opacity"
            >
              <span>RGYCSM Registry</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:opacity-100 opacity-85 transition-opacity"
            >
              <MapPin className="h-3 w-3" />
              <span>18, Rajdanga Gold Park, Kolkata 700107</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex items-center gap-2">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-9 w-auto object-contain rounded bg-white p-0.5"
            />
            <img
              src="/rgycsm-logo.png"
              alt="RGYCSM Official Seal"
              className="h-9 w-auto object-contain rounded bg-white p-0.5"
            />
          </div>
          <div className="flex flex-col">
            <span
              className="text-sm sm:text-base font-semibold tracking-tight leading-none"
              style={{ color: "var(--bw-text, #F5F5F5)" }}
            >
              Brightway Computer Education
            </span>
            <span
              className="text-[11px] font-normal mt-1"
              style={{ color: "var(--bw-text-secondary, #9A9DA5)" }}
            >
              Department of Applied Computing &amp; Technical Studies
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-md text-[13px] font-medium transition-colors"
                style={{
                  color: isActive
                    ? "var(--bw-text, #F5F5F5)"
                    : "var(--bw-text-secondary, #9A9DA5)",
                  backgroundColor: isActive
                    ? "var(--bw-accent-subtle, rgba(79, 110, 247, 0.12))"
                    : "transparent",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle, Portals Dropdown & Primary CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Functional Dark/Light Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer"
            style={{
              border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
              backgroundColor: "var(--bw-surface, #0F1115)",
              color: "var(--bw-text-secondary, #9A9DA5)",
            }}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated ? (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--bw-accent, #4F6EF7)" }}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{isAdmin ? "Admin Workspace" : "Student Portal"}</span>
            </Link>
          ) : (
            <>
              {/* Portals Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setPortalsDropdownOpen(true)}
                onMouseLeave={() => setPortalsDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setPortalsDropdownOpen((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
                    backgroundColor: "var(--bw-surface, #0F1115)",
                    color: "var(--bw-text, #F5F5F5)",
                  }}
                >
                  <span>Portals</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>

                {portalsDropdownOpen && (
                  <div
                    className="absolute right-0 mt-1.5 w-56 rounded-lg p-1.5 shadow-xl z-50"
                    style={{
                      backgroundColor: "var(--bw-elevated, #151820)",
                      border:
                        "1px solid var(--bw-border-strong, rgba(255,255,255,0.14))",
                    }}
                  >
                    <Link
                      href="/login"
                      onClick={() => setPortalsDropdownOpen(false)}
                      className="block rounded-md px-3 py-2 text-xs transition-colors hover:bg-current/5"
                    >
                      <p
                        className="font-semibold"
                        style={{ color: "var(--bw-text, #F5F5F5)" }}
                      >
                        Student Portal
                      </p>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{ color: "var(--bw-text-secondary, #9A9DA5)" }}
                      >
                        Online Razorpay fee desk &amp; ID card
                      </p>
                    </Link>
                    <Link
                      href="/login?mode=fee_admin"
                      onClick={() => setPortalsDropdownOpen(false)}
                      className="block rounded-md px-3 py-2 text-xs transition-colors hover:bg-current/5"
                    >
                      <p
                        className="font-semibold"
                        style={{ color: "var(--bw-text, #F5F5F5)" }}
                      >
                        Fee Admin Workspace
                      </p>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{ color: "var(--bw-text-secondary, #9A9DA5)" }}
                      >
                        Restricted billing &amp; invoice desk
                      </p>
                    </Link>
                    <Link
                      href="/login?mode=super_admin"
                      onClick={() => setPortalsDropdownOpen(false)}
                      className="block rounded-md px-3 py-2 text-xs transition-colors hover:bg-current/5"
                    >
                      <p
                        className="font-semibold"
                        style={{ color: "var(--bw-text, #F5F5F5)" }}
                      >
                        Super Admin Portal
                      </p>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{ color: "var(--bw-text-secondary, #9A9DA5)" }}
                      >
                        Institutional administration
                      </p>
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/admissions"
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors"
                style={{
                  border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
                  backgroundColor: "var(--bw-surface, #0F1115)",
                  color: "var(--bw-text, #F5F5F5)",
                }}
              >
                <span>Admission Form</span>
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--bw-accent, #4F6EF7)" }}
              >
                <span>Student Sign In</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md"
            style={{
              border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
              backgroundColor: "var(--bw-surface, #0F1115)",
              color: "var(--bw-text, #F5F5F5)",
            }}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md"
            style={{
              border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
              backgroundColor: "var(--bw-surface, #0F1115)",
              color: "var(--bw-text, #F5F5F5)",
            }}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden px-4 pt-3 pb-6 space-y-2"
          style={{
            backgroundColor: "var(--bw-surface, #0F1115)",
            borderTop: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
          }}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium"
              style={{ color: "var(--bw-text, #F5F5F5)" }}
            >
              {item.label}
            </Link>
          ))}

          <div
            className="pt-3 mt-3 space-y-2"
            style={{
              borderTop: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
            }}
          >
            <Link
              href={isAuthenticated ? dashboardHref : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full rounded-md px-4 py-2.5 text-xs font-medium text-white"
              style={{ backgroundColor: "var(--bw-accent, #4F6EF7)" }}
            >
              {isAuthenticated ? "Open Workspace" : "Student Portal Sign In"}
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login?mode=fee_admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 w-full rounded-md px-4 py-2 text-xs font-medium"
                style={{
                  border: "1px solid var(--bw-border, rgba(255,255,255,0.08))",
                  color: "var(--bw-text-secondary, #9A9DA5)",
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin &amp; Fee Admin Access</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
