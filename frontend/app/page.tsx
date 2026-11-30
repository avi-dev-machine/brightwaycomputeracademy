"use client";

import { Preloader } from "@/components/ui/Preloader";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { TrustStripSection } from "@/components/sections/TrustStripSection";
import { AboutPhilosophySection } from "@/components/sections/AboutPhilosophySection";
import { ProgramsSection } from "@/components/sections/ProgramsSection";
import { WhyUsBentoSection } from "@/components/sections/WhyUsBentoSection";
import { LearningPathSection } from "@/components/sections/LearningPathSection";
import { LabsCampusSection } from "@/components/sections/LabsCampusSection";
import { OutcomesSection } from "@/components/sections/OutcomesSection";
import { FacultySection } from "@/components/sections/FacultySection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { AdmissionsProcessSection } from "@/components/sections/AdmissionsProcessSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { ACADEMY_CONTACT, BRIGHTWAY_PROGRAMS } from "@/lib/content";

/** Retained export for internal compatibility. */
export const rgycsmCourses = BRIGHTWAY_PROGRAMS;

/**
 * Flagship Marketing Website for Brightway Computer Academy ("Where Code Becomes Craft").
 * Assembles all 15 modular sections in the specified rhythm (ivory -> white -> tinted blue-100 -> navy).
 */
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
      <Preloader />
      <PublicHeader />

      <main className="flex-1">
        {/* 2. Hero Section with 3D Glass-and-Gold Crystalline Neural Lattice */}
        <HeroSection />

        {/* 3. Trust Strip Marquee */}
        <TrustStripSection />

        {/* 4. About / Philosophy Split Layout */}
        <AboutPhilosophySection />

        {/* 5. Filterable 12-Course Catalogue + 3 Flagships + Goal Helper + Syllabus Dialog */}
        <ProgramsSection />

        {/* 6. Why Us Asymmetric Bento Grid */}
        <WhyUsBentoSection />

        {/* 7. Five-Stage Learning Path Timeline */}
        <LearningPathSection />

        {/* 8. Labs & Campus Horizontal Gallery */}
        <LabsCampusSection />

        {/* 9. Outcomes Section (Deep Navy + Animated Gold Serif Numerals) */}
        <OutcomesSection />

        {/* 10. Faculty Section */}
        <FacultySection />

        {/* 11. Student Testimonials Carousel */}
        <TestimonialsSection />

        {/* 12. 4-Step Admissions Process */}
        <AdmissionsProcessSection />

        {/* 13. FAQ Accordion */}
        <FaqSection />

        {/* 14. Final CTA Band & Validated Enquiry Form */}
        <FinalCtaSection />
      </main>

      {/* 15. Multi-Column Quiet-Luxury Footer */}
      <PublicFooter />

      {/* EducationalOrganization JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: ACADEMY_CONTACT.name,
            alternateName: "Brightway Computer Education",
            slogan: ACADEMY_CONTACT.tagline,
            url: ACADEMY_CONTACT.rgycsmRegistryUrl,
            telephone: ACADEMY_CONTACT.phone,
            email: ACADEMY_CONTACT.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: "18, Rajdanga Gold Park",
              addressLocality: "Kolkata",
              postalCode: "700107",
              addressRegion: "West Bengal",
              addressCountry: "IN",
            },
          }),
        }}
      />
    </div>
  );
}
