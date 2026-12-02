"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "bw_academy_preloader_seen_v3";

/**
 * Signature Brightway Logo Glassy Preloader (`components/ui/Preloader.tsx`):
 * - Royal navy-to-blue radial ambient backdrop matching the academy's glassy aesthetic.
 * - Official Brightway Computer Education logo (`/brightway-logo.png`) framed in a frosted
 *   glass crest medallion with a smooth dual-ring orbital halo (champagne gold + royal blue).
 * - Crisp serif wordmark, hairline gold-to-blue progress bar, and tabular percentage counter.
 * - Smooth vertical curtain reveal on completion; plays once per session and respects reduced motion.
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

    const durationMs = reducedMotion ? 450 : 1250;
    const start = performance.now();
    let rafId = 0;
    let partTimer: ReturnType<typeof setTimeout> | null = null;
    let doneTimer: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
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
          }, 760);
        }, 140);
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
        className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#050F24] via-[#0A2259] to-[#0F2E73] transition-transform duration-[760ms]"
        style={{
          transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
          transform: isParting ? "translateY(-102%)" : "translateY(0%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 100%, rgba(59, 130, 246, 0.32), transparent 62%)",
          }}
        />
      </div>

      {/* Bottom Curtain Panel */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#050F24] via-[#0A2259] to-[#0F2E73] transition-transform duration-[760ms]"
        style={{
          transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
          transform: isParting ? "translateY(102%)" : "translateY(0%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(232, 207, 122, 0.2), transparent 58%)",
          }}
        />
      </div>

      {/* Subtle Gold Seam Line */}
      <div
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] gold-light-path transition-opacity duration-500"
        style={{
          opacity: isParting ? 0 : 0.55,
        }}
      />

      {/* Center Medallion, Brightway Logo & Progress */}
      <div
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-500"
        style={{
          opacity: isParting ? 0 : 1,
          transform: isParting ? "scale(0.95)" : "scale(1)",
        }}
      >
        {/* Dual Orbital Halo + Official Brightway Logo */}
        <div className="relative flex h-32 w-32 items-center justify-center mb-7">
          {/* Outer Soft Ambient Glow */}
          <div className="absolute inset-0 rounded-full bg-blue-400/20 blur-2xl animate-pulse" />

          {/* Outer Gold Orbital Arc */}
          <svg
            viewBox="0 0 128 128"
            className="absolute inset-0 h-full w-full animate-spin"
            style={{ animationDuration: "3.4s" }}
            fill="none"
          >
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.5"
            />
            <path
              d="M 64 6 A 58 58 0 0 1 116 38"
              stroke="#E8CF7A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 64 122 A 58 58 0 0 1 12 90"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Frosted Glass Crest Card Holding Brightway Logo */}
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-white/95 p-3.5 shadow-[0_14px_40px_rgba(5,15,36,0.45)] ring-2 ring-[#E8CF7A]/60">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Serif Wordmark & Subtitle */}
        <div className="text-center space-y-1.5">
          <h2 className="font-cormorant text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Brightway{" "}
            <span className="italic font-medium text-[#E8CF7A]">
              Computer Education
            </span>
          </h2>
          <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.26em] text-blue-200/80">
            WHERE CODE BECOMES CRAFT · ASC WB-631
          </p>
        </div>

        {/* Luminous Progress Bar + Percentage */}
        <div className="mt-7 w-56 space-y-2.5">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#60A5FA] via-[#E8CF7A] to-[#F59E0B] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.18em] text-blue-200/70">
            <span>INITIALISING PORTAL</span>
            <span className="tabular-nums font-bold text-[#E8CF7A]">
              {formattedPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
