"use client";

import { useEffect, useState } from "react";

/**
 * Live typing inside the hero code editor window (`frontend-revamp.md` Section 7).
 * Types once on load, runs, and prints a green `#7BE05A` "build passed" line.
 * Never loops infinitely; renders final state immediately if reduced motion is on.
 */
export function TypedCode({
  lines,
  output,
}: {
  lines: string[];
  output: string;
}) {
  const fullSource = lines.join("\n");
  const [charCount, setCharCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setCharCount(fullSource.length);
      setDone(true);
      return;
    }

    let current = 0;
    const step = Math.max(2, Math.ceil(fullSource.length / 42));
    const timer = window.setInterval(() => {
      current += step;
      if (current >= fullSource.length) {
        setCharCount(fullSource.length);
        setDone(true);
        window.clearInterval(timer);
      } else {
        setCharCount(current);
      }
    }, 26);

    return () => window.clearInterval(timer);
  }, [fullSource]);

  const visibleText = fullSource.slice(0, charCount);
  const visibleLines = visibleText.split("\n");

  return (
    <div className="font-mono text-[12.5px] leading-relaxed select-text">
      <div className="space-y-0.5">
        {visibleLines.map((line, i) => {
          const isComment = line.trim().startsWith("#");
          return (
            <div key={i} className="flex items-start gap-3">
              <span className="w-4 shrink-0 text-right text-[11px] text-white/30 select-none">
                {i + 1}
              </span>
              <span
                className={
                  isComment
                    ? "text-white/45"
                    : "text-white/92 whitespace-pre-wrap break-all"
                }
              >
                {line || " "}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className={`mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2 text-xs transition-opacity duration-300 ${
          done ? "opacity-100" : "opacity-0"
        }`}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: "#7BE05A" }}
        />
        <span style={{ color: "#7BE05A" }} className="font-semibold">
          {output}
        </span>
      </div>
    </div>
  );
}
