"use client";

import { useState } from "react";
import { Cpu, Terminal, Layers } from "lucide-react";

/**
 * Art-Directed 3D Hardware & Workstation Architectural Composition
 * (`ROLE: Principal UI/UX Designer` Section 4.B & Section 5).
 *
 * Renders an isometric, precision-engineered motherboard & processor die assembly
 * paired with a machined mechanical keyboard matrix and live terminal telemetry.
 * Responds subtly to cursor perspective on fine pointers, and stays completely
 * calm under `prefers-reduced-motion`.
 */
export function HardwareArchitectureVisual() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [activeLayer, setActiveLayer] = useState<
    "WORKSTATION" | "ARCHITECTURE" | "KEYMATRIX"
  >("WORKSTATION");

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ok = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!ok) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 5).toFixed(2)),
      ry: Number((nx * 6).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="relative w-full select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Subtle Controlled Radial Backlight (Single Accent #4F6EF7) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-2xl opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(79, 110, 247, 0.35), transparent 70%)",
        }}
      />

      {/* Main Anodized Chassis Container */}
      <div
        className="bw-card relative overflow-hidden rounded-xl shadow-2xl transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Top Precision Header Bar */}
        <div
          className="flex items-center justify-between px-4 py-3 text-[11px] font-mono"
          style={{
            borderBottom: "1px solid var(--bw-border)",
            backgroundColor: "var(--bw-elevated)",
            color: "var(--bw-text-secondary)",
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--bw-accent)" }}
            />
            <span>BW-LAB // TERMINAL ARCHITECTURE WB-631</span>
          </div>

          {/* Layer Selector */}
          <div className="flex items-center gap-1">
            {(
              [
                { id: "WORKSTATION", label: "01. DIE & PCB", icon: Cpu },
                { id: "KEYMATRIX", label: "02. KEY MATRIX", icon: Terminal },
                { id: "ARCHITECTURE", label: "03. SYSTEM", icon: Layers },
              ] as const
            ).map((tab) => {
              const active = activeLayer === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveLayer(tab.id)}
                  className="px-2 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? "var(--bw-accent-subtle)"
                      : "transparent",
                    color: active
                      ? "var(--bw-text)"
                      : "var(--bw-text-muted)",
                    border: active
                      ? "1px solid rgba(79, 110, 247, 0.35)"
                      : "1px solid transparent",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Isometric Hardware Canvas */}
        <div
          className="relative p-6 sm:p-8 bw-grid-bg"
          style={{ backgroundColor: "var(--bw-bg)" }}
        >
          {activeLayer === "WORKSTATION" && (
            <div className="space-y-6">
              {/* Isometric Motherboard & Processor Die SVG Sculpture */}
              <div className="relative mx-auto flex items-center justify-center py-2">
                <svg
                  viewBox="0 0 560 320"
                  className="w-full max-w-[520px] h-auto"
                  role="img"
                  aria-label="Isometric 3D processor architecture and motherboard trace diagram"
                >
                  <defs>
                    <linearGradient
                      id="pcbBase"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#141822" />
                      <stop offset="100%" stopColor="#0A0C10" />
                    </linearGradient>
                    <linearGradient
                      id="dieSurface"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#232938" />
                      <stop offset="50%" stopColor="#161A24" />
                      <stop offset="100%" stopColor="#0E1017" />
                    </linearGradient>
                    <linearGradient
                      id="accentTrace"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#4F6EF7" stopOpacity="0.15" />
                      <stop offset="50%" stopColor="#4F6EF7" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#4F6EF7" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>

                  {/* Outer Isometric Motherboard Substrate */}
                  <polygon
                    points="280,28 520,148 280,268 40,148"
                    fill="url(#pcbBase)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1.2"
                  />
                  {/* Substrate Thickness Bevel */}
                  <polygon
                    points="40,148 280,268 280,282 40,162"
                    fill="#0B0D13"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                  <polygon
                    points="520,148 280,268 280,282 520,162"
                    fill="#07080C"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />

                  {/* Precision Circuit Bus Traces */}
                  <g
                    stroke="url(#accentTrace)"
                    strokeWidth="1.3"
                    fill="none"
                  >
                    <polyline points="120,128 190,163 230,143" />
                    <polyline points="145,115 205,145 245,125" />
                    <polyline points="440,128 370,163 330,143" />
                    <polyline points="415,115 355,145 315,125" />
                    <polyline points="220,210 260,190 280,200" />
                    <polyline points="340,210 300,190 280,200" />
                    <polyline points="230,78 265,96 280,88" />
                    <polyline points="330,78 295,96 280,88" />
                  </g>

                  {/* Socket Retention Frame (Elevated Layer) */}
                  <polygon
                    points="280,76 416,144 280,212 144,144"
                    fill="#12151E"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1.2"
                  />

                  {/* Central Processor Heatspreader / Silicon Die */}
                  <polygon
                    points="280,94 380,144 280,194 180,144"
                    fill="url(#dieSurface)"
                    stroke="#4F6EF7"
                    strokeWidth="1.4"
                  />
                  {/* Die Side Elevation */}
                  <polygon
                    points="180,144 280,194 280,204 180,154"
                    fill="#121622"
                    stroke="rgba(79,110,247,0.35)"
                    strokeWidth="1"
                  />
                  <polygon
                    points="380,144 280,194 280,204 380,154"
                    fill="#0C0F18"
                    stroke="rgba(79,110,247,0.35)"
                    strokeWidth="1"
                  />

                  {/* Internal Compute Core Grid inside Silicon Die */}
                  <g
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="0.9"
                    fill="rgba(79,110,247,0.12)"
                  >
                    <polygon points="280,110 318,129 280,148 242,129" />
                    <polygon points="236,133 274,152 236,171 198,152" />
                    <polygon points="324,133 362,152 324,171 286,152" />
                    <polygon points="280,155 318,174 280,190 242,174" />
                  </g>

                  {/* VRM & Memory Banks Flanking the Socket */}
                  <g
                    fill="#181C26"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="1"
                  >
                    <polygon points="135,112 165,127 153,133 123,118" />
                    <polygon points="155,102 185,117 173,123 143,108" />
                    <polygon points="425,112 395,127 407,133 437,118" />
                    <polygon points="405,102 375,117 387,123 417,108" />
                  </g>

                  {/* Technical Callout Nodes */}
                  <circle cx="280" cy="144" r="3.5" fill="#4F6EF7" />
                  <circle cx="190" cy="163" r="2.5" fill="#F5F5F5" />
                  <circle cx="370" cy="163" r="2.5" fill="#F5F5F5" />
                </svg>
              </div>

              {/* Lower Machined Keycap Row (Tactile Workstation Detail) */}
              <div className="grid grid-cols-6 gap-2 pt-2">
                {["ESC", "CTRL", "TERM", "EXEC", "LAB", "RET"].map(
                  (keyLabel, i) => (
                    <div
                      key={keyLabel}
                      className="rounded-lg p-2.5 text-center font-mono text-[10px] transition-transform duration-150 hover:translate-y-[1px]"
                      style={{
                        backgroundColor: "var(--bw-elevated)",
                        border: "1px solid var(--bw-border-strong)",
                        boxShadow: "0 3px 0 0 rgba(0,0,0,0.35)",
                        color:
                          i === 3
                            ? "var(--bw-accent)"
                            : "var(--bw-text-secondary)",
                      }}
                    >
                      {keyLabel}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {activeLayer === "KEYMATRIX" && (
            <div className="py-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
                <span>MECHANICAL WORKSTATION LAYOUT // 1:1 LAB TERMINAL</span>
                <span>SWITCH: TACTILE</span>
              </div>
              <div className="space-y-2">
                {[
                  ["ESC", "F1", "F2", "F3", "F4", "F5", "F6", "DEL"],
                  ["TAB", "Q", "W", "E", "R", "T", "Y", "BKSP"],
                  ["CTRL", "A", "S", "D", "F", "G", "H", "ENTER"],
                  ["SHIFT", "Z", "X", "C", "V", "B", "N", "RUN"],
                ].map((row, rIdx) => (
                  <div key={rIdx} className="grid grid-cols-8 gap-1.5">
                    {row.map((k) => {
                      const isAccent = k === "ENTER" || k === "RUN" || k === "ESC";
                      return (
                        <div
                          key={k}
                          className="rounded-md py-2.5 px-1 text-center font-mono text-[10px] font-medium"
                          style={{
                            backgroundColor: isAccent
                              ? "var(--bw-accent-subtle)"
                              : "var(--bw-elevated)",
                            border: isAccent
                              ? "1px solid rgba(79,110,247,0.45)"
                              : "1px solid var(--bw-border-strong)",
                            boxShadow: "0 3px 0 0 rgba(0,0,0,0.32)",
                            color: isAccent
                              ? "var(--bw-text)"
                              : "var(--bw-text-secondary)",
                          }}
                        >
                          {k}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeLayer === "ARCHITECTURE" && (
            <div className="py-3 font-mono text-xs space-y-2.5">
              <div
                className="rounded-lg p-3.5"
                style={{
                  backgroundColor: "var(--bw-elevated)",
                  border: "1px solid var(--bw-border)",
                }}
              >
                <p
                  className="text-[11px] uppercase tracking-wider"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  INSTITUTIONAL NODE
                </p>
                <p
                  className="mt-1 font-semibold"
                  style={{ color: "var(--bw-text)" }}
                >
                  BRIGHTWAY COMPUTER EDUCATION · ASC WB-631
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="rounded-lg p-3.5"
                  style={{
                    backgroundColor: "var(--bw-elevated)",
                    border: "1px solid var(--bw-border)",
                  }}
                >
                  <p
                    className="text-[11px]"
                    style={{ color: "var(--bw-text-muted)" }}
                  >
                    ACCREDITATION
                  </p>
                  <p
                    className="mt-1 font-semibold"
                    style={{ color: "var(--bw-text)" }}
                  >
                    RGYCSM · ISO 9001:2015
                  </p>
                </div>
                <div
                  className="rounded-lg p-3.5"
                  style={{
                    backgroundColor: "var(--bw-elevated)",
                    border: "1px solid var(--bw-border)",
                  }}
                >
                  <p
                    className="text-[11px]"
                    style={{ color: "var(--bw-text-muted)" }}
                  >
                    LAB ALLOCATION
                  </p>
                  <p
                    className="mt-1 font-semibold"
                    style={{ color: "var(--bw-text)" }}
                  >
                    1:1 DEDICATED WORKSTATIONS
                  </p>
                </div>
              </div>
              <div
                className="rounded-lg p-3.5"
                style={{
                  backgroundColor: "var(--bw-elevated)",
                  border: "1px solid var(--bw-border)",
                }}
              >
                <p
                  className="text-[11px]"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  DIGITAL INFRASTRUCTURE
                </p>
                <p
                  className="mt-1 font-semibold"
                  style={{ color: "var(--bw-text)" }}
                >
                  STUDENT PORTAL · RAZORPAY FEE DESK · VERIFIED PDF INVOICES
                </p>
              </div>
            </div>
          )}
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
              TERMINAL RATIO
            </span>
            <span
              className="font-semibold"
              style={{ color: "var(--bw-text)" }}
            >
              1 : 1 PRACTICAL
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
