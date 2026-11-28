"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll-linked word highlight on the single big statement paragraph
 * (`frontend-revamp.md` Section 7). Words transition from 25% to 100% opacity
 * as the user scrolls through the section.
 */
export function ScrollStatement({
  text,
  isNight,
}: {
  text: string;
  isNight: boolean;
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.85;
        const end = vh * 0.25;
        const ratio = (start - rect.top) / (start - end);
        setProgress(Math.max(0.08, Math.min(1, ratio)));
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
    <p
      ref={containerRef}
      className={`font-bricolage text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold leading-[1.24] tracking-[-0.02em] max-w-[44ch] ${
        isNight ? "text-white" : "text-[#0B0C1F]"
      }`}
    >
      {words.map((word, idx) => {
        const threshold = idx / words.length;
        const active = progress >= threshold;
        return (
          <span
            key={idx}
            className="inline-block mr-[0.28em] transition-opacity duration-200"
            style={{ opacity: active ? 1 : 0.26 }}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
