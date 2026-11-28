"use client";

import { useEffect, useState } from "react";

/**
 * Dynamic macOS-style living wallpaper with 3 scroll-linked crossfading scenes
 * (Hero: Bondi/Grape, Courses: Tangerine/Strawberry, Closing: Grape/Bondi/Ink)
 * plus a subtle SVG feTurbulence film-grain overlay (`frontend-revamp.md` Section 5).
 */
export function Wallpaper({ isNight }: { isNight: boolean }) {
  const [sceneIndex, setSceneIndex] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const docH =
          document.documentElement.scrollHeight - window.innerHeight || 1;
        const ratio = window.scrollY / docH;
        if (ratio < 0.34) setSceneIndex(0);
        else if (ratio < 0.72) setSceneIndex(1);
        else setSceneIndex(2);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700 ${
        isNight ? "bg-[#0B0C1F]" : "bg-[#E9F0FF]"
      }`}
    >
      {/* Scene 0: Hero — Bondi (#14B8E6) + Grape (#6D4AFF) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: sceneIndex === 0 ? 1 : 0 }}
      >
        <div
          className="absolute -top-28 -left-24 h-[520px] w-[520px] rounded-full blur-[120px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(20,184,230,0.42), transparent 70%)"
              : "radial-gradient(circle, rgba(20,184,230,0.48), transparent 70%)",
            animation: "wallpaper-drift-a 44s ease-in-out infinite",
          }}
        />
        <div
          className="absolute top-1/4 -right-24 h-[560px] w-[560px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(109,74,255,0.44), transparent 70%)"
              : "radial-gradient(circle, rgba(109,74,255,0.36), transparent 70%)",
            animation: "wallpaper-drift-b 52s ease-in-out infinite",
          }}
        />
        <div
          className="absolute -bottom-32 left-1/3 h-[460px] w-[460px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(255,79,123,0.22), transparent 70%)"
              : "radial-gradient(circle, rgba(255,154,61,0.28), transparent 70%)",
          }}
        />
      </div>

      {/* Scene 1: Launchpad Courses — Tangerine (#FF9A3D) + Strawberry (#FF4F7B) + Bondi */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: sceneIndex === 1 ? 1 : 0 }}
      >
        <div
          className="absolute -top-24 right-1/4 h-[520px] w-[520px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(255,154,61,0.35), transparent 70%)"
              : "radial-gradient(circle, rgba(255,154,61,0.42), transparent 70%)",
            animation: "wallpaper-drift-a 48s ease-in-out infinite",
          }}
        />
        <div
          className="absolute bottom-10 -left-20 h-[520px] w-[520px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(255,79,123,0.34), transparent 70%)"
              : "radial-gradient(circle, rgba(255,79,123,0.34), transparent 70%)",
            animation: "wallpaper-drift-b 54s ease-in-out infinite",
          }}
        />
        <div
          className="absolute top-1/3 right-10 h-[440px] w-[440px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(20,184,230,0.32), transparent 70%)",
          }}
        />
      </div>

      {/* Scene 2: Closing / Enroll — Grape (#6D4AFF) + Bondi (#14B8E6) + Lime accent */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: sceneIndex === 2 ? 1 : 0 }}
      >
        <div
          className="absolute -top-20 left-1/4 h-[540px] w-[540px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(109,74,255,0.45), transparent 70%)"
              : "radial-gradient(circle, rgba(109,74,255,0.36), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 right-1/4 h-[520px] w-[520px] rounded-full blur-[130px]"
          style={{
            background: isNight
              ? "radial-gradient(circle, rgba(20,184,230,0.4), transparent 70%)"
              : "radial-gradient(circle, rgba(20,184,230,0.44), transparent 70%)",
          }}
        />
      </div>

      {/* Subtle 5% film grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
