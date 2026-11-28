"use client";

import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/#*+";

/**
 * Brief scramble-decode effect (80-260ms, then settles to exact text) used for
 * Spotlight search results and active course window titles (`frontend-revamp.md` Section 7).
 */
export function ScrambleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = 9;
    const id = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setDisplay(text);
        window.clearInterval(id);
        return;
      }
      const revealCount = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split("")
        .map((ch, idx) => {
          if (ch === " " || idx < revealCount) return ch;
          return GLYPHS[(idx + frame * 3) % GLYPHS.length];
        })
        .join("");
      setDisplay(next);
    }, 24);

    return () => window.clearInterval(id);
  }, [text]);

  return <span className={className}>{display}</span>;
}
