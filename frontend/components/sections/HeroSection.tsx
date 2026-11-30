"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/academy-primitives";

/**
 * Hero Section (`components/sections/HeroSection.tsx`):
 * - Two columns on desktop over `--ivory` (#F7F9FD) with soft radial blue glow and 4% dot-matrix texture.
 * - Left: Eyebrow with gold hairline, large Cormorant Garamond headline, one-sentence subhead,
 *   CTAs ("Apply for Admission", "Explore Programs", plus separate "Student Portal Login" & "Admin Portal" buttons),
 *   and slim trust row.
 * - Right: Architectural precision line-drawing computer workstation setup (widescreen monitor,
 *   CPU tower, keyboard, mouse, and fine blueprint drafting lines in navy #0A1F44, royal blue #1D4ED8,
 *   and champagne gold #C9A227) rendered directly as part of the hero with NO enclosing box and NO floating bubbles.
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#F7F9FD] ivory-dot-grid pt-32 pb-20 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32">
      {/* Soft Radial Blue & Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 22% 30%, rgba(29, 78, 216, 0.075), transparent 70%), radial-gradient(ellipse 50% 45% at 78% 48%, rgba(201, 162, 39, 0.095), transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column (6 cols): Eyebrow, Large Serif Headline, Subhead, CTAs & Slim Trust Row */}
          <div className="lg:col-span-6 space-y-7">
            <ScrollReveal>
              <div className="inline-flex items-center gap-3">
                <span className="h-[1px] w-10 bg-gradient-to-r from-[#C9A227] to-[#E8CF7A]" />
                <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0A1F44]/80">
                  WHERE CODE BECOMES CRAFT · KOLKATA
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={80}>
              <h1 className="font-cormorant font-semibold text-[#0A1F44] tracking-[-0.025em] leading-[1.04] text-[clamp(2.65rem,4.8vw,4.45rem)]">
                Precision computing education,{" "}
                <span className="italic font-medium text-[#1D4ED8]">
                  honed at an individual terminal.
                </span>
              </h1>
            </ScrollReveal>

            <ScrollReveal delayMs={160}>
              <p className="text-base sm:text-[17.5px] text-[#0A1F44]/75 leading-[1.7] max-w-[54ch]">
                Brightway Computer Academy trains serious learners in computer
                applications, graphic design and desktop publishing, office
                management and accounts, chip-level hardware engineering, mobile
                repair, multimedia, cyber security, and computer teaching.
              </p>
            </ScrollReveal>

            {/* Primary & Secondary CTAs */}
            <ScrollReveal delayMs={240}>
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/admissions"
                    className="inline-flex items-center justify-center gap-2 rounded-full btn-primary-gold-shimmer px-7 py-3.5 text-sm font-semibold"
                  >
                    <span>Apply for Admission</span>
                    <ArrowUpRight className="h-4 w-4 text-[#E8CF7A]" />
                  </Link>

                  <a
                    href="#programs"
                    className="glass-panel inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-[#0A1F44] hover:border-[#C9A227]/50 transition-all"
                  >
                    <Compass
                      className="h-4 w-4 text-[#1D4ED8]"
                      strokeWidth={1.5}
                    />
                    <span>Explore Programs</span>
                  </a>
                </div>

                {/* Separate Student Portal & Admin Portal Quick Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0A1F44]/12 bg-white px-4 py-2 text-xs font-semibold text-[#0A1F44] hover:border-[#1D4ED8] transition-colors"
                  >
                    <GraduationCap
                      className="h-3.5 w-3.5 text-[#1D4ED8]"
                      strokeWidth={1.5}
                    />
                    <span>Student Portal Login</span>
                  </Link>

                  <Link
                    href="/admin-login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/40 bg-[#FBF7EA] px-4 py-2 text-xs font-semibold text-[#0A1F44] hover:border-[#C9A227] transition-colors"
                  >
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#C9A227]"
                      strokeWidth={1.5}
                    />
                    <span>Admin Portal (Fee &amp; Super Admin)</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Slim Trust Row */}
            <ScrollReveal delayMs={320}>
              <div className="pt-6 border-t border-[#0A1F44]/10 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl">
                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    12{" "}
                    <span className="text-[#C9A227] text-lg font-normal">
                      Diplomas
                    </span>
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    Specialised Tracks
                  </p>
                </div>

                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    1 : 1{" "}
                    <span className="text-[#C9A227] text-lg font-normal">
                      Labs
                    </span>
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    Dedicated Terminals
                  </p>
                </div>

                <div>
                  <p className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                    WB-631
                  </p>
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0A1F44]/65 mt-0.5">
                    ISO 9001:2015 · RGYCSM
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column (6 cols): Unboxed Architectural Line-Drawing Computer Workstation Setup */}
          <div className="lg:col-span-6">
            <ScrollReveal delayMs={150}>
              <div className="relative mx-auto w-full max-w-[640px]">
                <svg
                  viewBox="0 0 680 500"
                  className="w-full h-auto overflow-visible select-none"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Architectural line-drawing of a desktop computer workstation, monitor, CPU tower, mechanical keyboard, and mouse"
                >
                  <defs>
                    <linearGradient
                      id="lineGoldGrad"
                      x1="60"
                      y1="40"
                      x2="620"
                      y2="450"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#C9A227" />
                      <stop offset="50%" stopColor="#E8CF7A" />
                      <stop offset="100%" stopColor="#C9A227" />
                    </linearGradient>

                    <linearGradient
                      id="lineBlueGrad"
                      x1="90"
                      y1="60"
                      x2="580"
                      y2="420"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#0A1F44" />
                      <stop offset="55%" stopColor="#1D4ED8" />
                      <stop offset="100%" stopColor="#0A1F44" />
                    </linearGradient>

                    <radialGradient
                      id="heroSoftAura"
                      cx="50%"
                      cy="48%"
                      r="48%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#1D4ED8"
                        stopOpacity="0.09"
                      />
                      <stop
                        offset="55%"
                        stopColor="#C9A227"
                        stopOpacity="0.06"
                      />
                      <stop
                        offset="100%"
                        stopColor="#F7F9FD"
                        stopOpacity="0"
                      />
                    </radialGradient>
                  </defs>

                  {/* Soft Ambient Drafting Halo directly on the ivory canvas */}
                  <ellipse
                    cx="340"
                    cy="250"
                    rx="310"
                    ry="220"
                    fill="url(#heroSoftAura)"
                  />

                  {/* Subtle Architectural Drafting Construction Lines & Dimension Ticks */}
                  <line
                    x1="24"
                    y1="382"
                    x2="656"
                    y2="382"
                    stroke="#0A1F44"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                  />
                  <line
                    x1="56"
                    y1="436"
                    x2="624"
                    y2="436"
                    stroke="url(#lineGoldGrad)"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <line
                    x1="74"
                    y1="32"
                    x2="74"
                    y2="452"
                    stroke="#0A1F44"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                  />
                  <line
                    x1="468"
                    y1="32"
                    x2="468"
                    y2="452"
                    stroke="#0A1F44"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                  />

                  {/* Corner Drafting Crosshairs */}
                  <path
                    d="M68 58 H80 M74 52 V64"
                    stroke="#C9A227"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M462 58 H474 M468 52 V64"
                    stroke="#C9A227"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M614 82 H626 M620 76 V88"
                    stroke="#1D4ED8"
                    strokeWidth="1.2"
                  />

                  {/* =========================================================
                      1. WIDESCREEN STUDIO MONITOR (ARCHITECTURAL LINE DRAWING)
                     ========================================================= */}
                  {/* Outer Monitor Chassis */}
                  <rect
                    x="74"
                    y="68"
                    width="394"
                    height="242"
                    rx="12"
                    fill="#FFFFFF"
                    fillOpacity="0.72"
                    stroke="#0A1F44"
                    strokeWidth="1.75"
                  />
                  {/* Inner Screen Bezel */}
                  <rect
                    x="86"
                    y="80"
                    width="370"
                    height="208"
                    rx="6"
                    fill="#F7F9FD"
                    stroke="#1D4ED8"
                    strokeWidth="1.2"
                  />

                  {/* Top Window Bar inside Monitor */}
                  <line
                    x1="86"
                    y1="100"
                    x2="456"
                    y2="100"
                    stroke="#0A1F44"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  <circle
                    cx="100"
                    cy="90"
                    r="2.5"
                    stroke="#0A1F44"
                    strokeWidth="1.1"
                  />
                  <circle
                    cx="111"
                    cy="90"
                    r="2.5"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />
                  <circle
                    cx="122"
                    cy="90"
                    r="2.5"
                    stroke="#C9A227"
                    strokeWidth="1.1"
                  />

                  {/* Left Panel inside Screen: Code & Ledger Structure Line Art */}
                  <rect
                    x="100"
                    y="114"
                    width="156"
                    height="160"
                    rx="4"
                    stroke="#0A1F44"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <line
                    x1="112"
                    y1="130"
                    x2="178"
                    y2="130"
                    stroke="#C9A227"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <line
                    x1="112"
                    y1="146"
                    x2="228"
                    y2="146"
                    stroke="#0A1F44"
                    strokeOpacity="0.55"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <line
                    x1="122"
                    y1="160"
                    x2="214"
                    y2="160"
                    stroke="#1D4ED8"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <line
                    x1="122"
                    y1="174"
                    x2="236"
                    y2="174"
                    stroke="#0A1F44"
                    strokeOpacity="0.4"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="112"
                    y1="188"
                    x2="196"
                    y2="188"
                    stroke="#1D4ED8"
                    strokeOpacity="0.7"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />

                  {/* Mini Bar Chart / Analytical Ledger inside Left Panel */}
                  <line
                    x1="112"
                    y1="256"
                    x2="242"
                    y2="256"
                    stroke="#0A1F44"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                  />
                  <rect
                    x="120"
                    y="232"
                    width="14"
                    height="24"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />
                  <rect
                    x="144"
                    y="220"
                    width="14"
                    height="36"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />
                  <rect
                    x="168"
                    y="210"
                    width="14"
                    height="46"
                    stroke="#C9A227"
                    strokeWidth="1.3"
                  />
                  <rect
                    x="192"
                    y="224"
                    width="14"
                    height="32"
                    stroke="#0A1F44"
                    strokeWidth="1.1"
                  />
                  <rect
                    x="216"
                    y="204"
                    width="14"
                    height="52"
                    stroke="#1D4ED8"
                    strokeWidth="1.2"
                  />

                  {/* Right Panel inside Screen: Vector & Architectural Design Canvas */}
                  <rect
                    x="268"
                    y="114"
                    width="174"
                    height="160"
                    rx="4"
                    stroke="#1D4ED8"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  {/* Golden Ratio / Isometric Wireframe inside Right Panel */}
                  <circle
                    cx="355"
                    cy="194"
                    r="48"
                    stroke="url(#lineGoldGrad)"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="355"
                    cy="194"
                    r="28"
                    stroke="#1D4ED8"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <polygon
                    points="355,148 396,216 314,216"
                    stroke="#0A1F44"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="285"
                    y1="194"
                    x2="425"
                    y2="194"
                    stroke="#0A1F44"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  <line
                    x1="355"
                    y1="130"
                    x2="355"
                    y2="258"
                    stroke="#0A1F44"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  {/* Bezier Anchor Handles */}
                  <rect
                    x="352"
                    y="145"
                    width="6"
                    height="6"
                    fill="#FFFFFF"
                    stroke="#C9A227"
                    strokeWidth="1.3"
                  />
                  <rect
                    x="393"
                    y="213"
                    width="6"
                    height="6"
                    fill="#FFFFFF"
                    stroke="#1D4ED8"
                    strokeWidth="1.3"
                  />
                  <rect
                    x="311"
                    y="213"
                    width="6"
                    height="6"
                    fill="#FFFFFF"
                    stroke="#1D4ED8"
                    strokeWidth="1.3"
                  />

                  {/* Monitor Bottom Chin & Power Indicator */}
                  <circle cx="271" cy="299" r="2" fill="#C9A227" />

                  {/* Monitor Neck & Architectural Base Stand */}
                  <path
                    d="M248 310 L240 364 H302 L294 310"
                    fill="#FFFFFF"
                    fillOpacity="0.7"
                    stroke="#0A1F44"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M196 364 H346 L358 374 H184 L196 364 Z"
                    fill="#FFFFFF"
                    stroke="#0A1F44"
                    strokeWidth="1.6"
                  />
                  <line
                    x1="210"
                    y1="369"
                    x2="332"
                    y2="369"
                    stroke="#C9A227"
                    strokeWidth="1.2"
                  />

                  {/* =========================================================
                      2. WORKSTATION CPU TOWER (ISOMETRIC LINE DRAWING)
                     ========================================================= */}
                  {/* Front Face of CPU Tower */}
                  <rect
                    x="496"
                    y="92"
                    width="112"
                    height="282"
                    rx="8"
                    fill="#FFFFFF"
                    fillOpacity="0.75"
                    stroke="#0A1F44"
                    strokeWidth="1.75"
                  />
                  {/* Side Perspective Depth Panel */}
                  <path
                    d="M608 98 L636 116 V358 L608 372"
                    fill="#E6EEFB"
                    fillOpacity="0.45"
                    stroke="#0A1F44"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />

                  {/* Internal Glass Side-Window & Schematic Circuitry Line Art */}
                  <rect
                    x="510"
                    y="112"
                    width="84"
                    height="196"
                    rx="4"
                    stroke="#1D4ED8"
                    strokeWidth="1.15"
                  />
                  {/* CPU Socket / Cooler Ring */}
                  <circle
                    cx="552"
                    cy="168"
                    r="24"
                    stroke="url(#lineGoldGrad)"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="552"
                    cy="168"
                    r="14"
                    stroke="#0A1F44"
                    strokeWidth="1.2"
                  />
                  <circle cx="552" cy="168" r="3.5" fill="#1D4ED8" />

                  {/* RAM DIMM Slots Line Art */}
                  <line
                    x1="582"
                    y1="142"
                    x2="582"
                    y2="192"
                    stroke="#1D4ED8"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="587"
                    y1="142"
                    x2="587"
                    y2="192"
                    stroke="#C9A227"
                    strokeWidth="1.4"
                  />

                  {/* GPU / PCIe Bus Line Art */}
                  <rect
                    x="518"
                    y="214"
                    width="68"
                    height="24"
                    rx="3"
                    stroke="#0A1F44"
                    strokeWidth="1.3"
                  />
                  <line
                    x1="524"
                    y1="226"
                    x2="580"
                    y2="226"
                    stroke="#C9A227"
                    strokeWidth="1.4"
                  />

                  {/* Motherboard Trace Lines */}
                  <path
                    d="M524 254 H552 L564 268 H582"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M524 274 H544 L554 286 H578"
                    stroke="#C9A227"
                    strokeWidth="1.1"
                  />

                  {/* PSU Shroud & Power Button */}
                  <line
                    x1="510"
                    y1="326"
                    x2="594"
                    y2="326"
                    stroke="#0A1F44"
                    strokeOpacity="0.3"
                    strokeWidth="1"
                  />
                  <circle
                    cx="552"
                    cy="348"
                    r="6"
                    stroke="#C9A227"
                    strokeWidth="1.4"
                  />
                  <circle cx="552" cy="348" r="2" fill="#1D4ED8" />

                  {/* =========================================================
                      3. PERSPECTIVE MECHANICAL KEYBOARD & PRECISION MOUSE
                     ========================================================= */}
                  {/* Keyboard Chassis in Perspective */}
                  <polygon
                    points="106,396 426,396 446,448 86,448"
                    fill="#FFFFFF"
                    stroke="#0A1F44"
                    strokeWidth="1.65"
                    strokeLinejoin="round"
                  />
                  {/* Gold Top Accent Line on Keyboard */}
                  <line
                    x1="112"
                    y1="402"
                    x2="420"
                    y2="402"
                    stroke="url(#lineGoldGrad)"
                    strokeWidth="1.3"
                  />

                  {/* Keycap Matrix Rows (Clean Line Art) */}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <rect
                      key={`row1-${i}`}
                      x={114 + i * 25}
                      y={408}
                      width="20"
                      height="8"
                      rx="1.5"
                      stroke={i === 0 ? "#C9A227" : "#0A1F44"}
                      strokeOpacity={i === 0 ? "0.95" : "0.45"}
                      strokeWidth="1"
                    />
                  ))}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <rect
                      key={`row2-${i}`}
                      x={110 + i * 25.5}
                      y={420}
                      width="20.5"
                      height="8"
                      rx="1.5"
                      stroke="#0A1F44"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                  ))}
                  {/* Bottom Row with Spacebar */}
                  <rect
                    x="104"
                    y="432"
                    width="34"
                    height="8"
                    rx="1.5"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />
                  <rect
                    x="144"
                    y="432"
                    width="34"
                    height="8"
                    rx="1.5"
                    stroke="#0A1F44"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  <rect
                    x="184"
                    y="432"
                    width="156"
                    height="8"
                    rx="1.5"
                    stroke="#C9A227"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="346"
                    y="432"
                    width="36"
                    height="8"
                    rx="1.5"
                    stroke="#0A1F44"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  <rect
                    x="388"
                    y="432"
                    width="38"
                    height="8"
                    rx="1.5"
                    stroke="#1D4ED8"
                    strokeWidth="1.1"
                  />

                  {/* Precision Mouse in Perspective */}
                  <rect
                    x="488"
                    y="398"
                    width="44"
                    height="52"
                    rx="22"
                    fill="#FFFFFF"
                    stroke="#0A1F44"
                    strokeWidth="1.6"
                  />
                  <line
                    x1="510"
                    y1="398"
                    x2="510"
                    y2="420"
                    stroke="#0A1F44"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                  />
                  <rect
                    x="508"
                    y="405"
                    width="4"
                    height="10"
                    rx="2"
                    stroke="#C9A227"
                    strokeWidth="1.2"
                  />

                  {/* Subtle Architectural Blueprint Callout Labels (Not Bubbles) */}
                  <text
                    x="74"
                    y="54"
                    fill="#0A1F44"
                    fillOpacity="0.55"
                    fontSize="9.5"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    letterSpacing="2"
                  >
                    FIG 01 // 1:1 DEDICATED TERMINAL ARCHITECTURE
                  </text>
                  <text
                    x="496"
                    y="78"
                    fill="#C9A227"
                    fontSize="9.5"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    letterSpacing="2"
                  >
                    SYS // WB-631
                  </text>
                </svg>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Bottom Thin Gold Light Path Divider */}
      <div className="absolute inset-x-0 bottom-0 h-[1px] gold-light-path opacity-70" />
    </section>
  );
}
