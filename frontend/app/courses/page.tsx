"use client";

import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { ProgramsSection } from "@/components/sections/ProgramsSection";
import { LearningPathSection } from "@/components/sections/LearningPathSection";
import { AdmissionsProcessSection } from "@/components/sections/AdmissionsProcessSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export default function CoursesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
      <PublicHeader />

      <main className="flex-1 pt-20">
        <ProgramsSection />
        <LearningPathSection />
        <AdmissionsProcessSection />
        <FinalCtaSection />
      </main>

      <PublicFooter />
    </div>
  );
}
