"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { ACADEMY_CONTACT, BRIGHTWAY_PROGRAMS } from "@/lib/content";
import { ScrollReveal, SectionHeader } from "@/components/ui/academy-primitives";

/** Admin SMS & WhatsApp Number from `api keys.txt` (`number:8013554924` -> `918013554924`). */
const ADMIN_WHATSAPP_NUMBER = "918013554924";

/**
 * Final CTA Band & Functional WhatsApp Enquiry Form (`components/sections/FinalCtaSection.tsx`):
 * - Deep navy (`#050F24`) band with gold hairline, headline, and validated enquiry form.
 * - Submitting a query validates the student's details and immediately dispatches a structured
 *   WhatsApp enquiry directly to the Admin's number (`+91 8013554924`) from `api keys.txt`.
 */
export function FinalCtaSection() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("ADCA");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const buildWhatsAppLink = (
    studentName: string,
    studentPhone: string,
    programCode: string,
    queryNotes: string
  ) => {
    const programObj = BRIGHTWAY_PROGRAMS.find((p) => p.code === programCode);
    const programTitle = programObj
      ? `${programObj.code} — ${programObj.title}`
      : programCode;

    const lines = [
      "*BRIGHTWAY COMPUTER EDUCATION — WEBSITE ENQUIRY*",
      "----------------------------------------",
      `*Name:* ${studentName}`,
      `*Contact No.:* ${studentPhone}`,
      `*Course of Interest:* ${programTitle}`,
      `*Query / Batch Preference:* ${
        queryNotes.trim() || "Requesting admission & batch details"
      }`,
      "----------------------------------------",
      "Please share counselling and batch timing details.",
    ];

    return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    const cleanDigits = phone.replace(/[^0-9]/g, "");
    if (cleanDigits.length < 10) {
      nextErrors.phone = "Please enter a valid 10-digit mobile number.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const url = buildWhatsAppLink(
      fullName.trim(),
      cleanDigits.slice(-10),
      selectedProgram,
      message
    );
    setWhatsappUrl(url);

    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section
      id="contact-cta"
      className="relative overflow-hidden bg-[#050F24] py-20 sm:py-28 lg:py-36 text-white"
    >
      {/* Top Gold Hairline */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] gold-light-path opacity-85" />

      {/* Subtle Navy & Champagne Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 18% 25%, rgba(29, 78, 216, 0.18), transparent 55%), radial-gradient(circle at 82% 75%, rgba(201, 162, 39, 0.14), transparent 55%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column (6 cols): Headline & Campus Contact Directory */}
          <div className="lg:col-span-6 space-y-8">
            <ScrollReveal>
              <SectionHeader
                index="08 / ENQUIRE & VISIT"
                eyebrow="Admissions & WhatsApp Counselling Desk"
                title={
                  <>
                    Begin your diploma at{" "}
                    <span className="italic font-medium text-[#E8CF7A]">
                      Brightway Computer Education.
                    </span>
                  </>
                }
                subtitle="Visit our Rajdanga Gold Park campus for a guided laboratory walkthrough, or submit a query below to connect directly with our admissions desk on WhatsApp (+91 8013554924)."
                dark
              />
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <div className="rounded-3xl bg-[#0A1F44]/90 border border-[#C9A227]/30 p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E8CF7A]">
                    <MapPin className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E8CF7A]">
                      CAMPUS LOCATION
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {ACADEMY_CONTACT.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E8CF7A]">
                    <Phone className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E8CF7A]">
                      ADMIN SMS &amp; WHATSAPP DESK
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5 font-mono-tech">
                      {ACADEMY_CONTACT.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E8CF7A]">
                    <Clock className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E8CF7A]">
                      LABORATORY HOURS
                    </p>
                    <p className="text-sm text-[#E6EEFB]/85 mt-0.5">
                      {ACADEMY_CONTACT.hours}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                  <Link
                    href="/admissions"
                    className="inline-flex items-center gap-2 rounded-full btn-primary-gold-shimmer px-5 py-2.5 text-xs font-semibold"
                  >
                    <span>Complete Full Admission Form</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#E8CF7A]" />
                  </Link>
                  <a
                    href={ACADEMY_CONTACT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
                  >
                    <span>Google Maps Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#E8CF7A]" />
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column (6 cols): Soft-UI Functional WhatsApp Enquiry Form Card */}
          <div className="lg:col-span-6">
            <ScrollReveal delayMs={140}>
              <div className="rounded-[28px] bg-[#F7F9FD] text-[#050F24] border border-[#C9A227]/45 p-7 sm:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
                {whatsappUrl ? (
                  <div className="py-6 text-center space-y-5">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl icon-tile-gold text-[#C9A227]">
                      <CheckCircle2 className="h-8 w-8" strokeWidth={1.5} />
                    </div>
                    <div className="space-y-2">
                      <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#C9A227]">
                        WHATSAPP ENQUIRY READY · +91 8013554924
                      </span>
                      <h3 className="font-cormorant text-3xl font-semibold text-[#0A1F44]">
                        Thank you, {fullName}.
                      </h3>
                      <p className="text-xs sm:text-sm text-[#0A1F44]/75 max-w-md mx-auto leading-relaxed">
                        Your enquiry for{" "}
                        <strong className="text-[#1D4ED8]">
                          {selectedProgram}
                        </strong>{" "}
                        has been formatted for our Admin WhatsApp Desk (
                        <strong className="font-mono-tech">8013554924</strong>).
                        If WhatsApp did not open automatically, click the button
                        below.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full btn-primary-gold-shimmer px-6 py-3 text-xs font-semibold"
                      >
                        <MessageCircle className="h-4 w-4 text-[#E8CF7A]" />
                        <span>Send Query on WhatsApp (8013554924)</span>
                        <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setWhatsappUrl(null);
                          setFullName("");
                          setPhone("");
                          setMessage("");
                        }}
                        className="rounded-full border border-[#0A1F44]/15 bg-white px-5 py-3 text-xs font-semibold text-[#0A1F44] cursor-pointer"
                      >
                        Submit Another Query
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={validateAndSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="border-b border-[#0A1F44]/10 pb-4 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
                          DIRECT WHATSAPP ENQUIRY · 8013554924
                        </span>
                        <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44] mt-1">
                          Submit a Query to Admissions
                        </h3>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter student's full name"
                        className="w-full rounded-2xl soft-inset px-4 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs font-semibold text-rose-700">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="enquiry-phone"
                          className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
                        >
                          Contact Number *
                        </label>
                        <input
                          id="enquiry-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-2xl soft-inset px-4 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs font-semibold text-rose-700">
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-program"
                          className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
                        >
                          Diploma of Interest *
                        </label>
                        <select
                          id="enquiry-program"
                          value={selectedProgram}
                          onChange={(e) => setSelectedProgram(e.target.value)}
                          className="w-full rounded-2xl soft-inset px-4 py-3 text-sm font-semibold text-[#0A1F44] focus:outline-2 focus:outline-[#1D4ED8]"
                        >
                          {BRIGHTWAY_PROGRAMS.map((p) => (
                            <option key={p.code} value={p.code}>
                              {p.code} — {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-notes"
                        className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
                      >
                        Your Query or Preferred Batch Timing
                      </label>
                      <textarea
                        id="enquiry-notes"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="e.g. Morning batch enquiry, eligibility, or syllabus question"
                        className="w-full rounded-2xl soft-inset px-4 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-full btn-primary-gold-shimmer py-3.5 px-6 text-sm font-semibold cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E8CF7A]" />
                      <span>Submit Query via WhatsApp (+91 8013554924)</span>
                    </button>
                  </form>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
