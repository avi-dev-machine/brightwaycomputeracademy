"use client";

import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  KeyRound,
  GraduationCap,
  Mail,
} from "lucide-react";
import { ACADEMY_CONTACT, BRIGHTWAY_PROGRAMS } from "@/lib/content";
import { BrightwayCrestWordmark } from "@/components/ui/academy-primitives";

/**
 * Clean, Well-Aligned Multi-Column Footer (`components/layout/public-footer.tsx`):
 * - Uses official Brightway logo in the header/wordmark (`BrightwayCrestWordmark`).
 * - Properly structured 4-column grid with clean text wrapping and zero column overlap.
 */
export function PublicFooter() {
  return (
    <footer className="relative bg-[#030A18] text-[#E6EEFB]/85 border-t border-[#C9A227]/35">
      {/* Subtle Gold Top Light-Path Hairline */}
      <div className="h-[1.5px] w-full gold-light-path" />

      <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1 (4 cols): Official Brightway Logo, Tagline & Affiliation */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <BrightwayCrestWordmark dark />
            </Link>

            <p className="font-cormorant italic text-xl text-[#E8CF7A]">
              “{ACADEMY_CONTACT.tagline}”
            </p>

            <p className="text-xs leading-relaxed text-[#E6EEFB]/70">
              An authorized institute of applied computing, desktop publishing,
              graphic design, office management, chip-level hardware
              engineering, and cyber security at Rajdanga Gold Park, Kolkata.
            </p>

            <div className="inline-flex items-center gap-3 rounded-2xl bg-[#0A1F44]/90 border border-white/10 px-3.5 py-2.5">
              <img
                src="/rgycsm-logo.png"
                alt="RGYCSM Official Seal"
                className="h-8 w-8 rounded-lg bg-white p-0.5 object-contain shrink-0"
              />
              <div className="text-[11px] leading-tight">
                <p className="font-semibold text-white">
                  Affiliated to RGYCSM
                </p>
                <p className="font-mono-tech text-[10px] text-[#E8CF7A] mt-0.5">
                  ASC CENTRE WB-631 · ISO 9001:2015
                </p>
              </div>
            </div>
          </div>

          {/* Column 2 (3 cols): Diploma Programmes (Properly wrapped, no overflow) */}
          <div className="lg:col-span-3 space-y-4 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Diploma Programmes
            </h3>
            <ul className="space-y-2.5">
              {BRIGHTWAY_PROGRAMS.slice(0, 6).map((p) => (
                <li key={p.code}>
                  <Link
                    href="/courses"
                    className="group flex items-baseline gap-2 text-[#E6EEFB]/75 hover:text-white transition-colors"
                  >
                    <span className="font-mono-tech text-[10.5px] font-semibold text-[#E8CF7A] shrink-0 w-14">
                      {p.code}
                    </span>
                    <span className="leading-snug group-hover:underline">
                      {p.title}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-1 font-semibold text-[#E8CF7A] hover:underline"
                >
                  <span>View All 12 Diploma Tracks</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 (2 cols): Navigation & Separate Portals */}
          <div className="lg:col-span-2 space-y-4 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Portals &amp; Links
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/about"
                  className="text-[#E6EEFB]/75 hover:text-white transition-colors"
                >
                  Philosophy &amp; Charter
                </Link>
              </li>
              <li>
                <Link
                  href="/courses"
                  className="text-[#E6EEFB]/75 hover:text-white transition-colors"
                >
                  Diploma Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/#gallery"
                  className="text-[#E6EEFB]/75 hover:text-white transition-colors"
                >
                  Campus Photo Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/admissions"
                  className="text-[#E6EEFB]/75 hover:text-white transition-colors"
                >
                  Online Admission Form
                </Link>
              </li>
              <li className="pt-1 border-t border-white/10">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#E8CF7A] transition-colors"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                  <span>Student Portal Login</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/admin-login?mode=fee_admin"
                  className="inline-flex items-center gap-1.5 text-[#E6EEFB]/80 hover:text-white transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                  <span>Fee Admin Login</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/admin-login?mode=super_admin"
                  className="inline-flex items-center gap-1.5 text-[#E6EEFB]/80 hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                  <span>Super Admin Login</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 (3 cols): Campus Coordinates & Direct Contact */}
          <div className="lg:col-span-3 space-y-4 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Campus Directory
            </h3>

            <div className="space-y-3 text-[#E6EEFB]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#E8CF7A] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {ACADEMY_CONTACT.address}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#E8CF7A] shrink-0" />
                <a
                  href={`tel:${ACADEMY_CONTACT.phoneRaw}`}
                  className="font-mono-tech font-semibold text-white hover:text-[#E8CF7A]"
                >
                  {ACADEMY_CONTACT.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#E8CF7A] shrink-0" />
                <a
                  href={`mailto:${ACADEMY_CONTACT.email}`}
                  className="hover:text-white break-all"
                >
                  {ACADEMY_CONTACT.email}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#E8CF7A] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Mon – Sat · 8:00 AM – 8:00 PM (Morning &amp; Evening Lab
                  Cohorts)
                </span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={ACADEMY_CONTACT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 bg-[#0A1F44] hover:bg-[#112F87] px-4 py-2 text-xs font-semibold text-[#E8CF7A] transition-colors"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Metadata Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#E6EEFB]/60">
          <p>
            &copy; {new Date().getFullYear()} Brightway Computer Education
            (Brightway Computer Education). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono-tech">
            <span>WHERE CODE BECOMES CRAFT</span>
            <span className="text-[#C9A227]">·</span>
            <span>ASC WB-631</span>
            <span className="text-[#C9A227]">·</span>
            <span>KOLKATA 700107</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
