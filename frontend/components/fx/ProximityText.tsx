"use client";

import { useEffect, useRef } from "react";

/**
 * Variable-font proximity headline (`frontend-revamp.md` Section 7).
 * Each letter's `wght` (400 -> 800) and `wdth` (85 -> 100) rises smoothly as the
 * pointer approaches it. Enabled only for fine pointers without reduced motion.
 */
export function ProximityText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const root = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    const ok = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!ok) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const l of letters) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(
            e.clientX - (r.left + r.width / 2),
            e.clientY - (r.top + r.height / 2)
          );
          const t = Math.max(0, 1 - d / 220);
          l.style.fontVariationSettings = `"wght" ${Math.round(
            420 + t * 380
          )}, "wdth" ${Math.round(86 + t * 14)}`;
        }
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [text]);

  return (
    <h1
      ref={root}
      aria-label={text}
      className={`font-bricolage tracking-[-0.03em] leading-[0.96] ${className}`}
    >
      {text.split(" ").map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap mr-[0.26em]">
          {w.split("").map((c, i) => (
            <span
              key={i}
              data-l
              aria-hidden="true"
              className="inline-block transition-[color] duration-150"
              style={{ fontVariationSettings: '"wght" 520, "wdth" 92' }}
            >
              {c}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
