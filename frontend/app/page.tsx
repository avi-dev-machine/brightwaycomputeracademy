"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Terminal,
  ShieldCheck,
  Monitor,
  BookOpen,
  Compass,
  MapPin,
  Phone,
  Clock,
  FileText,
  CreditCard,
  IdCard,
} from "lucide-react";
import {
  PublicHeader,
  GOOGLE_MAPS_URL,
  RGYCSM_COURSES_URL,
} from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { HardwareArchitectureVisual } from "@/components/institutional/HardwareArchitectureVisual";
import { ACADEMY_COURSES, SITE_CONTENT } from "@/content/site";

/**
 * Retained export for compatibility with any internal module referencing `rgycsmCourses`.
 * Note: Per Section 4 & Section 11 Rule 9 of the specification, course listings,
 * course catalogues, and course cards are NOT rendered on the landing page.
 * They live exclusively on `/courses` accessible from the navigation bar.
 */
export const rgycsmCourses = ACADEMY_COURSES;

const institutionalPillars = [
  {
    icon: Monitor,
    title: "Dedicated 1:1 Workstation Ratio",
    description:
      "Every learner operates an individual physical workstation throughout every laboratory session. Practical execution never happens by watching over someone else's shoulder.",
  },
  {
    icon: ShieldCheck,
    title: "Authorized RGYCSM National Affiliation",
    description:
      "Affiliated with Rajiv Gandhi Youth Computer Saksharta Mission (ASC Centre Code WB-631), an ISO 9001:2015 certified national programme registered under the Public Trust Act.",
  },
  {
    icon: Terminal,
    title: "Applied Computing Over Rote Theory",
    description:
      "Instruction is anchored in real software environments, structured financial books, production graphic layouts, and executable programming environments.",
  },
  {
    icon: CreditCard,
    title: "Transparent Digital Student Ledger",
    description:
      "Every enrolled student receives an authenticated portal account with online Razorpay tuition settlement, downloadable PDF tax/fee receipts, and an official digital ID card.",
  },
];

const infrastructureSpecs = [
  {
    code: "LAB-01",
    title: "Individual Practical Computing Terminals",
    detail:
      "Configured with modern desktop operating systems, full office productivity suites, commercial accounting software, vector/raster publishing tools, and Python/Java/SQL compilers.",
  },
  {
    code: "LAB-02",
    title: "Structured Faculty Supervision",
    detail:
      "Small-batch laboratory scheduling across morning and evening slots from Monday to Saturday ensures direct faculty code reviews, accounting ledger checks, and practical guidance.",
  },
  {
    code: "SYS-03",
    title: "Integrated Student & Fee Management Platform",
    detail:
      "In-house digital infrastructure providing permanent invoice numbering, online Razorpay payments, instant PDF receipt generation, and digital student identification.",
  },
];

const pedagogyStages = [
  {
    phase: "Phase I",
    title: "Foundational Systems & Architecture",
    summary:
      "Students begin by understanding operating system mechanics, file architecture, precision document engineering, and quantitative spreadsheet modeling.",
  },
  {
    phase: "Phase II",
    title: "Domain-Specific Technical Execution",
    summary:
      "Learners progress into focused laboratory work—whether balancing GST-compliant corporate accounts, designing print-ready publications, or writing structured code.",
  },
  {
    phase: "Phase III",
    title: "Practical Assessment & National Certification",
    summary:
      "Competency is evaluated at the terminal through practical project work and formal examinations leading to verifiable RGYCSM certification.",
  },
];

export default function HomePage() {
  return (
    <div className="bw-shell min-h-screen flex flex-col font-sans">
      <PublicHeader />

      <main className="flex-1">
        {/* =================================================================
            SECTION B: HERO — Institutional Identity & 3D Hardware Composition
           ================================================================= */}
        <section className="bw-hairline-b relative overflow-hidden py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Column: Editorial Institutional Headline */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2.5 rounded-md px-3 py-1.5 text-xs font-mono bw-card">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--bw-accent)" }}
                  />
                  <span style={{ color: "var(--bw-text-secondary)" }}>
                    RGYCSM AUTHORIZED INSTITUTION · CENTRE WB-631
                  </span>
                </div>

                <h1
                  className="text-3xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-[-0.03em] leading-[1.08]"
                  style={{ color: "var(--bw-text)" }}
                >
                  Precision computer education built on practical laboratory
                  mastery.
                </h1>

                <p
                  className="text-base sm:text-[17px] leading-[1.65] max-w-xl"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  Brightway Computer Education is an authorized study and
                  technical training institution in Kolkata affiliated with the
                  Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM). We
                  combine 1:1 workstation instruction with rigorous national
                  certification.
                </p>

                {/* Restrained Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/admissions"
                    className="inline-flex items-center gap-2 rounded-md px-5 py-3 text-xs sm:text-sm font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--bw-accent)" }}
                  >
                    <span>Online Admission Application</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/about"
                    className="bw-card inline-flex items-center gap-2 rounded-md px-5 py-3 text-xs sm:text-sm font-medium"
                    style={{ color: "var(--bw-text)" }}
                  >
                    <span>Institutional Charter &amp; Affiliation</span>
                  </Link>

                  <Link
                    href="/login"
                    className="bw-card inline-flex items-center gap-2 rounded-md px-4 py-3 text-xs sm:text-sm font-medium"
                    style={{ color: "var(--bw-text-secondary)" }}
                  >
                    <span>Student Portal</span>
                  </Link>
                </div>

                {/* Verified Institutional Metadata */}
                <div
                  className="pt-6 grid grid-cols-3 gap-6 text-xs"
                  style={{
                    borderTop: "1px solid var(--bw-border)",
                  }}
                >
                  <div>
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: "var(--bw-text-muted)" }}
                    >
                      AFFILIATION
                    </p>
                    <p
                      className="mt-1 font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      RGYCSM (Govt. Registered Trust)
                    </p>
                  </div>
                  <div>
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: "var(--bw-text-muted)" }}
                    >
                      QUALITY STANDARD
                    </p>
                    <p
                      className="mt-1 font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      ISO 9001:2015 Certified
                    </p>
                  </div>
                  <div>
                    <p
                      className="font-mono text-[11px]"
                      style={{ color: "var(--bw-text-muted)" }}
                    >
                      CAMPUS
                    </p>
                    <p
                      className="mt-1 font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      Rajdanga Gold Park, Kolkata
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Art-Directed 3D Hardware & Workstation Composition */}
              <div className="lg:col-span-6">
                <HardwareArchitectureVisual />
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION C: ABOUT THE INSTITUTION — Identity, Mission & Philosophy
           ================================================================= */}
        <section className="bw-hairline-b py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-2">
                <p
                  className="font-mono text-xs uppercase tracking-wider"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  01 // Institutional Identity
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--bw-text)" }}
                >
                  About Brightway Computer Education
                </h2>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <p
                  className="text-lg sm:text-xl font-normal leading-[1.6]"
                  style={{ color: "var(--bw-text)" }}
                >
                  Located at 18, Rajdanga Gold Park, Kolkata – 700 107,
                  Brightway Computer Education operates as an authorized
                  Academic Study Centre (ASC Code: WB-631) under the Rajiv
                  Gandhi Youth Computer Saksharta Mission (RGYCSM).
                </p>
                <p
                  className="text-sm sm:text-base leading-[1.7]"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  Our institution was established with a clear mandate: to
                  bridge the gap between theoretical computer literacy and
                  applied technical competence. Whether training university
                  graduates in computerized financial accounting and publishing
                  or mentoring school learners in structured programming, our
                  laboratory environment enforces disciplined, hands-on
                  execution at every stage.
                </p>

                {/* Mission & Vision Editorial Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  <div className="bw-card rounded-xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-xs"
                        style={{ color: "var(--bw-text-muted)" }}
                      >
                        INSTITUTIONAL MISSION
                      </span>
                      <Compass
                        className="h-4 w-4"
                        style={{ color: "var(--bw-accent)" }}
                      />
                    </div>
                    <h3
                      className="text-base font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      Applied Technical Proficiency
                    </h3>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      To equip youth, career builders, and school learners with
                      verifiable, practical mastery across office automation,
                      financial accounting (Tally Prime with GST), desktop
                      publishing, and foundational computer science.
                    </p>
                  </div>

                  <div className="bw-card rounded-xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-xs"
                        style={{ color: "var(--bw-text-muted)" }}
                      >
                        INSTITUTIONAL CHARTER
                      </span>
                      <BookOpen
                        className="h-4 w-4"
                        style={{ color: "var(--bw-accent)" }}
                      />
                    </div>
                    <h3
                      className="text-base font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      Verifiable Standards &amp; Trust
                    </h3>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      To uphold transparent academic administration, 100%
                      practical workstation training, authenticated digital fee
                      records, and nationally recognized RGYCSM credentials.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION D: WHY CHOOSE THE INSTITUTION — Genuine Strengths
           ================================================================= */}
        <section className="bw-hairline-b py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <p
                  className="font-mono text-xs uppercase tracking-wider"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  02 // Institutional Pillars
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--bw-text)" }}
                >
                  Why learners and families trust Brightway
                </h2>
              </div>
              <p
                className="text-xs sm:text-sm max-w-md"
                style={{ color: "var(--bw-text-secondary)" }}
              >
                Built on accredited curriculum standards, individual laboratory
                hardware, and a modern digital student portal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {institutionalPillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="bw-card rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h3
                        className="text-base sm:text-lg font-semibold"
                        style={{ color: "var(--bw-text)" }}
                      >
                        {pillar.title}
                      </h3>
                      <p
                        className="text-xs sm:text-sm leading-relaxed"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        {pillar.description}
                      </p>
                    </div>
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: "var(--bw-accent-subtle)",
                        color: "var(--bw-accent)",
                      }}
                    >
                      <pillar.icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION E: INFRASTRUCTURE & TECHNOLOGY — Laboratory & Digital Desk
           ================================================================= */}
        <section className="bw-hairline-b py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p
                  className="font-mono text-xs uppercase tracking-wider"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  03 // Infrastructure &amp; Technology
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--bw-text)" }}
                >
                  Physical laboratory hardware paired with digital student
                  services.
                </h2>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  Our Rajdanga Gold Park facility is structured around dedicated
                  desk terminals and an integrated student administration
                  platform. Every enrolled student can verify their monthly fee
                  ledger, settle tuition online, and download official receipts.
                </p>

                {/* Student Portal Credential Specification Card (Masked XX Values) */}
                <div className="bw-card rounded-xl p-5 space-y-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-[11px]"
                      style={{ color: "var(--bw-text-muted)" }}
                    >
                      DIGITAL STUDENT PORTAL SPECIFICATION
                    </span>
                    <Cpu
                      className="h-4 w-4"
                      style={{ color: "var(--bw-accent)" }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div
                      className="rounded-lg p-3"
                      style={{
                        backgroundColor: "var(--bw-elevated)",
                        border: "1px solid var(--bw-border)",
                      }}
                    >
                      <div className="flex items-center gap-2 font-medium">
                        <CreditCard
                          className="h-3.5 w-3.5"
                          style={{ color: "var(--bw-accent)" }}
                        />
                        <span>Razorpay Fee Desk</span>
                      </div>
                      <p
                        className="mt-1 text-[11px]"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        12-month ledger &amp; instant PDF invoice receipts.
                      </p>
                    </div>

                    <div
                      className="rounded-lg p-3"
                      style={{
                        backgroundColor: "var(--bw-elevated)",
                        border: "1px solid var(--bw-border)",
                      }}
                    >
                      <div className="flex items-center gap-2 font-medium">
                        <IdCard
                          className="h-3.5 w-3.5"
                          style={{ color: "var(--bw-accent)" }}
                        />
                        <span>Official ID Card</span>
                      </div>
                      <p
                        className="mt-1 text-[11px]"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        Photo upload &amp; downloadable PDF/PNG ID card.
                      </p>
                    </div>
                  </div>

                  <div
                    className="rounded-lg px-3.5 py-2.5 font-mono text-xs flex flex-wrap items-center justify-between gap-2"
                    style={{
                      backgroundColor: "var(--bw-bg)",
                      border: "1px solid var(--bw-border)",
                    }}
                  >
                    <div>
                      <span style={{ color: "var(--bw-text-muted)" }}>
                        ID:{" "}
                      </span>
                      <span style={{ color: "var(--bw-text)" }}>RG24XXXX</span>
                      <span
                        className="mx-2"
                        style={{ color: "var(--bw-text-muted)" }}
                      >
                        /
                      </span>
                      <span style={{ color: "var(--bw-text-muted)" }}>
                        PASS:{" "}
                      </span>
                      <span style={{ color: "var(--bw-text)" }}>XXX0000</span>
                    </div>
                    <Link
                      href="/login"
                      className="text-xs font-sans font-medium hover:underline"
                      style={{ color: "var(--bw-accent)" }}
                    >
                      Sign in
                    </Link>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {infrastructureSpecs.map((spec) => (
                  <div
                    key={spec.code}
                    className="bw-card rounded-xl p-6 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-xs"
                        style={{ color: "var(--bw-accent)" }}
                      >
                        {spec.code}
                      </span>
                      <span
                        className="font-mono text-[11px]"
                        style={{ color: "var(--bw-text-muted)" }}
                      >
                        WB-631 FACILITY
                      </span>
                    </div>
                    <h3
                      className="text-base sm:text-lg font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      {spec.title}
                    </h3>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      {spec.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SECTION F: LEARNING PHILOSOPHY & INSTITUTIONAL APPROACH
           ================================================================= */}
        <section className="bw-hairline-b py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p
                className="font-mono text-xs uppercase tracking-wider"
                style={{ color: "var(--bw-text-muted)" }}
              >
                04 // Learning Philosophy
              </p>
              <h2
                className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em]"
                style={{ color: "var(--bw-text)" }}
              >
                How we teach computing
              </h2>
              <p
                className="text-xs sm:text-sm leading-relaxed"
                style={{ color: "var(--bw-text-secondary)" }}
              >
                A three-stage educational methodology designed to turn
                first-time learners into independent practitioners.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pedagogyStages.map((stage) => (
                <div
                  key={stage.phase}
                  className="bw-card rounded-xl p-6 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <span
                      className="inline-block font-mono text-xs px-2.5 py-1 rounded"
                      style={{
                        backgroundColor: "var(--bw-accent-subtle)",
                        color: "var(--bw-accent)",
                      }}
                    >
                      {stage.phase}
                    </span>
                    <h3
                      className="text-base font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      {stage.title}
                    </h3>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      {stage.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Campus Visit & Admission Action Banner */}
            <div className="bw-card rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h3
                  className="text-lg sm:text-xl font-semibold"
                  style={{ color: "var(--bw-text)" }}
                >
                  Visit our Rajdanga Gold Park campus or submit an admission
                  application online
                </h3>
                <div
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{SITE_CONTENT.contact.address}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="h-3.5 w-3.5" />
                    <span>+91 {SITE_CONTENT.contact.phone}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Mon – Sat · Morning &amp; Evening Batches</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--bw-accent)" }}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Online Admission Form</span>
                </Link>

                <Link
                  href="/courses"
                  className="bw-card inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium"
                  style={{ color: "var(--bw-text)" }}
                >
                  <span>View Academic Programs</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bw-card inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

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
