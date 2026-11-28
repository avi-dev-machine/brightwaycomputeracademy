"use client";

/**
 * Page-wide drifting mesh background (`components/MeshBackground.tsx`).
 * Mounted behind the glass surfaces so every `.glass` card refracts
 * colourful cyan, cobalt, and indigo light across the entire page.
 * Drops the third blob on mobile (`hidden md:block`) for 60fps performance
 * on low-end phones, and respects `prefers-reduced-motion`.
 */
export default function MeshBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg)]"
    >
      {/* Blob 1: Cyan (#22E5FF) */}
      <div
        className="absolute -top-24 -left-24 h-[520px] w-[520px] md:h-[620px] md:w-[620px] rounded-full opacity-[0.26] blur-[125px] will-change-transform"
        style={{
          background: "var(--cyan)",
          animation: "mesh-blob-1 28s ease-in-out infinite",
        }}
      />

      {/* Blob 2: Cobalt (#2B6BFF) */}
      <div
        className="absolute top-[12%] right-[-10%] h-[560px] w-[560px] md:h-[720px] md:w-[720px] rounded-full opacity-[0.26] blur-[130px] will-change-transform"
        style={{
          background: "var(--cobalt)",
          animation: "mesh-blob-2 34s ease-in-out infinite",
        }}
      />

      {/* Blob 3: Indigo (#5B4BFF) — Desktop & Tablet only to keep mobile GPU fast */}
      <div
        className="hidden md:block absolute bottom-[-12%] left-[25%] h-[560px] w-[560px] rounded-full opacity-[0.24] blur-[130px] will-change-transform"
        style={{
          background: "var(--indigo)",
          animation: "mesh-blob-3 40s ease-in-out infinite",
        }}
      />

      {/* Subtle Film Grain Overlay */}
      <div className="grain" />
    </div>
  );
}
