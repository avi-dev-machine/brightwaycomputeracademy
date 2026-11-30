"use client";

import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { LabsCampusSection } from "@/components/sections/LabsCampusSection";
import { FaqSection } from "@/components/sections/FaqSection";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD] text-[#050F24] font-sans">
      <PublicHeader />

      <main className="flex-1 pt-20">
        <FinalCtaSection />
        <LabsCampusSection />
        <FaqSection />
      </main>

      <PublicFooter />
    </div>
  );
}
