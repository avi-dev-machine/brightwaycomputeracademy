"use client";

import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { AboutPhilosophySection } from "@/components/sections/AboutPhilosophySection";
import { CampusGallerySection } from "@/components/sections/CampusGallerySection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
      <PublicHeader />

      <main className="flex-1 pt-20">
        <AboutPhilosophySection />
        <CampusGallerySection />
        <FinalCtaSection />
      </main>

      <PublicFooter />
    </div>
  );
}
