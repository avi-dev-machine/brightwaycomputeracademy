"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  ExternalLink,
  ShieldCheck,
  GraduationCap,
  FileCheck2,
  Phone,
} from "lucide-react";
import {
  ACADEMY_COURSES,
  SITE_CONTENT,
  type AcademyCourse,
} from "@/content/site";
import { Wallpaper } from "@/components/desktop/Wallpaper";
import { MenuBar } from "@/components/desktop/MenuBar";
import { Dock } from "@/components/desktop/Dock";
import { Spotlight } from "@/components/desktop/Spotlight";
import { CourseWindow } from "@/components/desktop/CourseWindow";
import { HeroDesktop } from "@/components/sections/HeroDesktop";
import { LaunchpadSection } from "@/components/sections/LaunchpadSection";
import { NinetyDaysSection } from "@/components/sections/NinetyDaysSection";
import { BatchesAndFaqSection } from "@/components/sections/BatchesAndFaqSection";
import { EnrollSection } from "@/components/sections/EnrollSection";
import { ScrollStatement } from "@/components/fx/ScrollStatement";

/**
 * Re-export `rgycsmCourses` from `@/content/site` so any page importing it from
 * `../page` continues working seamlessly.
 */
export const rgycsmCourses = ACADEMY_COURSES;

export default function HomePage() {
  const [isNight, setIsNight] = useState(true);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<AcademyCourse | null>(
    null
  );
  const [isCodeWindowClosed, setIsCodeWindowClosed] = useState(false);
  const [preselectedDemoCourse, setPreselectedDemoCourse] = useState<string>(
    ACADEMY_COURSES[0].code
  );

  // Global ⌘K / Ctrl+K listener to toggle Spotlight search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const scrollToEnroll = (courseCode?: string) => {
    if (courseCode) {
      setPreselectedDemoCourse(courseCode);
    }
    const el = document.getElementById("book-demo");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-apple pb-24 transition-colors duration-500 ${
        isNight ? "text-white" : "text-[#0B0C1F]"
      }`}
    >
      {/* Dynamic Scroll-Linked Living Wallpaper */}
      <Wallpaper isNight={isNight} />

      {/* Slim Glass Menu Bar */}
      <MenuBar
        isNight={isNight}
        onToggleTheme={() => setIsNight((prev) => !prev)}
        onOpenSpotlight={() => setSpotlightOpen(true)}
        onScrollToEnroll={() => scrollToEnroll()}
      />

      <main className="flex-1">
        {/* 9.1 Boot + Hero ("The Desktop") */}
        <HeroDesktop
          isNight={isNight}
          isCodeWindowClosed={isCodeWindowClosed}
          onCloseCodeWindow={() => setIsCodeWindowClosed(true)}
          onReopenCodeWindow={() => setIsCodeWindowClosed(false)}
          onScrollToEnroll={() => scrollToEnroll()}
        />

        {/* 9.2 Real Affiliation & Proof Strip */}
        <section
          aria-label="Institutional affiliations"
          className="mx-auto max-w-7xl px-4 sm:px-6 py-4"
        >
          <div
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } rounded-full px-5 py-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold`}
          >
            {SITE_CONTENT.proofStrip.map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#14B8E6]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Section 7: Scroll-Linked Word Highlight Statement */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } rounded-[28px] p-1.5`}
          >
            <div
              className={`rounded-[23px] p-7 sm:p-12 ${
                isNight
                  ? "bg-[#0B0C1F]/70 text-white"
                  : "bg-white/88 text-[#0B0C1F]"
              }`}
            >
              <ScrollStatement
                text={SITE_CONTENT.statementParagraph}
                isNight={isNight}
              />
            </div>
          </div>
        </section>

        {/* 9.3 Courses: "Launchpad" */}
        <LaunchpadSection
          isNight={isNight}
          onSelectCourse={(course) => setSelectedCourse(course)}
          onBookDemo={(code) => scrollToEnroll(code)}
        />

        {/* 9.4 "Your first 90 days" Pinned Scroll Story */}
        <NinetyDaysSection isNight={isNight} />

        {/* 9.8 & 9.9 Batches, Included Features & FAQ */}
        <BatchesAndFaqSection
          isNight={isNight}
          onScrollToEnroll={() => scrollToEnroll()}
        />

        {/* 9.10 Enroll & Book a Free Demo Class Slab */}
        <EnrollSection
          isNight={isNight}
          preselectedCourse={preselectedDemoCourse}
        />
      </main>

      {/* 9.12 Quiet Glass Footer with Oversized Academy Wordmark */}
      <footer className="mx-auto w-full max-w-7xl px-4 pt-8 pb-12 sm:px-6">
        <div
          className={`glass ${
            isNight ? "text-white" : "glass-day text-[#0B0C1F]"
          } rounded-[28px] p-1.5`}
        >
          <div
            className={`rounded-[23px] p-6 sm:p-10 space-y-8 ${
              isNight
                ? "bg-[#0B0C1F]/78 text-white"
                : "bg-white/90 text-[#0B0C1F]"
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Brand & Address */}
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/brightway-logo.png"
                    alt="Brightway Computer Education"
                    className="h-11 w-auto rounded-xl bg-white p-1 object-contain"
                  />
                  <img
                    src="/rgycsm-logo.png"
                    alt="RGYCSM Official Seal"
                    className="h-10 w-auto rounded-xl bg-white p-1 object-contain"
                  />
                </div>
                <p className="text-sm font-bold">{SITE_CONTENT.academyName}</p>
                <p className="text-xs opacity-75 leading-relaxed">
                  Authorized computer study and training centre affiliated with{" "}
                  <strong>{SITE_CONTENT.affiliation.missionName}</strong> (Centre
                  Code: {SITE_CONTENT.affiliation.ascCode} ·{" "}
                  {SITE_CONTENT.affiliation.isoBadge}).
                </p>
                <div className="space-y-1 text-xs opacity-85 pt-1">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#FF4F7B]" />
                    <span>{SITE_CONTENT.contact.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[#7BE05A]" />
                    <span>Phone: {SITE_CONTENT.contact.phone}</span>
                  </p>
                </div>
              </div>

              {/* Courses */}
              <div className="md:col-span-4 space-y-2.5 text-xs">
                <p className="font-bold text-sm">Courses & launchpad</p>
                <ul className="space-y-2 opacity-85">
                  {ACADEMY_COURSES.map((c) => (
                    <li key={c.slug}>
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(c)}
                        className="hover:underline text-left cursor-pointer"
                      >
                        <strong>{c.code}</strong> — {c.title}
                      </button>
                    </li>
                  ))}
                  <li className="pt-1">
                    <a
                      href={SITE_CONTENT.affiliation.coursesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#14B8E6] hover:underline"
                    >
                      <span>Official RGYCSM course catalog</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                </ul>
              </div>

              {/* Portals & Pages */}
              <div className="md:col-span-3 space-y-2.5 text-xs">
                <p className="font-bold text-sm">Portals & links</p>
                <ul className="space-y-2 opacity-85">
                  <li>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 font-bold text-[#14B8E6] hover:underline"
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>Student Portal & Fee Desk</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/admissions"
                      className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-[#FF9A3D]" />
                      <span>Online Admission Form (A4)</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/courses" className="hover:underline">
                      Full Course Directory
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:underline">
                      About & RGYCSM Affiliation
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:underline">
                      Campus Location & Hours
                    </Link>
                  </li>
                  <li>
                    <a
                      href={SITE_CONTENT.contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#FF4F7B]" />
                      <span>Open Google Maps Directions</span>
                    </a>
                  </li>
                  <li className="pt-1">
                    <Link
                      href="/login?mode=fee_admin"
                      className="inline-flex items-center gap-1.5 opacity-75 hover:opacity-100 hover:underline"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#A78BFA]" />
                      <span>Admin & Fee Admin Sign In</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Oversized Academy Wordmark */}
            <div className="pt-6 border-t border-current/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="font-bricolage text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight opacity-20 select-none leading-none">
                Brightway Computer Education
              </p>
              <p className="text-xs opacity-65">
                © {new Date().getFullYear()} {SITE_CONTENT.academyName} ·{" "}
                {SITE_CONTENT.affiliation.ascCode}
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Magnifying macOS Dock (Desktop) + iOS Floating Tab Bar (Mobile) */}
      <Dock
        isNight={isNight}
        onSelectCourse={(course) => setSelectedCourse(course)}
        onOpenSpotlight={() => setSpotlightOpen(true)}
        onReopenCodeWindow={() => setIsCodeWindowClosed(false)}
        isCodeWindowClosed={isCodeWindowClosed}
        onScrollToEnroll={() => scrollToEnroll()}
      />

      {/* Course App Window Modal */}
      <CourseWindow
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onBookDemo={(code) => scrollToEnroll(code)}
        isNight={isNight}
      />

      {/* Global Spotlight Command Palette (⌘K) */}
      <Spotlight
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
        isNight={isNight}
        onToggleTheme={() => setIsNight((prev) => !prev)}
        onSelectCourse={(course) => setSelectedCourse(course)}
        onScrollToEnroll={() => scrollToEnroll()}
      />

      {/* Structured Data JSON-LD for SEO (Section 13) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE_CONTENT.academyName,
            address: {
              "@type": "PostalAddress",
              streetAddress: "18, Rajdanga Gold Park",
              addressLocality: "Kolkata",
              postalCode: "700107",
              addressCountry: "IN",
            },
            telephone: SITE_CONTENT.contact.phone,
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "RGYCSM Certified Computer Courses",
              itemListElement: ACADEMY_COURSES.map((c) => ({
                "@type": "Course",
                name: c.title,
                courseCode: c.code,
                description: c.description,
              })),
            },
          }),
        }}
      />
    </div>
  );
}
