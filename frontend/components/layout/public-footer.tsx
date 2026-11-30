"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Mail,
  Send,
  CheckCircle2,
} from "lucide-react";
import { ACADEMY_CONTACT, BRIGHTWAY_PROGRAMS } from "@/lib/content";
import { BrightwayCrestWordmark } from "@/components/ui/academy-primitives";

/**
 * 15. Footer (`components/layout/public-footer.tsx`):
 * - Multi-column quiet-luxury footer with subtle gold top border, monogram "B" + serif wordmark,
 *   newsletter/updates field, diploma links, digital portal links, and campus directory.
 */
export function PublicFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="relative bg-[#050F24] text-[#E6EEFB]/80">
      {/* Subtle Gold Top Light-Path Border */}
      <div className="h-[1.5px] w-full gold-light-path" />

      <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1 (4 cols): Wordmark, Tagline, Emblems & Campus Coordinates */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block">
              <BrightwayCrestWordmark dark />
            </Link>

            <p className="font-cormorant italic text-xl text-[#E8CF7A]">
              “{ACADEMY_CONTACT.tagline}”
            </p>

            <p className="text-xs leading-relaxed text-[#E6EEFB]/70 max-w-sm">
              An institute of applied computing, desktop publishing, graphic
              design, office management, chip-level hardware engineering, and
              cyber security at Rajdanga Gold Park, Kolkata.
            </p>

            {/* Official Institutional Seals */}
            <div className="flex items-center gap-2.5 pt-1">
              <img
                src="/brightway-logo.png"
                alt="Brightway Official Emblem"
                className="h-9 w-auto rounded-lg bg-white px-1.5 py-0.5 object-contain"
              />
              <img
                src="/rgycsm-logo.png"
                alt="RGYCSM Official Seal"
                className="h-9 w-auto rounded-lg bg-white p-0.5 object-contain"
              />
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#E8CF7A]">
                ASC CENTRE WB-631 · ISO 9001:2015
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-[#E6EEFB]/75 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                <span>{ACADEMY_CONTACT.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                <span className="font-mono-tech">{ACADEMY_CONTACT.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#E8CF7A] shrink-0" />
                <span>Mon – Sat · Morning &amp; Evening Cohorts</span>
              </div>
            </div>
          </div>

          {/* Column 2 (3 cols): Diploma Programmes */}
          <div className="lg:col-span-3 space-y-3.5 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Diploma Programmes
            </h3>
            <ul className="space-y-2">
              {BRIGHTWAY_PROGRAMS.slice(0, 7).map((p) => (
                <li key={p.code}>
                  <Link
                    href="/courses"
                    className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                  >
                    <span className="font-mono-tech text-[10.5px] text-[#E8CF7A]">
                      {p.code}
                    </span>
                    <span className="truncate">{p.title}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/courses"
                  className="font-semibold text-[#E8CF7A] hover:underline inline-flex items-center gap-1"
                >
                  <span>View All 12 Diploma Tracks</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 (2 cols): Academy & Digital Portals */}
          <div className="lg:col-span-2 space-y-3.5 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Institution &amp; Portals
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About &amp; Philosophy
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  Academic Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/admissions"
                  className="hover:text-white transition-colors"
                >
                  Online Admission Form
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Labs &amp; Campus Map
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="font-semibold text-white hover:text-[#E8CF7A] transition-colors inline-flex items-center gap-1"
                >
                  <span>Student Self-Service Portal</span>
                  <ArrowUpRight className="h-3 w-3 text-[#E8CF7A]" />
                </Link>
              </li>
              <li>
                <Link
                  href="/admin-login?mode=fee_admin"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E8CF7A]" />
                  <span>Fee Admin Login</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/admin-login?mode=super_admin"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E8CF7A]" />
                  <span>Super Admin Login</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 (3 cols): Prospectus & Academic Updates Newsletter */}
          <div className="lg:col-span-3 space-y-4 text-xs">
            <h3 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CF7A]">
              Academic Dispatch
            </h3>
            <p className="text-[#E6EEFB]/70 leading-relaxed">
              Receive batch intake dates, examination schedules, and new
              laboratory workshop announcements.
            </p>

            {subscribed ? (
              <div className="rounded-2xl bg-[#0A1F44] border border-[#C9A227]/40 p-3.5 flex items-center gap-2 text-xs text-[#E8CF7A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Subscribed to Brightway academic notices.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for academic updates"
                    className="w-full rounded-full bg-[#0A1F44] border border-white/15 pl-4 pr-11 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#E8CF7A] focus:outline-hidden"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] text-[#050F24] hover:bg-[#E8CF7A] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            )}

            <div className="pt-2 flex items-center gap-2.5">
              <a
                href={`mailto:${ACADEMY_CONTACT.email}`}
                aria-label="Email Brightway Computer Academy"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A1F44] text-[#E8CF7A] hover:border-[#E8CF7A]"
              >
                <Mail className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href={`tel:${ACADEMY_CONTACT.phoneRaw}`}
                aria-label="Call Brightway Computer Academy"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A1F44] text-[#E8CF7A] hover:border-[#E8CF7A]"
              >
                <Phone className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href={ACADEMY_CONTACT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Brightway Campus on Google Maps"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A1F44] text-[#E8CF7A] hover:border-[#E8CF7A]"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Copyright Strip */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#E6EEFB]/55">
          <p>
            &copy; {new Date().getFullYear()} Brightway Computer Academy
            (Brightway Computer Education). All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 font-mono-tech">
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
