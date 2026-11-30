"use client";

import Link from "next/link";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { ACADEMY_CONTACT, FACULTY_MEMBERS } from "@/lib/content";
import {
  ScrollReveal,
  SectionHeader,
  TiltCard,
} from "@/components/ui/academy-primitives";

/**
 * 10. Faculty Section (`components/sections/FacultySection.tsx`):
 * - Cards with architectural monogram portrait frame, name, credentials, specialty,
 *   and contact/consultation links revealed smoothly on hover.
 */
export function FacultySection() {
  return (
    <section
      id="faculty"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-14">
        <ScrollReveal>
          <SectionHeader
            index="07 / FACULTY & MENTORSHIP"
            eyebrow="Practitioner-Led Instruction"
            title={
              <>
                Guided at the bench by{" "}
                <span className="italic font-medium text-[#1D4ED8]">
                  dedicated subject mentors.
                </span>
              </>
            }
            subtitle="Our faculty members combine deep domain command across software, accounting, prepress design, chip-level repair, and cyber security with patient 1:1 laboratory instruction."
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FACULTY_MEMBERS.map((member, idx) => (
            <ScrollReveal key={member.id} delayMs={idx * 85}>
              <TiltCard className="p-6 sm:p-7 h-full flex flex-col justify-between group">
                <div className="space-y-5">
                  {/* Monogram Portrait Crest + Hover Social/Contact Links */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#1D4ED8] text-[#E8CF7A] font-cormorant text-2xl font-semibold border border-[#C9A227]/40 shadow-md">
                      {member.initials}
                    </div>

                    {/* Revealed on hover (always accessible on focus-within / touch) */}
                    <div className="flex items-center gap-1.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300">
                      <a
                        href={`mailto:${ACADEMY_CONTACT.email}`}
                        aria-label={`Email ${member.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full icon-tile-blue text-[#1D4ED8] hover:border-[#C9A227]"
                      >
                        <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </a>
                      <a
                        href={`tel:${ACADEMY_CONTACT.phoneRaw}`}
                        aria-label={`Call ${member.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full icon-tile-gold text-[#C9A227]"
                      >
                        <Phone className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </a>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#C9A227]">
                      {member.specialty}
                    </span>
                    <h3 className="font-cormorant text-2xl font-semibold text-[#0A1F44] leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {member.credentials}
                    </p>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#0A1F44]/72 leading-[1.68]">
                    {member.bio}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-[#0A1F44]/[0.07] flex items-center justify-between text-xs">
                  <span className="font-mono-tech text-[10px] text-[#0A1F44]/55">
                    1:1 LAB MENTOR
                  </span>
                  <Link
                    href="/admissions"
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Book Counselling</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
