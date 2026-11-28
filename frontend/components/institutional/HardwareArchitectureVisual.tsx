"use client";

import { useState } from "react";
import { Monitor, Cpu, Keyboard } from "lucide-react";

type RigMode = "WORKSTATION" | "CPU_CORE" | "PERIPHERALS";

/**
 * Art-Directed 3D Desktop Computer Workstation Rig
 * Features:
 * - Complete Desktop Setup: Ultrawide Monitor with live code & terminal telemetry,
 *   Glass-Side-Panel CPU Tower with glowing cooler ring, GPU & RAM DIMMs,
 *   Backlit Mechanical Keyboard, and Precision Wireless Mouse.
 * - Backlit Honeycomb / Isometric Mesh Glow Effects behind the hardware.
 * - Neon-Glow Glassmorphic Radio Buttons in the header & interactive tactile deck.
 */
export function HardwareArchitectureVisual() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [rigMode, setRigMode] = useState<RigMode>("WORKSTATION");
  const [lightingPreset, setLightingPreset] = useState<
    "COBALT" | "CYAN" | "INDIGO"
  >("COBALT");

  const accentMap = {
    COBALT: {
      primary: "#4F6EF7",
      secondary: "#38BDF8",
      glow: "rgba(79, 110, 247, 0.55)",
      soft: "rgba(79, 110, 247, 0.18)",
    },
    CYAN: {
      primary: "#06B6D4",
      secondary: "#60A5FA",
      glow: "rgba(6, 182, 212, 0.55)",
      soft: "rgba(6, 182, 212, 0.18)",
    },
    INDIGO: {
      primary: "#6366F1",
      secondary: "#818CF8",
      glow: "rgba(99, 102, 241, 0.55)",
      soft: "rgba(99, 102, 241, 0.18)",
    },
  };

  const activeAccent = accentMap[lightingPreset];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ok = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!ok) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 4.5).toFixed(2)),
      ry: Number((nx * 5.5).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const radioModes: Array<{
    id: RigMode;
    label: string;
    icon: typeof Monitor;
  }> = [
    { id: "WORKSTATION", label: "01. FULL RIG", icon: Monitor },
    { id: "CPU_CORE", label: "02. CPU & PCB", icon: Cpu },
    { id: "PERIPHERALS", label: "03. KEY & MOUSE", icon: Keyboard },
  ];

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="relative w-full select-none"
      style={{ perspective: "1300px" }}
    >
      {/* Backlit Mesh Ambient Underglow Behind the Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-5 rounded-3xl opacity-45 blur-3xl transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 52% 45%, ${activeAccent.glow}, rgba(15, 23, 42, 0) 72%)`,
        }}
      />

      {/* Main Glassmorphic Anodized Chassis Container */}
      <div
        className="bw-card relative overflow-hidden rounded-2xl shadow-2xl transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
          boxShadow: `0 24px 60px -15px rgba(0, 0, 0, 0.7), 0 0 36px -12px ${activeAccent.glow}`,
        }}
      >
        {/* Top Bar with Neon-Glow Glassmorphic Radio Buttons */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] font-mono"
          style={{
            borderBottom: "1px solid var(--bw-border)",
            backgroundColor: "var(--bw-elevated)",
            color: "var(--bw-text-secondary)",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: activeAccent.primary,
                boxShadow: `0 0 10px 2px ${activeAccent.glow}`,
              }}
            />
            <span className="font-semibold tracking-tight text-xs" style={{ color: "var(--bw-text)" }}>
              BW-LAB // WORKSTATION WB-631
            </span>
          </div>

          {/* Neon-Glow Glassmorphic Radio Button Group */}
          <div
            role="radiogroup"
            aria-label="Workstation view selector"
            className="flex items-center gap-1.5 rounded-full p-1 backdrop-blur-md"
            style={{
              backgroundColor: "rgba(8, 9, 11, 0.55)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            {radioModes.map((tab) => {
              const active = rigMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setRigMode(tab.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-medium transition-all duration-200 cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? activeAccent.soft
                      : "rgba(255, 255, 255, 0.02)",
                    color: active ? "#FFFFFF" : "var(--bw-text-secondary)",
                    border: active
                      ? `1px solid ${activeAccent.primary}`
                      : "1px solid transparent",
                    boxShadow: active
                      ? `0 0 16px -2px ${activeAccent.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.25)`
                      : "none",
                  }}
                >
                  {/* Glowing Radio Indicator Dot */}
                  <span
                    className="h-2 w-2 rounded-full transition-all duration-200"
                    style={{
                      backgroundColor: active
                        ? activeAccent.secondary
                        : "rgba(255, 255, 255, 0.22)",
                      boxShadow: active
                        ? `0 0 8px 1px ${activeAccent.secondary}`
                        : "none",
                    }}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Backlit Mesh Stage with 3D Computer Setup (Desktop Monitor + CPU Tower + Keyboard + Mouse) */}
        <div
          className="relative p-5 sm:p-7 overflow-hidden"
          style={{ backgroundColor: "var(--bw-bg)" }}
        >
          {/* Backlit Technical Mesh & Honeycomb Illumination Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bw-grid-bg opacity-65"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 68% 55% at 50% 48%, ${activeAccent.soft}, transparent 75%)`,
            }}
          />

          {/* Isometric SVG Scene: Desktop Monitor + CPU Tower + Mechanical Keyboard + Mouse */}
          <div className="relative z-10 mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 680 400"
              className="w-full max-w-[640px] h-auto"
              role="img"
              aria-label="3D Desktop Workstation with Widescreen Monitor, Tempered Glass CPU Tower, Backlit Mechanical Keyboard, and Precision Mouse"
            >
              <defs>
                {/* Backlit Mesh Pattern */}
                <pattern
                  id="backlitMesh"
                  width="14"
                  height="14"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 14 0 L 0 0 0 14"
                    fill="none"
                    stroke={activeAccent.primary}
                    strokeWidth="0.45"
                    strokeOpacity="0.28"
                  />
                  <circle
                    cx="7"
                    cy="7"
                    r="0.8"
                    fill={activeAccent.secondary}
                    fillOpacity="0.32"
                  />
                </pattern>

                <radialGradient id="meshBacklight" cx="50%" cy="50%" r="55%">
                  <stop
                    offset="0%"
                    stopColor={activeAccent.primary}
                    stopOpacity="0.42"
                  />
                  <stop
                    offset="55%"
                    stopColor={activeAccent.secondary}
                    stopOpacity="0.14"
                  />
                  <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="deskMat" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#121621" />
                  <stop offset="100%" stopColor="#090B10" />
                </linearGradient>

                <linearGradient
                  id="screenGlass"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#0D1322" />
                  <stop offset="50%" stopColor="#0A0E19" />
                  <stop offset="100%" stopColor="#11192E" />
                </linearGradient>

                <linearGradient
                  id="chassisMetal"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#1E2433" />
                  <stop offset="100%" stopColor="#0D1017" />
                </linearGradient>

                <filter
                  id="neonGlow"
                  x="-30%"
                  y="-30%"
                  width="160%"
                  height="160%"
                >
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Ambient Backlit Mesh Halo Behind Setup */}
              <ellipse
                cx="340"
                cy="195"
                rx="290"
                ry="145"
                fill="url(#meshBacklight)"
              />
              <rect
                x="60"
                y="30"
                width="560"
                height="330"
                rx="18"
                fill="url(#backlitMesh)"
                opacity="0.85"
              />

              {/* =========================================================
                  1. DESK PAD / BACKLIT WORKSTATION SURFACE
                 ========================================================= */}
              <rect
                x="55"
                y="265"
                width="570"
                height="112"
                rx="16"
                fill="url(#deskMat)"
                stroke={activeAccent.primary}
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
              {/* Desk Pad Neon Underglow Strip */}
              <line
                x1="85"
                y1="377"
                x2="595"
                y2="377"
                stroke={activeAccent.secondary}
                strokeWidth="2.5"
                filter="url(#neonGlow)"
                opacity="0.85"
              />

              {/* =========================================================
                  2. ULTRAWIDE DESKTOP MONITOR (CENTER-LEFT)
                 ========================================================= */}
              <g
                opacity={rigMode === "CPU_CORE" ? "0.35" : "1"}
                className="transition-opacity duration-300"
              >
                {/* Monitor Stand Base & Neck */}
                <polygon
                  points="220,268 310,268 326,282 204,282"
                  fill="#1A202E"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />
                <rect
                  x="253"
                  y="226"
                  width="24"
                  height="44"
                  fill="#151924"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                />
                {/* Stand Neon Accent Line */}
                <line
                  x1="265"
                  y1="232"
                  x2="265"
                  y2="265"
                  stroke={activeAccent.primary}
                  strokeWidth="2"
                  filter="url(#neonGlow)"
                />

                {/* Monitor Outer Bezel */}
                <rect
                  x="76"
                  y="44"
                  width="378"
                  height="188"
                  rx="10"
                  fill="#0B0D13"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.5"
                />
                {/* Monitor Inner Display Panel */}
                <rect
                  x="84"
                  y="52"
                  width="362"
                  height="168"
                  rx="6"
                  fill="url(#screenGlass)"
                  stroke={activeAccent.primary}
                  strokeWidth="1"
                  strokeOpacity="0.45"
                />

                {/* Monitor Top OS Status Bar */}
                <rect
                  x="84"
                  y="52"
                  width="362"
                  height="16"
                  fill="rgba(255,255,255,0.04)"
                />
                <circle cx="95" cy="60" r="2.5" fill="#FF5F57" />
                <circle cx="104" cy="60" r="2.5" fill="#FEBC2E" />
                <circle cx="113" cy="60" r="2.5" fill="#28C840" />
                <text
                  x="128"
                  y="63"
                  fill="#9A9DA5"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  BRIGHTWAY-LAB-OS // TERMINAL 1:1 // WB-631
                </text>

                {/* Left Split Window on Monitor: Code / Compiler */}
                <rect
                  x="94"
                  y="76"
                  width="195"
                  height="134"
                  rx="5"
                  fill="rgba(8, 10, 16, 0.85)"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="0.8"
                />
                <text
                  x="104"
                  y="92"
                  fill={activeAccent.secondary}
                  fontSize="8"
                  fontFamily="monospace"
                >
                  $ brightway-lab --verify-node
                </text>
                <text
                  x="104"
                  y="106"
                  fill="#E2E8F0"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  &gt; Workstation: 1:1 Dedicated
                </text>
                <text
                  x="104"
                  y="120"
                  fill="#E2E8F0"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  &gt; Registry: RGYCSM (WB-631)
                </text>
                <text
                  x="104"
                  y="134"
                  fill="#94A3B8"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  &gt; Modules: Tally GST · DTP · Python
                </text>
                {/* Syntax Highlight Bars */}
                <rect
                  x="104"
                  y="148"
                  width="86"
                  height="5"
                  rx="2.5"
                  fill={activeAccent.primary}
                  opacity="0.85"
                />
                <rect
                  x="196"
                  y="148"
                  width="54"
                  height="5"
                  rx="2.5"
                  fill={activeAccent.secondary}
                  opacity="0.65"
                />
                <rect
                  x="104"
                  y="160"
                  width="132"
                  height="5"
                  rx="2.5"
                  fill="rgba(255,255,255,0.18)"
                />
                <rect
                  x="104"
                  y="172"
                  width="104"
                  height="5"
                  rx="2.5"
                  fill="rgba(255,255,255,0.14)"
                />
                <text
                  x="104"
                  y="196"
                  fill="#4ADE80"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  STATUS: LAB TERMINAL READY
                </text>

                {/* Right Split Window on Monitor: Telemetry & Architecture Waveform */}
                <rect
                  x="297"
                  y="76"
                  width="138"
                  height="134"
                  rx="5"
                  fill="rgba(8, 10, 16, 0.85)"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="0.8"
                />
                <text
                  x="307"
                  y="92"
                  fill="#9A9DA5"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  CORE TELEMETRY
                </text>
                {/* Glowing Circular Gauge inside Monitor */}
                <circle
                  cx="366"
                  cy="132"
                  r="26"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="4"
                />
                <circle
                  cx="366"
                  cy="132"
                  r="26"
                  fill="none"
                  stroke={activeAccent.primary}
                  strokeWidth="4"
                  strokeDasharray="122 164"
                  strokeLinecap="round"
                  filter="url(#neonGlow)"
                />
                <text
                  x="366"
                  y="135"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  ISO
                </text>
                <text
                  x="366"
                  y="182"
                  textAnchor="middle"
                  fill={activeAccent.secondary}
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  9001:2015 CERTIFIED
                </text>
                <line
                  x1="312"
                  y1="194"
                  x2="420"
                  y2="194"
                  stroke={activeAccent.primary}
                  strokeWidth="1.5"
                  opacity="0.7"
                />
              </g>

              {/* =========================================================
                  3. DESKTOP CPU TOWER WITH TEMPERED GLASS & BACKLIT MESH (RIGHT)
                 ========================================================= */}
              <g
                opacity={rigMode === "PERIPHERALS" ? "0.4" : "1"}
                className="transition-opacity duration-300"
              >
                {/* CPU Tower Main Front/Side Tempered Glass Panel */}
                <rect
                  x="476"
                  y="40"
                  width="128"
                  height="236"
                  rx="9"
                  fill="url(#chassisMetal)"
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth="1.5"
                />
                {/* CPU Tower Right Mesh Front Bezel (3D Depth Side) */}
                <polygon
                  points="604,44 630,58 630,264 604,274"
                  fill="#0E121B"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.2"
                />
                {/* Front Mesh RGB Vertical Light Bar */}
                <line
                  x1="616"
                  y1="66"
                  x2="616"
                  y2="254"
                  stroke={activeAccent.primary}
                  strokeWidth="3"
                  filter="url(#neonGlow)"
                />
                {/* Power Button LED on Top */}
                <circle
                  cx="616"
                  cy="56"
                  r="2.2"
                  fill={activeAccent.secondary}
                  filter="url(#neonGlow)"
                />

                {/* Tempered Glass Window Cutout Showing Internal PCB & Hardware */}
                <rect
                  x="486"
                  y="52"
                  width="108"
                  height="182"
                  rx="6"
                  fill="#080A10"
                  stroke={activeAccent.primary}
                  strokeWidth="1"
                  strokeOpacity="0.6"
                />
                {/* Internal Backlit Mesh Inside CPU Case */}
                <rect
                  x="486"
                  y="52"
                  width="108"
                  height="182"
                  rx="6"
                  fill="url(#backlitMesh)"
                  opacity="0.9"
                />

                {/* Motherboard Backplate Inside CPU Tower */}
                <rect
                  x="494"
                  y="62"
                  width="92"
                  height="118"
                  rx="4"
                  fill="#101420"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                />

                {/* Liquid AIO CPU Cooler Pump Block with Neon Halo Ring */}
                <circle
                  cx="530"
                  cy="104"
                  r="21"
                  fill="#0B0E17"
                  stroke={activeAccent.primary}
                  strokeWidth="2.5"
                  filter="url(#neonGlow)"
                />
                <circle
                  cx="530"
                  cy="104"
                  r="14"
                  fill="none"
                  stroke={activeAccent.secondary}
                  strokeWidth="1.2"
                  strokeDasharray="6 4"
                />
                <text
                  x="530"
                  y="107"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="7"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  CPU
                </text>

                {/* 4 Glowing DDR5 RAM DIMM Slots Next to CPU Cooler */}
                {[560, 566, 572, 578].map((xPos, idx) => (
                  <line
                    key={xPos}
                    x1={xPos}
                    y1="82"
                    x2={xPos}
                    y2="124"
                    stroke={
                      idx % 2 === 0
                        ? activeAccent.primary
                        : activeAccent.secondary
                    }
                    strokeWidth="2.2"
                    filter="url(#neonGlow)"
                  />
                ))}

                {/* Dedicated Graphics Card (GPU) Brick with Glowing Side Strip */}
                <rect
                  x="492"
                  y="144"
                  width="96"
                  height="28"
                  rx="4"
                  fill="#171C2B"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1"
                />
                <line
                  x1="498"
                  y1="158"
                  x2="582"
                  y2="158"
                  stroke={activeAccent.secondary}
                  strokeWidth="2.5"
                  filter="url(#neonGlow)"
                />
                <text
                  x="502"
                  y="153"
                  fill="#E2E8F0"
                  fontSize="6.5"
                  fontFamily="monospace"
                >
                  RTX WORKSTATION // CUDA
                </text>

                {/* PSU Shroud at Bottom of CPU Case */}
                <rect
                  x="486"
                  y="240"
                  width="108"
                  height="26"
                  rx="4"
                  fill="#121622"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                <text
                  x="540"
                  y="256"
                  textAnchor="middle"
                  fill={activeAccent.secondary}
                  fontSize="7.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  WB-631 // 850W
                </text>
              </g>

              {/* =========================================================
                  4. BACKLIT MECHANICAL KEYBOARD (FOREGROUND CENTER-LEFT)
                 ========================================================= */}
              <g
                opacity={rigMode === "CPU_CORE" ? "0.35" : "1"}
                className="transition-opacity duration-300"
              >
                {/* Keyboard Isometric CNC Aluminum Frame */}
                <polygon
                  points="110,284 420,284 438,354 92,354"
                  fill="#151A26"
                  stroke="rgba(255,255,255,0.26)"
                  strokeWidth="1.4"
                />
                {/* Keyboard Per-Key RGB Backlit Underglow */}
                <polygon
                  points="116,290 414,290 429,348 101,348"
                  fill="#0B0E16"
                  stroke={activeAccent.primary}
                  strokeWidth="1.2"
                  filter="url(#neonGlow)"
                />

                {/* Row 1 Function/Number Keycaps */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const x = 122 + i * 24;
                  const isEsc = i === 0;
                  return (
                    <rect
                      key={`r1-${i}`}
                      x={x}
                      y={296}
                      width="19"
                      height="11"
                      rx="2"
                      fill={isEsc ? activeAccent.primary : "#1C2232"}
                      stroke={
                        isEsc
                          ? activeAccent.secondary
                          : "rgba(255,255,255,0.18)"
                      }
                      strokeWidth="0.8"
                    />
                  );
                })}

                {/* Row 2 QWERTY Keycaps */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const x = 118 + i * 24.5;
                  return (
                    <rect
                      key={`r2-${i}`}
                      x={x}
                      y={311}
                      width="20"
                      height="11"
                      rx="2"
                      fill="#1C2232"
                      stroke="rgba(255,255,255,0.18)"
                      strokeWidth="0.8"
                    />
                  );
                })}

                {/* Row 3 ASDF + Neon Enter Keycap */}
                {Array.from({ length: 11 }).map((_, i) => {
                  const x = 114 + i * 25;
                  const isEnter = i === 10;
                  return (
                    <rect
                      key={`r3-${i}`}
                      x={x}
                      y={326}
                      width={isEnter ? "38" : "20"}
                      height="11"
                      rx="2"
                      fill={isEnter ? activeAccent.primary : "#1C2232"}
                      stroke={
                        isEnter
                          ? activeAccent.secondary
                          : "rgba(255,255,255,0.18)"
                      }
                      strokeWidth="0.8"
                    />
                  );
                })}

                {/* Row 4 Modifier + Glowing Spacebar */}
                <rect
                  x="110"
                  y="339"
                  width="32"
                  height="7"
                  rx="2"
                  fill="#232A3D"
                />
                <rect
                  x="148"
                  y="339"
                  width="32"
                  height="7"
                  rx="2"
                  fill="#232A3D"
                />
                <rect
                  x="186"
                  y="339"
                  width="142"
                  height="7"
                  rx="2.5"
                  fill={activeAccent.primary}
                  opacity="0.9"
                />
                <rect
                  x="334"
                  y="339"
                  width="36"
                  height="7"
                  rx="2"
                  fill="#232A3D"
                />
                <rect
                  x="376"
                  y="339"
                  width="42"
                  height="7"
                  rx="2"
                  fill="#232A3D"
                />
              </g>

              {/* =========================================================
                  5. PRECISION WIRELESS MOUSE WITH NEON SCROLL WHEEL (FOREGROUND RIGHT)
                 ========================================================= */}
              <g
                opacity={rigMode === "CPU_CORE" ? "0.35" : "1"}
                className="transition-opacity duration-300"
              >
                {/* Mouse Pad Zone */}
                <rect
                  x="466"
                  y="286"
                  width="126"
                  height="68"
                  rx="10"
                  fill="rgba(255,255,255,0.02)"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="0.9"
                />
                {/* Ergonomic Mouse Body */}
                <rect
                  x="508"
                  y="293"
                  width="42"
                  height="56"
                  rx="21"
                  fill="#171C28"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.3"
                />
                {/* Left / Right Click Split Line */}
                <line
                  x1="511"
                  y1="314"
                  x2="547"
                  y2="314"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="0.9"
                />
                <line
                  x1="529"
                  y1="293"
                  x2="529"
                  y2="314"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="0.9"
                />
                {/* Neon Scroll Wheel */}
                <rect
                  x="526.5"
                  y="299"
                  width="5"
                  height="11"
                  rx="2.5"
                  fill={activeAccent.secondary}
                  filter="url(#neonGlow)"
                />
                {/* Mouse Rear Palm RGB Underglow Arc */}
                <path
                  d="M 514 341 Q 529 349 544 341"
                  fill="none"
                  stroke={activeAccent.primary}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  filter="url(#neonGlow)"
                />
              </g>
            </svg>
          </div>

          {/* Interactive Backlit Mesh Lighting Preset Radio Bar */}
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <span
              className="font-mono text-[10px] tracking-wider uppercase"
              style={{ color: "var(--bw-text-secondary)" }}
            >
              BACKLIT MESH SPECTRUM
            </span>

            <div
              role="radiogroup"
              aria-label="Backlit mesh lighting spectrum"
              className="flex items-center gap-2"
            >
              {(
                [
                  { id: "COBALT", label: "COBALT 470nm", dot: "#4F6EF7" },
                  { id: "CYAN", label: "ICE CYAN 495nm", dot: "#06B6D4" },
                  { id: "INDIGO", label: "DEEP INDIGO 445nm", dot: "#6366F1" },
                ] as const
              ).map((preset) => {
                const selected = lightingPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setLightingPreset(preset.id)}
                    className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-mono transition-all duration-200 cursor-pointer backdrop-blur-md"
                    style={{
                      backgroundColor: selected
                        ? "rgba(255, 255, 255, 0.09)"
                        : "rgba(255, 255, 255, 0.03)",
                      border: selected
                        ? `1px solid ${preset.dot}`
                        : "1px solid rgba(255, 255, 255, 0.1)",
                      color: selected ? "#FFFFFF" : "var(--bw-text-secondary)",
                      boxShadow: selected
                        ? `0 0 14px -2px ${preset.dot}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`
                        : "none",
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: preset.dot,
                        boxShadow: selected ? `0 0 8px 1px ${preset.dot}` : "none",
                      }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Specification Telemetry Bar */}
        <div
          className="grid grid-cols-3 divide-x text-[11px] font-mono"
          style={{
            borderTop: "1px solid var(--bw-border)",
            backgroundColor: "var(--bw-surface)",
            borderColor: "var(--bw-border)",
          }}
        >
          <div className="px-4 py-3">
            <span
              className="block text-[10px]"
              style={{ color: "var(--bw-text-muted)" }}
            >
              CENTRE REGISTRY
            </span>
            <span
              className="font-semibold"
              style={{ color: "var(--bw-text)" }}
            >
              ASC WB-631
            </span>
          </div>
          <div className="px-4 py-3">
            <span
              className="block text-[10px]"
              style={{ color: "var(--bw-text-muted)" }}
            >
              WORKSTATION RATIO
            </span>
            <span
              className="font-semibold"
              style={{ color: "var(--bw-text)" }}
            >
              1 : 1 DESKTOP RIG
            </span>
          </div>
          <div className="px-4 py-3">
            <span
              className="block text-[10px]"
              style={{ color: "var(--bw-text-muted)" }}
            >
              STANDARD
            </span>
            <span
              className="font-semibold"
              style={{ color: "var(--bw-text)" }}
            >
              ISO 9001:2015
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
