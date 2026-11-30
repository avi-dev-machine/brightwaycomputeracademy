"use client";

import { Preloader } from "@/components/ui/Preloader";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { TrustStripSection } from "@/components/sections/TrustStripSection";
import { AboutPhilosophySection } from "@/components/sections/AboutPhilosophySection";
import { ProgramsSection } from "@/components/sections/ProgramsSection";
import { CampusGallerySection } from "@/components/sections/CampusGallerySection";
import { OutcomesSection } from "@/components/sections/OutcomesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { AdmissionsProcessSection } from "@/components/sections/AdmissionsProcessSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { ACADEMY_CONTACT, BRIGHTWAY_PROGRAMS } from "@/lib/content";

/** Retained export for internal compatibility. */
export const rgycsmCourses = BRIGHTWAY_PROGRAMS;

/**
 * Flagship Marketing Website for Brightway Computer Academy ("Where Code Becomes Craft").
 */
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
      <Preloader />
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section with Quiet-Luxury Computer Workstation Photograph */}
        <HeroSection />

        {/* Trust Strip Marquee */}
        <TrustStripSection />

        {/* Philosophy Section (Clean Editorial Layout, No Diagram) */}
        <AboutPhilosophySection />

        {/* 12-Course Filterable Diploma Catalogue + Goal Helper + Syllabus Dialog */}
        <ProgramsSection />

        {/* Dynamic Super Admin Photo Gallery (Bento Grid + Carousel + Lightbox) */}
        <CampusGallerySection />

        {/* Outcomes Section (Deep Navy + Animated Gold Serif Numerals) */}
        <OutcomesSection />

        {/* Student Testimonials Carousel */}
        <TestimonialsSection />

        {/* 4-Step Admissions Process */}
        <AdmissionsProcessSection />

        {/* FAQ Accordion */}
        <FaqSection />

        {/* Final CTA Band & Functional WhatsApp Enquiry Form (+91 8013554924) */}
        <FinalCtaSection />
      </main>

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
