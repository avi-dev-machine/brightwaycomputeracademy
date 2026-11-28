"use client";

import Link from "next/link";
import { MapPin, Phone, Clock, ArrowUpRight } from "lucide-react";
import { GOOGLE_MAPS_URL, RGYCSM_COURSES_URL } from "./public-header";

/**
 * Clean 3-column Footer (`brand`, `quick links`, `contact`).
 * Removed repeated `/login` links and moved the RGYCSM Registry & address
 * verification strip here.
 */
export function PublicFooter() {
  return (
    <footer className="relative z-10 border-t border-[var(--glass-brd)] bg-[#05070B]/80 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Column 1: Brand & Affiliation */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/brightway-logo.png"
                alt="Brightway Computer Education"
                className="h-9 w-auto object-contain rounded-md bg-white px-1 py-0.5"
              />
              <img
                src="/rgycsm-logo.png"
                alt="RGYCSM Official Seal"
                className="h-9 w-9 object-contain rounded-md bg-white p-0.5"
              />
              <div>
                <p className="font-sora text-sm font-semibold text-[var(--text)]">
                  Brightway Computer Education
                </p>
                <p className="font-mono text-[11px] text-[var(--muted)]">
                  ASC WB-631 · ISO 9001:2015
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--muted)] leading-relaxed max-w-sm">
              Hands-on computer training centre in Kolkata affiliated with Rajiv
              Gandhi Youth Computer Saksharta Mission (RGYCSM).
            </p>
            <a
              href={RGYCSM_COURSES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--cyan)] hover:underline"
            >
              <span>Verify on RGYCSM Registry (rgycsm.org)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Column 2: Quick Links (No repeated /login links) */}
          <div className="space-y-3">
            <h4 className="font-sora text-sm font-semibold text-[var(--text)]">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[var(--muted)]">
              <li>
                <Link
                  href="/courses"
                  className="hover:text-[var(--text)] transition-colors"
                >
                  Courses &amp; Syllabus
                </Link>
              </li>
              <li>
                <Link
                  href="/admissions"
                  className="hover:text-[var(--text)] transition-colors"
                >
                  Online Admission Form
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[var(--text)] transition-colors"
                >
                  About &amp; RGYCSM Affiliation
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[var(--text)] transition-colors"
                >
                  Campus Location
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[var(--text)] transition-colors"
                >
                  Student &amp; Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Address */}
          <div className="space-y-3 text-sm text-[var(--muted)]">
            <h4 className="font-sora text-sm font-semibold text-[var(--text)]">
              Contact &amp; Campus
            </h4>
            <div className="space-y-2.5">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[var(--cyan)] shrink-0 mt-0.5" />
                <span>18, Rajdanga Gold Park, Kolkata – 700 107</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[var(--cyan)] shrink-0" />
                <span>+91 8013554924</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[var(--cyan)] shrink-0" />
                <span>Mon – Sat · Morning &amp; Evening Batches</span>
              </p>
              <div className="pt-1">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--cyan)] hover:underline"
                >
                  <span>Open Directions in Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--glass-brd)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--muted)]">
          <p>
            © {new Date().getFullYear()} Brightway Computer Education. All
            rights reserved.
          </p>
          <span className="font-mono text-[11px]">
            ASC WB-631 · ISO 9001:2015
          </span>
        </div>
      </div>
    </footer>
  );
}
