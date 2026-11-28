"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { SITE_CONTENT } from "@/content/site";

/**
 * Sections 9.8 & 9.9: Batch Timings & Learning Tracks + Interactive FAQ Accordion.
 */
export function BatchesAndFaqSection({
  isNight,
  onScrollToEnroll,
}: {
  isNight: boolean;
  onScrollToEnroll: () => void;
}) {
  const [selectedMode, setSelectedMode] = useState("weekday");
  const [openFaq, setOpenFaq] = useState<number>(0);

  const activeMode =
    SITE_CONTENT.batchesAndSchedule.modes.find((m) => m.id === selectedMode) ||
    SITE_CONTENT.batchesAndSchedule.modes[0];

  return (
    <section
      id="batches"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24 space-y-20"
    >
      {/* Part 1: Batch Timings & What's Included */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-3">
            <h2
              className={`font-bricolage text-3xl sm:text-4xl font-bold tracking-tight ${
                isNight ? "text-white" : "text-[#0B0C1F]"
              }`}
            >
              {SITE_CONTENT.batchesAndSchedule.heading}
            </h2>
            <p
              className={`text-sm sm:text-base leading-relaxed ${
                isNight ? "text-white/75" : "text-slate-700"
              }`}
            >
              {SITE_CONTENT.batchesAndSchedule.subheading}
            </p>

            {/* Segmented Mode Control */}
            <div
              className={`inline-flex rounded-full p-1 border ${
                isNight
                  ? "bg-white/10 border-white/15"
                  : "bg-slate-900/8 border-slate-900/10"
              }`}
            >
              {SITE_CONTENT.batchesAndSchedule.modes.map((m) => {
                const active = m.id === selectedMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMode(m.id)}
                    className={`pressable rounded-full px-4 py-1.5 text-xs font-bold cursor-pointer ${
                      active
                        ? "bg-[#FF9A3D] text-[#0B0C1F] shadow-sm"
                        : isNight
                        ? "text-white/75 hover:text-white"
                        : "text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } rounded-[28px] p-1.5`}
          >
            <div
              className={`rounded-[22px] p-5 space-y-3 ${
                isNight
                  ? "bg-[#0B0C1F]/75 text-white"
                  : "bg-white/90 text-[#0B0C1F]"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#FF9A3D]">
                <Clock className="h-4 w-4" />
                <span>{activeMode.label}</span>
              </div>
              <p className="font-bricolage text-lg font-bold">
                {activeMode.schedule}
              </p>
              <p className="text-xs opacity-80">{activeMode.note}</p>
              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onScrollToEnroll}
                  className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#14B8E6] px-4 py-2 text-xs font-extrabold text-[#0B0C1F] cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Book a free demo class</span>
                </button>
                <a
                  href={SITE_CONTENT.contact.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex items-center gap-1 rounded-full border border-current/20 px-3.5 py-2 text-xs font-bold"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#FF4F7B]" />
                  <span>Visit centre</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Included Features Glass Card */}
        <div className="lg:col-span-7">
          <div
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } h-full rounded-[28px] p-1.5`}
          >
            <div
              className={`h-full rounded-[22px] p-6 sm:p-8 flex flex-col justify-between space-y-6 ${
                isNight
                  ? "bg-[#0B0C1F]/72 text-white"
                  : "bg-white/90 text-[#0B0C1F]"
              }`}
            >
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-[#7BE05A]/20 text-[#7BE05A] border border-[#7BE05A]/40 px-3 py-1 text-xs font-bold">
                  Every enrollment includes
                </span>
                <h3 className="font-bricolage text-2xl font-bold">
                  Practical lab hours, official RGYCSM examination & digital
                  portal access
                </h3>
                <ul className="space-y-3 pt-2">
                  {SITE_CONTENT.batchesAndSchedule.includedFeatures.map(
                    (feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 text-xs sm:text-sm"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#7BE05A] shrink-0 mt-0.5" />
                        <span className="opacity-90">{feat}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/admissions"
                  className="pressable inline-flex items-center gap-2 rounded-full bg-[#FF9A3D] px-5 py-2.5 text-xs font-extrabold text-[#0B0C1F]"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Open Official CERT / NON-CERT Admission Form</span>
                </Link>
                <Link
                  href="/courses"
                  className="text-xs font-bold underline underline-offset-4 opacity-80 hover:opacity-100"
                >
                  Compare all courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: FAQ Accordion */}
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2
            className={`font-bricolage text-2xl sm:text-3xl font-bold ${
              isNight ? "text-white" : "text-[#0B0C1F]"
            }`}
          >
            Common questions
          </h2>
          <p
            className={`text-xs sm:text-sm ${
              isNight ? "text-white/70" : "text-slate-600"
            }`}
          >
            Straight answers on certificates, practical lab computers, and fee
            payments.
          </p>
        </div>

        <div className="space-y-3">
          {SITE_CONTENT.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.question}
                className={`glass ${
                  isNight ? "text-white" : "glass-day text-[#0B0C1F]"
                } rounded-[24px] p-1`}
              >
                <div
                  className={`rounded-[20px] ${
                    isNight
                      ? "bg-[#0B0C1F]/72 text-white"
                      : "bg-white/90 text-[#0B0C1F]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-bold cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#14B8E6]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-current/10 px-5 py-4 text-xs sm:text-sm leading-relaxed opacity-85">
                      {faq.answer}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
