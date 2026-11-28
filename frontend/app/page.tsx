"use client";

import Link from "next/link";
import {
  Monitor,
  Award,
  Terminal,
  CreditCard,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Phone,
  IdCard,
  Compass,
  BookOpen,
} from "lucide-react";
import MeshBackground from "@/components/MeshBackground";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import {
  PublicHeader,
  GOOGLE_MAPS_URL,
  RGYCSM_COURSES_URL,
} from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { ACADEMY_COURSES, SITE_CONTENT } from "@/content/site";

export const rgycsmCourses = ACADEMY_COURSES;

/**
 * 6 Practical Course Cards for the Landing Page Courses Section
 * (Tally Prime + GST, Graphic DTP, Python & School CS, ADOAP Advance Diploma,
 * Office Automation / RCIT, and C / C++ / Java Board Track).
 */
const landingCourses = [
  {
    code: "ADOAP",
    title: "Advance Diploma in Office Accounting & Publishing",
    duration: "12 Months (2 Semesters)",
    certificate: "RGYCSM Advance Diploma",
    summary:
      "Complete 2-semester program covering MS Office, Tally Prime with GST, Adobe Photoshop, CorelDRAW, and PageMaker.",
  },
  {
    code: "DCAE",
    title: "Tally Prime with GST & Computer Accounting",
    duration: "9 – 12 Months",
    certificate: "RGYCSM Accounting Diploma",
    summary:
      "Practical corporate bookkeeping, live GST billing, e-Way Bill, payroll, bank reconciliation, and MIS spreadsheets.",
  },
  {
    code: "DDTP",
    title: "Graphic Design & Desktop Publishing (DTP)",
    duration: "6 Months",
    certificate: "RGYCSM Publishing Diploma",
    summary:
      "Photo retouching, vector logos, brochures, and multi-page print layouts using Photoshop, CorelDRAW, and PageMaker.",
  },
  {
    code: "PYTHON & SQL",
    title: "Python Programming, Data Structures & MySQL",
    duration: "Academic / 6 Months",
    certificate: "Brightway & Board Practical",
    summary:
      "Hands-on Python coding, functions, file handling, and relational SQL databases for CBSE Class XI–XII and beginners.",
  },
  {
    code: "RCIT / DCA",
    title: "MS Office Automation & IT Foundation",
    duration: "3 – 6 Months",
    certificate: "RGYCSM Foundation Certificate",
    summary:
      "Windows OS, fast document formatting in Word, Excel formulas & charts, PowerPoint decks, and internet essentials.",
  },
  {
    code: "JAVA & C++",
    title: "ICSE / ISC Java (BlueJ), C++ & School Computer Science",
    duration: "Academic Session",
    certificate: "Class IV – XII Academic Track",
    summary:
      "Object-oriented programming, logic building, board practical file preparation, and 1-on-1 lab doubt clearing.",
  },
];

const statsStrip = [
  {
    value: "1 : 1",
    label: "Dedicated Workstation",
    detail: "Your own PC in every class",
  },
  {
    value: "Mon – Sat",
    label: "Flexible Lab Batches",
    detail: "Morning & evening slots",
  },
  {
    value: "ISO 9001:2015",
    label: "Certified Curriculum",
    detail: "Affiliated with RGYCSM",
  },
  {
    value: "ASC WB-631",
    label: "Authorised Study Centre",
    detail: "Rajdanga Gold Park, Kolkata",
  },
];

const bentoPillars = [
  {
    span: "md:col-span-4",
    icon: Monitor,
    title: "One student, one computer",
    description:
      "You never share a screen. Every full lab hour happens on your own desktop terminal.",
  },
  {
    span: "md:col-span-2",
    icon: Award,
    title: "Govt-recognised RGYCSM certificates",
    description:
      "Nationally valid diploma and certificate credentials verifiable online.",
  },
  {
    span: "md:col-span-2",
    icon: Terminal,
    title: "Real projects, not just notes",
    description:
      "Balance GST ledgers, design print layouts, and run live Python & Java code.",
  },
  {
    span: "md:col-span-4",
    icon: CreditCard,
    title: "Instant online fee receipts & digital ID card",
    description:
      "Pay monthly fees online via Razorpay or at the centre desk with instant downloadable PDF bills.",
  },
];

const timelinePhases = [
  {
    phase: "Phase I",
    period: "Month 1",
    title: "Build speed on the computer & core Office tools",
    summary:
      "Master Windows file workflows, professional Word formatting, and structured Excel formulas at your own terminal.",
  },
  {
    phase: "Phase II",
    period: "Months 2 – 4",
    title: "Specialise in Tally GST, Graphic DTP, or Programming",
    summary:
      "Move into your chosen track with daily practical exercises guided directly by faculty at your desk.",
  },
  {
    phase: "Phase III",
    period: "Final Assessment",
    title: "Complete your lab project & earn your certificate",
    summary:
      "Finish a practical project, clear your terminal assessment, and receive your verifiable RGYCSM mark sheet and diploma.",
  },
];

export default function HomePage() {
  return (
    <div className="bw-mesh-page relative min-h-screen flex flex-col font-sans selection:bg-[var(--cyan)] selection:text-[#06080C]">
      {/* Page-Wide Drifting Cyan / Cobalt / Indigo Mesh Background */}
      <MeshBackground />

      {/* Floating Glass Pill Navbar */}
      <PublicHeader />

      <main className="relative z-10 flex-1">
        {/* =================================================================
            1. HERO — Unboxed Cyan-Glow Desktop Rig & Floating Glass Chips
           ================================================================= */}
        <Hero />

        {/* =================================================================
            2. STATS STRIP — 4 Verifiable Glass Tiles
           ================================================================= */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statsStrip.map((st) => (
                <div key={st.label} className="glass p-6 space-y-1.5">
                  <p className="font-sora text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--cyan)]">
                    {st.value}
                  </p>
                  <p className="font-sora text-sm font-semibold text-[var(--text)]">
                    {st.label}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{st.detail}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* =================================================================
            3. COURSES — 6 Glass Course Cards with Duration, Certificate & Details
           ================================================================= */}
        <section id="courses" className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                    Practical Courses
                  </span>
                  <h2 className="font-sora text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                    Job-ready diplomas &amp; school coding tracks
                  </h2>
                </div>
                <p className="text-base text-[var(--muted)] max-w-[46ch]">
                  Every course is taught 1-on-1 at a dedicated computer terminal
                  with flexible morning and evening batch timings.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {landingCourses.map((course, idx) => (
                <Reveal key={course.code} delay={idx * 0.05}>
                  <div className="glass h-full p-6 sm:p-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[var(--cyan)]/15 border border-[var(--cyan)]/35 px-3 py-1 font-mono text-xs font-medium text-[var(--cyan)]">
                          {course.code}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--muted)]">
                          <Clock className="h-3.5 w-3.5 text-[var(--cyan)]" />
                          <span>{course.duration}</span>
                        </span>
                      </div>

                      <h3 className="font-sora text-lg font-semibold text-[var(--text)] leading-snug">
                        {course.title}
                      </h3>

                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {course.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[var(--glass-brd)] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[var(--muted)] font-medium">
                        {course.certificate}
                      </span>
                      <Link
                        href="/courses"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--cyan)] hover:underline"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            4. ABOUT — Concise 1-Paragraph Intro + Mission & Charter Glass Cards
           ================================================================= */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                    About Brightway
                  </span>
                  <h2 className="font-sora text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                    Practical computer education in Rajdanga Gold Park.
                  </h2>
                  <p className="text-base text-[var(--muted)] leading-relaxed max-w-[56ch]">
                    Brightway Computer Education is an authorised RGYCSM study
                    centre in Kolkata where school learners, college students,
                    and job seekers build real computer skills through daily
                    hands-on lab practice.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="glass p-6 sm:p-7 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                      <Compass className="h-5 w-5" />
                    </div>
                    <h3 className="font-sora text-lg font-semibold text-[var(--text)]">
                      Outcome-first training
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      Learn the exact software used in offices and exams—Tally
                      Prime with GST, Excel MIS, Photoshop, CorelDRAW, Python,
                      and Java.
                    </p>
                  </div>

                  <div className="glass p-6 sm:p-7 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <h3 className="font-sora text-lg font-semibold text-[var(--text)]">
                      Recognised certification
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      Graduates receive official RGYCSM mark sheets and
                      certificates alongside permanent digital fee and ID
                      records.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* =================================================================
            5. PILLARS — 6-Column Asymmetric Bento Grid (40px Cyan Icon Circles)
           ================================================================= */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <Reveal>
              <div className="space-y-3 max-w-xl">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                  Why Students Choose Us
                </span>
                <h2 className="font-sora text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                  Built for focused lab practice
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
              {bentoPillars.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 0.06} className={item.span}>
                  <div className="glass h-full p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cyan)]/15 border border-[var(--cyan)]/30 text-[var(--cyan)]">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-sora text-xl font-semibold text-[var(--text)]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            6. INFRASTRUCTURE — Real Student Portal Mini UI Mockup (Ledger + ID Card)
           ================================================================= */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Copy */}
                <div className="lg:col-span-5 space-y-5">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                    Digital Student Portal
                  </span>
                  <h2 className="font-sora text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                    Pay monthly fees online and download your ID card anytime.
                  </h2>
                  <p className="text-base text-[var(--muted)] leading-relaxed">
                    Every enrolled student gets a personal portal login to check
                    their 12-month fee calendar, pay via Razorpay (UPI, Cards,
                    NetBanking), and download official PDF receipts.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--cyan)]/50 bg-[var(--cyan)]/12 hover:bg-[var(--cyan)]/20 px-6 py-3 text-sm font-semibold text-[var(--text)] transition-colors"
                    >
                      <span>Open Student Portal</span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--cyan)]" />
                    </Link>
                  </div>
                </div>

                {/* Right: Realistic Mini UI Mockup (Fee Ledger Table with Green "Paid" Chip + Mini ID Card) */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5">
                  {/* Mockup Card 1: Monthly Fee Ledger */}
                  <div className="glass sm:col-span-7 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-sora text-sm font-semibold text-[var(--text)]">
                          Monthly Fee Ledger
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Razorpay Verified Receipts
                        </p>
                      </div>
                      <CreditCard className="h-4 w-4 text-[var(--cyan)]" />
                    </div>

                    <div className="space-y-2.5 text-xs">
                      {[
                        {
                          month: "October 2026",
                          invoice: "A69001",
                          mode: "UPI / Razorpay",
                          status: "Paid",
                        },
                        {
                          month: "November 2026",
                          invoice: "A69014",
                          mode: "Cash Desk",
                          status: "Paid",
                        },
                        {
                          month: "December 2026",
                          invoice: "A69028",
                          mode: "UPI / Razorpay",
                          status: "Paid",
                        },
                      ].map((row) => (
                        <div
                          key={row.invoice}
                          className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/[0.07] px-3.5 py-2.5"
                        >
                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {row.month}
                            </p>
                            <p className="font-mono text-[11px] text-[var(--muted)]">
                              Inv #{row.invoice} · {row.mode}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{row.status}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mockup Card 2: Mini Student ID Card */}
                  <div className="glass sm:col-span-5 p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-[var(--cyan)]">
                        STUDENT ID CARD
                      </span>
                      <IdCard className="h-4 w-4 text-[var(--cyan)]" />
                    </div>

                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--cyan)]/30 to-[var(--cobalt)]/30 border border-[var(--cyan)]/40 font-sora text-base font-bold text-[var(--text)]">
                        AR
                      </div>
                      <div>
                        <p className="font-sora text-sm font-semibold text-[var(--text)]">
                          Aritra Roy
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          ADOAP · 12 Months
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[var(--glass-brd)] text-xs">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted)]">Centre</span>
                        <span className="font-mono text-[var(--text)]">
                          ASC WB-631
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted)]">Status</span>
                        <span className="text-emerald-300 font-medium">
                          Active Lab Batch
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* =================================================================
            7. LEARNING PHILOSOPHY — Vertical Timeline with Glowing Cyan Line
           ================================================================= */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                  How You Learn
                </span>
                <h2 className="font-sora text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                  From first shortcut to certified project
                </h2>
              </div>
            </Reveal>

            <div className="relative mx-auto max-w-4xl">
              {/* Glowing Vertical Cyan Line */}
              <div
                aria-hidden="true"
                className="absolute left-4 md:left-1/2 top-2 bottom-2 w-0.5 -translate-x-1/2 bg-gradient-to-b from-[var(--cyan)] via-[var(--cobalt)] to-transparent"
                style={{ boxShadow: "0 0 16px rgba(34, 229, 255, 0.6)" }}
              />

              <div className="space-y-10">
                {timelinePhases.map((step, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <Reveal key={step.phase} delay={idx * 0.08}>
                      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        {/* Glowing Node Dot on Timeline */}
                        <span
                          aria-hidden="true"
                          className="absolute left-4 md:left-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[var(--cyan)] ring-4 ring-[#06080C]"
                          style={{
                            boxShadow: "0 0 14px rgba(34, 229, 255, 0.9)",
                          }}
                        />

                        <div
                          className={`pl-12 md:pl-0 ${
                            isLeft
                              ? "md:pr-10 md:text-right"
                              : "md:col-start-2 md:pl-10"
                          }`}
                        >
                          <div className="glass p-6 sm:p-7 space-y-2.5 text-left">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[var(--cyan)]">
                                {step.phase}
                              </span>
                              <span className="text-xs text-[var(--muted)]">
                                {step.period}
                              </span>
                            </div>
                            <h3 className="font-sora text-lg font-semibold text-[var(--text)]">
                              {step.title}
                            </h3>
                            <p className="text-sm text-[var(--muted)] leading-relaxed">
                              {step.summary}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            8. FINAL CTA — Full-Width Glass Panel with Cyan Radial Glow
           ================================================================= */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="glass relative overflow-hidden p-8 sm:p-12">
                {/* Cyan Radial Glow Inside CTA */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-35 blur-3xl"
                  style={{
                    background:
                      "radial-gradient(circle, var(--cyan), transparent 70%)",
                  }}
                />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="space-y-3 max-w-xl">
                    <h2 className="font-sora text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                      Start your practical computer course at Brightway.
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)] pt-1">
                      <span className="inline-flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[var(--cyan)]" />
                        <span>{SITE_CONTENT.contact.address}</span>
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Phone className="h-4 w-4 text-[var(--cyan)]" />
                        <span>+91 {SITE_CONTENT.contact.phone}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <Link
                      href="/admissions"
                      className="inline-flex items-center justify-center rounded-full bg-[var(--cyan)] px-7 py-3.5 text-sm font-semibold text-[#06080C] transition-transform duration-200 hover:-translate-y-0.5"
                      style={{
                        boxShadow: "0 0 30px rgba(34, 229, 255, 0.4)",
                      }}
                    >
                      Apply for Admission
                    </Link>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass !rounded-full inline-flex items-center gap-1.5 px-6 py-3.5 text-sm font-medium text-[var(--text)] hover:bg-white/[0.08]"
                    >
                      <MapPin className="h-4 w-4 text-[var(--cyan)]" />
                      <span>Google Maps</span>
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Clean 3-Column Footer */}
      <PublicFooter />

      {/* EducationalOrganization Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE_CONTENT.academyName,
            url: RGYCSM_COURSES_URL,
            address: {
              "@type": "PostalAddress",
              streetAddress: "18, Rajdanga Gold Park",
              addressLocality: "Kolkata",
              postalCode: "700107",
              addressCountry: "IN",
            },
            telephone: SITE_CONTENT.contact.phone,
          }),
        }}
      />
    </div>
  );
}
