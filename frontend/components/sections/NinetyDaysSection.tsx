"use client";

import { useState } from "react";
import { CheckCircle2, Terminal } from "lucide-react";
import { SITE_CONTENT } from "@/content/site";

/**
 * Section 9.4: "Your first 90 days" pinned scroll story.
 * Real sequence (01 -> 04) with a sticky glass code/terminal editor on the left
 * and 4 interactive curriculum milestones on the right.
 */
export function NinetyDaysSection({ isNight }: { isNight: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const steps = SITE_CONTENT.ninetyDays.steps;
  const activeStep = steps[activeIdx] || steps[0];

  return (
    <section
      id="ninety-days"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="mb-10 max-w-2xl space-y-2">
        <h2
          className={`font-bricolage text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${
            isNight ? "text-white" : "text-[#0B0C1F]"
          }`}
        >
          {SITE_CONTENT.ninetyDays.heading}
        </h2>
        <p
          className={`text-sm sm:text-base ${
            isNight ? "text-white/75" : "text-slate-700"
          }`}
        >
          {SITE_CONTENT.ninetyDays.subheading}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Sticky Glass Editor + Live Output Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="glass rounded-[28px] overflow-hidden border border-white/25">
            <div className="flex items-center justify-between bg-[#0B0C1F]/85 px-4 py-3 text-xs text-white border-b border-white/12">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              </div>
              <span className="font-mono text-[11px] font-semibold text-white/85">
                {activeStep.codeTitle}
              </span>
              <span className="text-[11px] font-bold text-[#14B8E6]">
                Step {activeStep.step}
              </span>
            </div>

            <div className="bg-[#0B0C1F]/92 p-5 font-mono text-xs text-white space-y-2">
              {activeStep.codeSnippet.map((line, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-white/30 select-none">{i + 1}</span>
                  <span className="text-[#7BE05A]">{line}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Second Window: Live Stage Preview */}
          <div
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } rounded-[24px] p-5`}
          >
            <div
              className={`rounded-[18px] p-4 ${
                isNight
                  ? "bg-[#0B0C1F]/70 text-white"
                  : "bg-white/88 text-[#0B0C1F]"
              } flex items-center justify-between gap-4`}
            >
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#14B8E6]">
                  {activeStep.period} · Milestone Output
                </span>
                <p className="font-bricolage text-base font-bold">
                  {activeStep.previewStage}
                </p>
                <p className="text-xs opacity-75">{activeStep.previewDetail}</p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7BE05A]/20 text-[#7BE05A]">
                <Terminal className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: 4 Numbered Sequence Cards */}
        <div className="lg:col-span-7 space-y-4">
          {steps.map((item, idx) => {
            const isSelected = activeIdx === idx;
            return (
              <div
                key={item.step}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`glass ${
                  isNight ? "text-white" : "glass-day text-[#0B0C1F]"
                } rounded-[28px] p-1.5 cursor-pointer transition-all ${
                  isSelected ? "ring-2 ring-[#14B8E6]" : "opacity-85 hover:opacity-100"
                }`}
              >
                <div
                  className={`rounded-[22px] p-5 sm:p-6 ${
                    isNight
                      ? "bg-[#0B0C1F]/72 text-white"
                      : "bg-white/88 text-[#0B0C1F]"
                  } flex items-start gap-4`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-bricolage text-base font-extrabold ${
                      isSelected
                        ? "bg-[#14B8E6] text-[#0B0C1F]"
                        : "bg-current/10"
                    }`}
                  >
                    {item.step}
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#FF9A3D]">
                        {item.period}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#7BE05A]/20 text-[#7BE05A] px-2.5 py-0.5 text-[10px] font-bold">
                          <CheckCircle2 className="h-3 w-3" />
                          Active preview
                        </span>
                      )}
                    </div>
                    <h3 className="font-bricolage text-lg sm:text-xl font-bold">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed opacity-80">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
