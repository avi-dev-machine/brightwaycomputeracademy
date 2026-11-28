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
      className="sticky top-0 z-40 w-full backdrop-blur-xl transition-colors duration-200"
      style={{
        backgroundColor: "var(--bw-nav-bg, rgba(8, 9, 11, 0.88))",
        borderBottom: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
      }}
    >
      {/* Top Institutional Affiliation Bar */}
      <div
        className="text-[11px] py-1.5 px-4"
        style={{
          borderBottom: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
          color: "var(--bw-text-secondary, #9A9DA5)",
        }}
      >
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="font-mono text-[10px] tracking-wider uppercase px-2 py-0.5 rounded whitespace-nowrap"
              style={{
                border: "1px solid rgba(79, 110, 247, 0.35)",
                backgroundColor: "rgba(79, 110, 247, 0.1)",
                color: "var(--bw-text, #F5F5F5)",
              }}
            >
              ASC CENTRE WB-631
            </span>
            <span className="hidden sm:inline truncate">
              Affiliated to Rajiv Gandhi Youth Computer Saksharta Mission
              (RGYCSM) · ISO 9001:2015 Certified
            </span>
            <span className="sm:hidden">RGYCSM Affiliated · ISO 9001:2015</span>
          </div>

          <div className="flex items-center gap-4 whitespace-nowrap">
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
              <MapPin className="h-3 w-3 text-[#4F6EF7]" />
              <span>18, Rajdanga Gold Park, Kolkata 700107</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Row — Single-Line Precision Layout (No Wrapping) */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Identity */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="flex items-center gap-1.5 shrink-0">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-9 w-auto object-contain rounded-md bg-white px-1 py-0.5 shadow-xs"
            />
            <img
              src="/rgycsm-logo.png"
              alt="RGYCSM Official Seal"
              className="h-9 w-9 object-contain rounded-md bg-white p-0.5 shadow-xs"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span
              className="text-[14.5px] font-semibold tracking-tight leading-tight whitespace-nowrap"
              style={{ color: "var(--bw-text, #F5F5F5)" }}
            >
              Brightway Computer Education
            </span>
            <span
              className="text-[10.5px] font-mono tracking-wide whitespace-nowrap mt-0.5"
              style={{ color: "var(--bw-text-secondary, #9A9DA5)" }}
            >
              RGYCSM AUTHORIZED INSTITUTION
            </span>
          </div>
        </Link>

        {/* Center: Glassmorphic Pill Navigation Links (Single Line, whitespace-nowrap) */}
        <nav
          aria-label="Main navigation"
          className="hidden xl:flex items-center gap-1 rounded-full p-1 shrink-0"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            border: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
          }}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200"
                style={{
                  color: isActive
                    ? "#FFFFFF"
                    : "var(--bw-text-secondary, #9A9DA5)",
                  backgroundColor: isActive
                    ? "rgba(79, 110, 247, 0.22)"
                    : "transparent",
                  border: isActive
                    ? "1px solid rgba(79, 110, 247, 0.55)"
                    : "1px solid transparent",
                  boxShadow: isActive
                    ? "0 0 18px -3px rgba(79, 110, 247, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.2)"
                    : "none",
                }}
              >
                {isActive && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]"
                    style={{
                      boxShadow: "0 0 8px 1px rgba(96, 165, 250, 0.95)",
                    }}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle, Portals Dropdown & Single-Line CTAs */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {/* Functional Dark/Light Theme Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer shrink-0"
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
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--bw-accent, #4F6EF7)",
                boxShadow: "0 0 20px -4px rgba(79, 110, 247, 0.65)",
              }}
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
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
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
                    className="absolute right-0 mt-1.5 w-56 rounded-xl p-1.5 shadow-2xl z-50 backdrop-blur-xl"
                    style={{
                      backgroundColor: "var(--bw-elevated, #151820)",
                      border:
                        "1px solid var(--bw-border-strong, rgba(255,255,255,0.14))",
                    }}
                  >
                    <Link
                      href="/login"
                      onClick={() => setPortalsDropdownOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs transition-colors hover:bg-current/5"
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
                      className="block rounded-lg px-3 py-2 text-xs transition-colors hover:bg-current/5"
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
                      className="block rounded-lg px-3 py-2 text-xs transition-colors hover:bg-current/5"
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
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors"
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
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-all hover:brightness-110"
                style={{
                  backgroundColor: "var(--bw-accent, #4F6EF7)",
                  boxShadow:
                    "0 0 22px -4px rgba(79, 110, 247, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.25)",
                }}
              >
                <span>Student Sign In</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile / Tablet Menu Controls */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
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

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div
          className="xl:hidden px-4 pt-3 pb-6 space-y-2"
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
              className="block rounded-lg px-3 py-2.5 text-sm font-medium"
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
              className="flex items-center justify-center w-full rounded-lg px-4 py-2.5 text-xs font-medium text-white"
              style={{ backgroundColor: "var(--bw-accent, #4F6EF7)" }}
            >
              {isAuthenticated ? "Open Workspace" : "Student Portal Sign In"}
            </Link>
            {!isAuthenticated && (
              <Link
                href="/login?mode=fee_admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 w-full rounded-lg px-4 py-2 text-xs font-medium"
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
