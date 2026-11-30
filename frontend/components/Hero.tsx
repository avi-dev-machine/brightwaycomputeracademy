"use client";

import Link from "next/link";
import { Monitor, Award, Code2 } from "lucide-react";

/**
 * Hero Section (`components/Hero.tsx`):
 * - Two-column grid (`min-h-[100svh]`), ~55% left copy, ~45% right unboxed desktop rig.
 * - No boxed widget, no tabs, no fake terminal, no wavelength spec strings.
 * - Unboxed desktop rig with `.rig-wrap` cyan radial backlight and `.rig-img` fade-out bottom mask,
 *   gently floating (`y: [0, -14, 0]` over 7s).
 * - 3 overlapping `.glass` pill chips floating on staggered timings:
 *   1. "1:1 Workstation" (top-left of rig)
 *   2. "RGYCSM Certified" (right)
 *   3. "Tally · DTP · Python" (bottom)
 * - H1 in Sora (56-72px desktop, `-0.03em` tracking) with cyan-to-cobalt gradient on one phrase.
 * - One concise 2-line outcome paragraph.
 * - Primary button "Apply for Admission" (filled cyan, dark text, cyan glow) + Secondary "View Courses" (glass outline).
 * - Single trust row below with RGYCSM seal logo, ISO 9001:2015, and "Rajdanga Gold Park, Kolkata".
 */
export default function Hero() {
  return (
    <section className="relative min-h-[100svh] flex items-center pt-28 pb-16 md:py-28">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column (~55% -> 7 of 12 cols): Outcome-First Copy & 2 CTAs */}
          <div className="lg:col-span-7 space-y-7">
            <h1 className="font-sora text-4xl sm:text-5xl lg:text-[64px] font-semibold tracking-[-0.03em] leading-[1.06] text-[var(--text)]">
              Learn computers hands-on,{" "}
              <span className="bg-gradient-to-r from-[var(--cyan)] to-[var(--cobalt)] bg-clip-text text-transparent">
                on your own machine.
              </span>
            </h1>

            <p className="text-base sm:text-[17px] text-[var(--muted)] leading-relaxed max-w-[54ch]">
              Learn Tally Prime with GST, Graphic DTP, Python, and Office
              Automation at your own dedicated computer and earn a
              government-recognised RGYCSM certificate.
            </p>

            {/* Two Buttons Only: Primary Cyan + Secondary Glass Outline */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/admissions"
                className="inline-flex items-center justify-center rounded-full bg-[var(--cyan)] px-7 py-3.5 text-sm font-semibold text-[#06080C] transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  boxShadow: "0 0 30px rgba(34, 229, 255, 0.4)",
                }}
              >
                Apply for Admission
              </Link>

              <a
                href="#courses"
                className="glass !rounded-full inline-flex items-center justify-center px-7 py-3.5 text-sm font-medium text-[var(--text)] hover:bg-white/[0.08]"
              >
                View Courses
              </a>
            </div>

            {/* Single Trust Row */}
            <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
              <div className="inline-flex items-center gap-2">
                <img
                  src="/rgycsm-logo.png"
                  alt="RGYCSM Seal"
                  className="h-5 w-5 rounded-full bg-white p-0.5 object-contain"
                />
                <span className="text-[var(--text)] font-medium">
                  RGYCSM Affiliated
                </span>
                <span className="font-mono text-[11px] text-[var(--cyan)]">
                  ASC WB-631
                </span>
              </div>
              <span className="text-white/20">·</span>
              <span>ISO 9001:2015</span>
              <span className="text-white/20">·</span>
              <span>Rajdanga Gold Park, Kolkata</span>
            </div>
          </div>

          {/* Right Column (~45% -> 5 of 12 cols): Unboxed Cyan-Lit Desktop Rig + 3 Floating Glass Chips */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="rig-wrap relative w-full max-w-[520px] py-6">
              {/* Floating Desktop Rig Illustration (No Card Border, Dissolves into Page at Bottom) */}
              <div
                style={{
                  animation: "rig-float 7s ease-in-out infinite",
                }}
              >
                <svg
                  viewBox="0 0 640 480"
                  className="rig-img w-full h-auto"
                  role="img"
                  aria-label="Cyan-lit desktop workstation with widescreen display, glass CPU tower, mechanical keyboard, and mouse"
                >
                  <defs>
                    <linearGradient
                      id="heroScreen"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#081C2E" />
                      <stop offset="50%" stopColor="#0B2742" />
                      <stop offset="100%" stopColor="#071322" />
                    </linearGradient>
                    <linearGradient
                      id="cyanEdge"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#22E5FF" />
                      <stop offset="100%" stopColor="#2B6BFF" />
                    </linearGradient>
                    <radialGradient
                      id="screenGlow"
                      cx="50%"
                      cy="45%"
                      r="55%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#22E5FF"
                        stopOpacity="0.38"
                      />
                      <stop
                        offset="100%"
                        stopColor="#06080C"
                        stopOpacity="0"
                      />
                    </radialGradient>
                  </defs>

                  {/* Soft Cyan Desk Reflection */}
                  <ellipse
                    cx="320"
                    cy="390"
                    rx="270"
                    ry="55"
                    fill="url(#screenGlow)"
                  />

                  {/* =====================================================
                      1. WIDESCREEN CURVED MONITOR (LEFT / CENTER)
                     ===================================================== */}
                  {/* Monitor Stand Base & Arm */}
                  <polygon
                    points="205,326 305,326 322,344 188,344"
                    fill="#111927"
                    stroke="rgba(34,229,255,0.35)"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="243"
                    y="272"
                    width="24"
                    height="56"
                    fill="#0D1420"
                    stroke="rgba(255,255,255,0.15)"
                    strokeWidth="1"
                  />

                  {/* Monitor Frame */}
                  <rect
                    x="54"
                    y="72"
                    width="400"
                    height="206"
                    rx="12"
                    fill="#070B12"
                    stroke="rgba(34,229,255,0.55)"
                    strokeWidth="1.8"
                  />
                  {/* Cyan-Lit Screen Surface */}
                  <rect
                    x="63"
                    y="81"
                    width="382"
                    height="184"
                    rx="8"
                    fill="url(#heroScreen)"
                  />
                  <ellipse
                    cx="254"
                    cy="173"
                    rx="170"
                    ry="85"
                    fill="url(#screenGlow)"
                  />

                  {/* Clean Visual Workspace Inside Screen (No Spec Jargon) */}
                  <rect
                    x="82"
                    y="100"
                    width="210"
                    height="146"
                    rx="7"
                    fill="rgba(6, 10, 18, 0.78)"
                    stroke="rgba(34, 229, 255, 0.25)"
                    strokeWidth="1"
                  />
                  <circle cx="96" cy="113" r="3" fill="#22E5FF" />
                  <circle
                    cx="106"
                    cy="113"
                    r="3"
                    fill="rgba(255,255,255,0.25)"
                  />
                  <rect
                    x="96"
                    y="130"
                    width="115"
                    height="7"
                    rx="3.5"
                    fill="#22E5FF"
                  />
                  <rect
                    x="96"
                    y="146"
                    width="165"
                    height="6"
                    rx="3"
                    fill="rgba(234,242,250,0.45)"
                  />
                  <rect
                    x="96"
                    y="160"
                    width="140"
                    height="6"
                    rx="3"
                    fill="rgba(234,242,250,0.3)"
                  />
                  <rect
                    x="96"
                    y="174"
                    width="95"
                    height="6"
                    rx="3"
                    fill="#2B6BFF"
                  />
                  <rect
                    x="96"
                    y="196"
                    width="150"
                    height="32"
                    rx="6"
                    fill="rgba(34,229,255,0.12)"
                    stroke="rgba(34,229,255,0.35)"
                    strokeWidth="1"
                  />

                  {/* Right Analytics / Design Panel on Monitor */}
                  <rect
                    x="304"
                    y="100"
                    width="124"
                    height="146"
                    rx="7"
                    fill="rgba(6, 10, 18, 0.78)"
                    stroke="rgba(255, 255, 255, 0.12)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="366"
                    cy="158"
                    r="34"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="366"
                    cy="158"
                    r="34"
                    fill="none"
                    stroke="url(#cyanEdge)"
                    strokeWidth="6"
                    strokeDasharray="160 220"
                    strokeLinecap="round"
                  />
                  <rect
                    x="326"
                    y="212"
                    width="80"
                    height="7"
                    rx="3.5"
                    fill="rgba(34,229,255,0.5)"
                  />

                  {/* =====================================================
                      2. TEMPERED-GLASS CPU TOWER (RIGHT)
                     ===================================================== */}
                  <rect
                    x="472"
                    y="62"
                    width="126"
                    height="268"
                    rx="10"
                    fill="#0A0F18"
                    stroke="rgba(34,229,255,0.45)"
                    strokeWidth="1.6"
                  />
                  {/* Tower 3D Front Bezel */}
                  <polygon
                    points="598,66 624,82 624,316 598,328"
                    fill="#070A10"
                    stroke="rgba(34,229,255,0.3)"
                    strokeWidth="1.2"
                  />
                  {/* Front Cyan Light Bar */}
                  <line
                    x1="611"
                    y1="92"
                    x2="611"
                    y2="304"
                    stroke="#22E5FF"
                    strokeWidth="3"
                  />

                  {/* Glass Side Window */}
                  <rect
                    x="484"
                    y="76"
                    width="102"
                    height="202"
                    rx="6"
                    fill="#06090F"
                    stroke="rgba(34,229,255,0.3)"
                    strokeWidth="1"
                  />
                  {/* Glowing Liquid Cooler Ring */}
                  <circle
                    cx="526"
                    cy="132"
                    r="23"
                    fill="#08111D"
                    stroke="#22E5FF"
                    strokeWidth="3"
                  />
                  <circle
                    cx="526"
                    cy="132"
                    r="13"
                    fill="none"
                    stroke="#2B6BFF"
                    strokeWidth="1.5"
                  />
                  {/* 4 Cyan RAM Bars */}
                  <line
                    x1="559"
                    y1="108"
                    x2="559"
                    y2="154"
                    stroke="#22E5FF"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="566"
                    y1="108"
                    x2="566"
                    y2="154"
                    stroke="#2B6BFF"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="573"
                    y1="108"
                    x2="573"
                    y2="154"
                    stroke="#22E5FF"
                    strokeWidth="2.5"
                  />
                  {/* GPU Card */}
                  <rect
                    x="490"
                    y="182"
                    width="90"
                    height="30"
                    rx="4"
                    fill="#101826"
                    stroke="rgba(34,229,255,0.35)"
                    strokeWidth="1"
                  />
                  <line
                    x1="496"
                    y1="197"
                    x2="574"
                    y2="197"
                    stroke="#22E5FF"
                    strokeWidth="2.5"
                  />

                  {/* =====================================================
                      3. BACKLIT MECHANICAL KEYBOARD & MOUSE (FOREGROUND)
                     ===================================================== */}
                  <polygon
                    points="96,356 422,356 442,424 76,424"
                    fill="#0D131F"
                    stroke="#22E5FF"
                    strokeWidth="1.5"
                  />
                  {/* Keycap Rows */}
                  {Array.from({ length: 11 }).map((_, i) => (
                    <rect
                      key={`k1-${i}`}
                      x={106 + i * 27}
                      y={366}
                      width="21"
                      height="11"
                      rx="2.5"
                      fill={i === 0 ? "#22E5FF" : "#172235"}
                    />
                  ))}
                  {Array.from({ length: 11 }).map((_, i) => (
                    <rect
                      key={`k2-${i}`}
                      x={102 + i * 27.5}
                      y={382}
                      width="22"
                      height="11"
                      rx="2.5"
                      fill="#172235"
                    />
                  ))}
                  {Array.from({ length: 10 }).map((_, i) => (
                    <rect
                      key={`k3-${i}`}
                      x={98 + i * 28}
                      y={398}
                      width={i === 9 ? "44" : "22"}
                      height="11"
                      rx="2.5"
                      fill={i === 9 ? "#2B6BFF" : "#172235"}
                    />
                  ))}

                  {/* Wireless Mouse */}
                  <rect
                    x="498"
                    y="362"
                    width="46"
                    height="62"
                    rx="23"
                    fill="#0D131F"
                    stroke="#22E5FF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="518.5"
                    y="370"
                    width="5"
                    height="12"
                    rx="2.5"
                    fill="#22E5FF"
                  />
                </svg>
              </div>

              {/* 3 Glass Pill Chips — Responsive row on small mobile (<640px), floating on sm+ */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-0 sm:block">
                <div
                  className="glass !rounded-full sm:absolute sm:top-2 sm:left-0 md:-left-4 px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[var(--text)] shadow-lg"
                  style={{ animation: "chip-float-a 5.5s ease-in-out infinite" }}
                >
                  <Monitor className="h-3.5 w-3.5 text-[var(--cyan)] shrink-0" />
                  <span>1:1 Workstation</span>
                </div>

                <div
                  className="glass !rounded-full sm:absolute sm:top-1/3 sm:right-0 md:-right-4 px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[var(--text)] shadow-lg"
                  style={{ animation: "chip-float-b 6.4s ease-in-out infinite" }}
                >
                  <Award className="h-3.5 w-3.5 text-[var(--cyan)] shrink-0" />
                  <span>RGYCSM Certified</span>
                </div>

                <div
                  className="glass !rounded-full sm:absolute sm:bottom-6 sm:left-6 md:left-10 px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[var(--text)] shadow-lg"
                  style={{ animation: "chip-float-c 6s ease-in-out infinite" }}
                >
                  <Code2 className="h-3.5 w-3.5 text-[var(--cyan)] shrink-0" />
                  <span>Tally · DTP · Python</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
