"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "bw_academy_preloader_seen_v2";
const WORDMARK_LETTERS = "Brightway".split("");

/**
 * Signature Institute Crest Unveiling Preloader (`components/ui/Preloader.tsx`):
 * - Full-screen ivory (`#F7F9FD`) background with 4% dot-grid and soft blue radial glow.
 * - Continuous gold stroke monogram "B" draws itself (~1.1s).
 * - Serif wordmark "Brightway" fades up letter-by-letter (60ms stagger, blur-to-sharp),
 *   followed by "COMPUTER ACADEMY" in wide uppercase tracking.
 * - Hairline 1px gold progress bar (180px) + JetBrains Mono tabular percentage counter (00..100).
 * - Light sweep across wordmark at 100%, then splits into top/bottom panels sliding apart
 *   vertically with `cubic-bezier(0.76, 0, 0.24, 1)` over ~900ms and a thin gold seam line.
 * - Plays once per session (`sessionStorage`); respects `prefers-reduced-motion`.
 */
export function Preloader() {
  const [phase, setPhase] = useState<"hidden" | "active" | "parting">("hidden");
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        setPhase("hidden");
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Proceed if sessionStorage is unavailable
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setPhase("active");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const durationMs = reducedMotion ? 600 : 1450;
    const start = performance.now();
    let rafId = 0;
    let partTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve for tabular counter
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        partTimer = setTimeout(() => {
          setPhase("parting");
          document.body.style.overflow = prevOverflow;
          doneTimer = setTimeout(() => {
            setPhase("hidden");
          }, 880);
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (partTimer) clearTimeout(partTimer);
      if (doneTimer) clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === "hidden") return null;

  const isParting = phase === "parting";
  const formattedPct = String(progress).padStart(2, "0");

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
    >
      {/* Top Curtain Panel */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#F7F9FD] ivory-dot-grid transition-transform duration-[880ms]"
        style={{
          transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
          transform: isParting ? "translateY(-102%)" : "translateY(0%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 100%, rgba(29, 78, 216, 0.08), transparent 62%)",
          }}
        />
      </div>

      {/* Bottom Curtain Panel */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#F7F9FD] ivory-dot-grid transition-transform duration-[880ms]"
        style={{
          transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
          transform: isParting ? "translateY(102%)" : "translateY(0%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(201, 162, 39, 0.09), transparent 58%)",
          }}
        />
      </div>

      {/* Gold Seam Line that lingers briefly as panels part */}
      <div
        className="
          absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] gold-light-path
          transition-opacity duration-700
        "
        style={{
          opacity: isParting ? 0 : 0.75,
        }}
      />

      {/* Centre Crest & Counter */}
      <div
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-500"
        style={{
          opacity: isParting ? 0 : 1,
          transform: isParting ? "scale(0.97)" : "scale(1)",
        }}
      >
        {/* 1. Monogram "B" formed from a single continuous gold line */}
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl soft-card mb-6">
          <svg
            viewBox="0 0 80 80"
            className="h-12 w-12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="preloaderGoldGrad"
                x1="12"
                y1="10"
                x2="68"
                y2="70"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#C9A227" />
                <stop offset="50%" stopColor="#E8CF7A" />
                <stop offset="100%" stopColor="#C9A227" />
              </linearGradient>
            </defs>
            {/* Outer delicate octagonal crest hairline */}
            <rect
              x="8"
              y="8"
              width="64"
              height="64"
              rx="18"
              stroke="url(#preloaderGoldGrad)"
              strokeWidth="1"
              strokeOpacity="0.4"
            />
            {/* Continuous single-line monogram "B" */}
            <path
              d="M27 60 V20 H44 C51 20 55 24 55 29.5 C55 34.5 51 38 44.5 39 C52.5 39.8 57 44 57 50 C57 56.2 51.5 60 43.5 60 H23"
              stroke="url(#preloaderGoldGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="210"
              strokeDashoffset={210 - (210 * Math.min(100, progress * 1.25)) / 100}
              style={{
                transition: "stroke-dashoffset 120ms linear",
              }}
            />
          </svg>
        </div>

        {/* 2. Serif Wordmark "Brightway" letter-by-letter + light sweep */}
        <div className="relative overflow-hidden px-4 py-1 text-center">
          <div
            className="font-cormorant text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[#0A1F44] flex items-center justify-center"
            aria-label="Brightway"
          >
            {WORDMARK_LETTERS.map((char, idx) => {
              const threshold = idx * 7;
              const visible = progress >= threshold;
              return (
                <span
                  key={idx}
                  className="inline-block transition-all duration-500"
                  style={{
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateY(0px)" : "translateY(10px)",
                    filter: visible ? "blur(0px)" : "blur(4px)",
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>

          {/* Subtle light sweep across wordmark when progress approaches 100 */}
          <div
            className="pointer-events-none absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-[#E8CF7A]/45 to-transparent transition-all duration-700"
            style={{
              left: progress >= 92 ? "110%" : "-40%",
            }}
          />

          <p
            className="mt-1.5 font-manrope text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.34em] text-[#0A1F44]/75 transition-all duration-700"
            style={{
              opacity: progress > 35 ? 1 : 0,
              transform: progress > 35 ? "translateY(0)" : "translateY(6px)",
            }}
          >
            COMPUTER ACADEMY
          </p>
        </div>

        {/* 3. Hairline 1px Gold Progress Bar (180px wide) + Tabular Mono Percentage */}
        <div className="mt-7 flex flex-col items-center gap-2.5">
          <div className="h-[1.5px] w-[180px] overflow-hidden rounded-full bg-[#E6EEFB]">
            <div
              className="h-full bg-gradient-to-r from-[#C9A227] via-[#E8CF7A] to-[#C9A227] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#0A1F44]/70 tabular-nums">
            <span>WHERE CODE BECOMES CRAFT</span>
            <span className="text-[#C9A227]">·</span>
            <span className="font-semibold text-[#0A1F44]">{formattedPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
