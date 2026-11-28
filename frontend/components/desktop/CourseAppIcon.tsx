"use client";

import type { CourseFlavor } from "@/content/site";

const FLAVOR_GRADIENTS: Record<CourseFlavor, { top: string; bottom: string; shadow: string }> = {
  bondi: {
    top: "#38BDF8",
    bottom: "#0284C7",
    shadow: "0 14px 28px -8px rgba(20, 184, 230, 0.55)",
  },
  tangerine: {
    top: "#FB923C",
    bottom: "#EA580C",
    shadow: "0 14px 28px -8px rgba(255, 154, 61, 0.55)",
  },
  strawberry: {
    top: "#FB7185",
    bottom: "#E11D48",
    shadow: "0 14px 28px -8px rgba(255, 79, 123, 0.55)",
  },
  lime: {
    top: "#86EFAC",
    bottom: "#16A34A",
    shadow: "0 14px 28px -8px rgba(123, 224, 90, 0.5)",
  },
  grape: {
    top: "#8B5CF6",
    bottom: "#4F46E5",
    shadow: "0 14px 28px -8px rgba(109, 74, 255, 0.55)",
  },
};

/**
 * Custom SVG iOS-style squircle app icons in iMac G3 liquid-glass flavors
 * (`frontend-revamp.md` Section 8). No emojis used.
 */
export function CourseAppIcon({
  slug,
  flavor,
  size = "md",
}: {
  slug: string;
  flavor: CourseFlavor;
  size?: "sm" | "md" | "lg";
}) {
  const palette = FLAVOR_GRADIENTS[flavor] || FLAVOR_GRADIENTS.bondi;
  const dims =
    size === "sm"
      ? "h-11 w-11 rounded-[13px]"
      : size === "lg"
      ? "h-20 w-20 rounded-[22px]"
      : "h-16 w-16 rounded-[18px]";
  const glyphSize = size === "sm" ? 22 : size === "lg" ? 36 : 30;

  return (
    <div
      className={`relative flex items-center justify-center select-none overflow-hidden ${dims}`}
      style={{
        background: `linear-gradient(145deg, ${palette.top}, ${palette.bottom})`,
        boxShadow: `${palette.shadow}, inset 0 1.5px 0 rgba(255,255,255,0.55), inset 0 -1.5px 0 rgba(0,0,0,0.2)`,
      }}
    >
      {/* Top specular glass gloss */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.04) 100%)",
        }}
      />

      {slug === "adoap" && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path d="M7 9h4M7 13h6M15 13V9" />
          <path d="M8 20h8" />
        </svg>
      )}

      {slug === "dcae" && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2" />
        </svg>
      )}

      {slug === "ddtp" && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      )}

      {slug === "rcit-dca" && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="13" rx="2" />
          <path d="M2 17h20l1.5 3H.5L2 17z" />
          <path d="M9 10l2 2 4-4" />
        </svg>
      )}

      {slug === "python-cs" && (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="8 8 4 12 8 16" />
          <polyline points="16 8 20 12 16 16" />
          <line x1="14" y1="5" x2="10" y2="19" />
        </svg>
      )}
    </div>
  );
}
