"use client";

import { useEffect, useRef } from "react";

/**
 * Attaches a requestAnimationFrame-throttled pointermove listener to a glass
 * surface so `--mx` and `--my` track the cursor for the liquid-glass specular
 * highlight (`frontend-revamp.md` Section 6).
 */
export function usePointerGlow<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
        el.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
      });
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
