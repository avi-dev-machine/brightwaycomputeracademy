"use client";

import Link from "next/link";
import { MapPin, Phone, ArrowUpRight, ShieldCheck, Clock } from "lucide-react";
import { GOOGLE_MAPS_URL, RGYCSM_COURSES_URL } from "./public-header";

export function PublicFooter() {
  return (
    <footer
      className="w-full transition-colors duration-200"
      style={{
        backgroundColor: "var(--bw-surface, #0F1115)",
        borderTop: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
        color: "var(--bw-text-secondary, #9A9DA5)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Column 1: Institution Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/brightway-logo.png"
                alt="Brightway Computer Education"
                className="h-10 w-auto object-contain rounded bg-white p-1"
              />
              <img
                src="/rgycsm-logo.png"
                alt="RGYCSM Official Seal"
                className="h-10 w-auto object-contain rounded bg-white p-1"
              />
              <div>
                <p
                  className="text-sm font-semibold tracking-tight"
                  style={{ color: "var(--bw-text, #F5F5F5)" }}
                >
                  Brightway Computer Education
                </p>
                <p className="font-mono text-[11px] opacity-80">
                  Authorized Study Centre WB-631 · ISO 9001:2015
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed max-w-md">
              An authorized computer study and practical laboratory centre
              affiliated with{" "}
              <strong style={{ color: "var(--bw-text, #F5F5F5)" }}>
                Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM)
              </strong>
              , registered under the Public Trust Act (Reg. No. IV/01632/2014,
              W.B. NCT New Delhi, Govt. of India).
            </p>

            <div className="space-y-1.5 text-xs pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>18, Rajdanga Gold Park, Kolkata – 700 107</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span className="font-mono">+91 8013554924</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Monday – Saturday · Morning &amp; Evening Laboratory Sessions
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Institutional Navigation */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <h4
              className="text-xs font-semibold tracking-wide"
              style={{ color: "var(--bw-text, #F5F5F5)" }}
            >
              Institution
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="hover:underline">
                  Institutional Overview
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:underline">
                  About &amp; RGYCSM Affiliation
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:underline">
                  Academic Programs &amp; Curriculum
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="hover:underline">
                  Online Admission Form (CERT &amp; NON-CERT)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:underline">
                  Campus &amp; Laboratory Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Digital Portals & Verification */}
          <div className="md:col-span-4 space-y-3 text-xs">
            <h4
              className="text-xs font-semibold tracking-wide"
              style={{ color: "var(--bw-text, #F5F5F5)" }}
            >
              Digital Infrastructure &amp; Portals
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 font-medium hover:underline"
                  style={{ color: "var(--bw-text, #F5F5F5)" }}
                >
                  <span>Student Self-Service Portal</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:underline">
                  Online Tuition Fee Desk (Razorpay) &amp; PDF Invoices
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:underline">
                  Official Digital Student ID Card
                </Link>
              </li>
              <li>
                <a
                  href={RGYCSM_COURSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>RGYCSM National Course Registry (rgycsm.org)</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>Google Maps Campus Pin</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li className="pt-1">
                <Link
                  href="/login?mode=fee_admin"
                  className="inline-flex items-center gap-1.5 opacity-80 hover:opacity-100 hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Administrator &amp; Fee Admin Sign In</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Metadata Bar */}
        <div
          className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]"
          style={{
            borderTop: "1px solid var(--bw-border, rgba(255, 255, 255, 0.08))",
            color: "var(--bw-text-muted, #666A73)",
          }}
        >
          <p>
            © {new Date().getFullYear()} Brightway Computer Education. All
            rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span>ASC CODE: WB-631</span>
            <span>ISO 9001:2015</span>
            <span>KOLKATA 700107</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
