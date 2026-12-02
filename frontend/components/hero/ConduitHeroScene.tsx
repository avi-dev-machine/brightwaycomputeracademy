"use client";

import { useEffect, useRef } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";
const COS30 = Math.cos(Math.PI / 6); // 0.8660254
const SIN30 = 0.5;

// World-to-screen true isometric projection constants (viewBox 0 0 1000 800)
const SCALE = 27.5;
const ORIGIN_X = 465;
const ORIGIN_Y = 485;

type Pt2 = [number, number];

function iso(x: number, y: number, z: number): Pt2 {
  return [
    ORIGIN_X + (x - y) * COS30 * SCALE,
    ORIGIN_Y + (x + y) * SIN30 * SCALE - z * SCALE,
  ];
}

function fmt(n: number): string {
  return n.toFixed(1);
}

function polyPath(pts: Pt2[]): string {
  if (pts.length === 0) return "";
  let d = `M${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length; i += 1) {
    d += `L${fmt(pts[i][0])} ${fmt(pts[i][1])}`;
  }
  return `${d}Z`;
}

function lineSeg(a: Pt2, b: Pt2): string {
  return `M${fmt(a[0])} ${fmt(a[1])}L${fmt(b[0])} ${fmt(b[1])}`;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {}
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

/**
 * Computes the 3 visible faces (top, left/+y, right/+x) of an axis-aligned box
 * [x0..x1, y0..y1, z0..z1] in true isometric projection where camera looks from (+x, +y, +z).
 */
function boxFaces(
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number
) {
  const p000 = iso(x0, y0, z0);
  const p100 = iso(x1, y0, z0);
  const p110 = iso(x1, y1, z0);
  const p010 = iso(x0, y1, z0);
  const p001 = iso(x0, y0, z1);
  const p101 = iso(x1, y0, z1);
  const p111 = iso(x1, y1, z1);
  const p011 = iso(x0, y1, z1);

  return {
    top: [p001, p101, p111, p011] as Pt2[],
    right: [p100, p110, p111, p101] as Pt2[],
    left: [p010, p110, p111, p011] as Pt2[],
    p000,
    p111,
  };
}

interface KeySpec {
  label: string;
  width: number; // in key units (row total = 14.0)
  char?: string; // single letter for QWERTY matching
}

// Authentic compact staggered QWERTY keyboard layout (14.0 units per row)
const QWERTY_ROWS: KeySpec[][] = [
  [
    { label: "⇥", width: 1.3 },
    { label: "Q", width: 1, char: "Q" },
    { label: "W", width: 1, char: "W" },
    { label: "E", width: 1, char: "E" },
    { label: "R", width: 1, char: "R" },
    { label: "T", width: 1, char: "T" },
    { label: "Y", width: 1, char: "Y" },
    { label: "U", width: 1, char: "U" },
    { label: "I", width: 1, char: "I" },
    { label: "O", width: 1, char: "O" },
    { label: "P", width: 1, char: "P" },
    { label: "[", width: 1 },
    { label: "⌫", width: 1.7 },
  ],
  [
    { label: "⇪", width: 1.6 },
    { label: "A", width: 1, char: "A" },
    { label: "S", width: 1, char: "S" },
    { label: "D", width: 1, char: "D" },
    { label: "F", width: 1, char: "F" },
    { label: "G", width: 1, char: "G" },
    { label: "H", width: 1, char: "H" },
    { label: "J", width: 1, char: "J" },
    { label: "K", width: 1, char: "K" },
    { label: "L", width: 1, char: "L" },
    { label: ";", width: 1 },
    { label: "↵", width: 2.4 },
  ],
  [
    { label: "⇧", width: 2.1 },
    { label: "Z", width: 1, char: "Z" },
    { label: "X", width: 1, char: "X" },
    { label: "C", width: 1, char: "C" },
    { label: "V", width: 1, char: "V" },
    { label: "B", width: 1, char: "B" },
    { label: "N", width: 1, char: "N" },
    { label: "M", width: 1, char: "M" },
    { label: ",", width: 1 },
    { label: ".", width: 1 },
    { label: "⇧", width: 2.9 },
  ],
  [
    { label: "CTRL", width: 1.6 },
    { label: "ALT", width: 1.4 },
    { label: "", width: 6.4 }, // Spacebar
    { label: "ALT", width: 1.4 },
    { label: "FN", width: 1.4 },
    { label: "CTRL", width: 1.8 },
  ],
];

interface KeyDef {
  id: number;
  label: string;
  char?: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  zBase: number;
  cx: number;
  cy: number;
  screenCenter: Pt2;
  depth: number;
  vel: number;
  flash: number;
  topEl: SVGPathElement;
  leftEl: SVGPathElement;
  rightEl: SVGPathElement;
  signalEl: SVGPathElement;
  legendEl: SVGTextElement | null;
}

export interface ConduitOptions {
  intensity?: number;
  theme?: "auto" | "light" | "dark";
  label?: string;
  play?: boolean;
  onRead?: (text: string) => void;
}

export interface ConduitHandle {
  update: (opts: Partial<ConduitOptions>) => void;
  destroy: () => void;
}

const DEFAULT_LABEL =
  "Isometric Brightway computer workstation with QWERTY keyboard spelling BRIGHTWAY onto the display, mouse, and CPU tower.";

const BRAND_WORD = "BRIGHTWAY";

export function conduit(
  container: HTMLElement,
  initialOpts: ConduitOptions = {}
): ConduitHandle {
  let opts: Required<Omit<ConduitOptions, "onRead">> & {
    onRead?: (text: string) => void;
  } = {
    intensity: Math.min(1, Math.max(0, initialOpts.intensity ?? 0.5)),
    theme: initialOpts.theme ?? "auto",
    label: initialOpts.label ?? DEFAULT_LABEL,
    play: initialOpts.play ?? true,
    onRead: initialOpts.onRead,
  };

  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "conduit-root relative w-full select-none outline-none";
  wrapper.style.aspectRatio = "5 / 4";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "group");
  wrapper.setAttribute("aria-label", opts.label);

  const styleEl = document.createElement("style");
  styleEl.textContent = `
    .conduit-root {
      --hairline-plate: #F7F9FD;
      --hairline-hi: #1e2a4a;
      --hairline-edge: color-mix(in srgb, #1e2a4a 80%, #F7F9FD);
      --hairline-mid: color-mix(in srgb, #1e2a4a 50%, #F7F9FD);
      --hairline-lo: color-mix(in srgb, #1e2a4a 20%, #F7F9FD);
      --hairline-stroke: 0.9;
      --conduit-signal: #1a56db;
    }
    .conduit-root[data-conduit-theme="dark"] {
      --hairline-plate: #0B1224;
      --hairline-hi: #E8EEF9;
      --hairline-edge: color-mix(in srgb, #E8EEF9 80%, #0B1224);
      --hairline-mid: color-mix(in srgb, #E8EEF9 50%, #0B1224);
      --hairline-lo: color-mix(in srgb, #E8EEF9 20%, #0B1224);
      --conduit-signal: #3B82F6;
    }
    .conduit-root svg path,
    .conduit-root svg line,
    .conduit-root svg ellipse,
    .conduit-root svg circle {
      vector-effect: non-scaling-stroke;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `;
  wrapper.appendChild(styleEl);

  const liveRegion = document.createElement("span");
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.style.cssText =
    "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;";
  wrapper.appendChild(liveRegion);

  const applyTheme = () => {
    let resolved: "light" | "dark" = "light";
    if (opts.theme === "dark") {
      resolved = "dark";
    } else if (opts.theme === "auto") {
      const darkAncestor = container.closest('.dark,[data-theme="dark"]');
      if (darkAncestor) resolved = "dark";
    }
    wrapper.setAttribute("data-conduit-theme", resolved);
  };
  applyTheme();

  const svg = svgEl("svg", {
    viewBox: "0 0 1000 800",
    width: "100%",
    height: "100%",
    class: "block w-full h-full overflow-visible",
  });
  wrapper.appendChild(svg);
  container.appendChild(wrapper);

  // Permitted radial mask for drafting grid fade
  const defs = svgEl("defs");
  const maskId = `conduit-grid-mask-${Math.random().toString(36).slice(2, 8)}`;
  const gradId = `conduit-grid-grad-${Math.random().toString(36).slice(2, 8)}`;
  const radGrad = svgEl("radialGradient", {
    id: gradId,
    cx: "50%",
    cy: "54%",
    r: "47%",
  });
  radGrad.appendChild(
    svgEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "1" })
  );
  radGrad.appendChild(
    svgEl("stop", {
      offset: "58%",
      "stop-color": "#ffffff",
      "stop-opacity": "0.65",
    })
  );
  radGrad.appendChild(
    svgEl("stop", {
      offset: "100%",
      "stop-color": "#ffffff",
      "stop-opacity": "0",
    })
  );
  defs.appendChild(radGrad);

  const gridMask = svgEl("mask", { id: maskId });
  gridMask.appendChild(
    svgEl("rect", { x: 0, y: 0, width: 1000, height: 800, fill: `url(#${gradId})` })
  );
  defs.appendChild(gridMask);
  svg.appendChild(defs);

  // =========================================================================
  // 1. GROUND: 24 x 24 Isometric Drafting Grid + Architect's Dimension Ticks
  // =========================================================================
  const gridGroup = svgEl("g", { mask: `url(#${maskId})` });
  let gridD = "";
  const gridMin = -12;
  const gridMax = 12;
  for (let i = gridMin; i <= gridMax; i += 1) {
    gridD += lineSeg(iso(i, gridMin, 0), iso(i, gridMax, 0));
    gridD += lineSeg(iso(gridMin, i, 0), iso(gridMax, i, 0));
  }
  gridGroup.appendChild(
    svgEl("path", {
      d: gridD,
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.85",
    })
  );

  let ticksD = "";
  ticksD += lineSeg(iso(-10, 11.4, 0), iso(-10, 12.1, 0));
  ticksD += lineSeg(iso(8, 11.4, 0), iso(8, 12.1, 0));
  ticksD += lineSeg(iso(11.4, -8, 0), iso(12.1, -8, 0));
  gridGroup.appendChild(
    svgEl("path", {
      d: ticksD,
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.9",
    })
  );
  svg.appendChild(gridGroup);

  // =========================================================================
  // 2. WORKSTATION CPU TOWER (Right): Refined Proportions + Intake Grille + Ports + Power Ring
  // =========================================================================
  const towerGroup = svgEl("g");
  const tx0 = 5.4;
  const tx1 = 8.9;
  const ty0 = -9.8;
  const ty1 = -5.4;
  const tz0 = 0.25;
  const tz1 = 9.4;

  for (const [fx, fy] of [
    [tx0 + 0.2, ty1 - 0.7],
    [tx1 - 0.7, ty1 - 0.7],
    [tx1 - 0.7, ty0 + 0.2],
  ]) {
    const foot = boxFaces(fx, fy, 0, fx + 0.5, fy + 0.5, tz0);
    towerGroup.appendChild(
      svgEl("path", {
        d: polyPath(foot.left),
        fill: "var(--hairline-plate)",
        stroke: "var(--hairline-mid)",
        "stroke-width": "0.8",
      })
    );
    towerGroup.appendChild(
      svgEl("path", {
        d: polyPath(foot.right),
        fill: "var(--hairline-plate)",
        stroke: "var(--hairline-mid)",
        "stroke-width": "0.8",
      })
    );
  }

  const tBox = boxFaces(tx0, ty0, tz0, tx1, ty1, tz1);

  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.top),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "1.0",
    })
  );
  towerGroup.appendChild(
    svgEl("path", {
      d: lineSeg(iso(tx1, ty1, tz0), iso(tx1, ty1, tz1)),
      fill: "none",
      stroke: "var(--hairline-hi)",
      "stroke-width": "1.0",
    })
  );

  const bezelInset = 0.28;
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath([
        iso(tx0 + bezelInset, ty1, tz0 + 0.35),
        iso(tx1 - bezelInset, ty1, tz0 + 0.35),
        iso(tx1 - bezelInset, ty1, tz1 - 0.35),
        iso(tx0 + bezelInset, ty1, tz1 - 0.35),
      ]),
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.8",
    })
  );

  let cpuDetailsD = "";
  cpuDetailsD += lineSeg(
    iso(tx0 + bezelInset, ty1, tz1 - 1.55),
    iso(tx1 - bezelInset, ty1, tz1 - 1.55)
  );
  cpuDetailsD += lineSeg(
    iso(tx0 + bezelInset, ty1, tz1 - 2.65),
    iso(tx1 - bezelInset, ty1, tz1 - 2.65)
  );
  cpuDetailsD += lineSeg(iso(tx0 + 0.75, ty1, tz1 - 2.1), iso(tx0 + 1.15, ty1, tz1 - 2.1));
  cpuDetailsD += lineSeg(iso(tx0 + 1.45, ty1, tz1 - 2.1), iso(tx0 + 1.85, ty1, tz1 - 2.1));

  for (let s = 0; s < 6; s += 1) {
    const frac = 0.18 + (s / 5) * 0.64;
    const sx = tx0 + (tx1 - tx0) * frac;
    cpuDetailsD += lineSeg(iso(sx, ty1, tz0 + 0.85), iso(sx, ty1, tz0 + 3.55));
  }

  cpuDetailsD += polyPath([
    iso(tx1, ty0 + 0.55, tz0 + 0.85),
    iso(tx1, ty1 - 0.55, tz0 + 0.85),
    iso(tx1, ty1 - 0.55, tz1 - 0.85),
    iso(tx1, ty0 + 0.55, tz1 - 0.85),
  ]);
  for (let v = 0; v < 4; v += 1) {
    const vy = ty0 + 0.9 + v * 0.85;
    cpuDetailsD += lineSeg(iso(tx0 + 0.6, vy, tz1), iso(tx1 - 0.6, vy, tz1));
  }

  towerGroup.appendChild(
    svgEl("path", {
      d: cpuDetailsD,
      fill: "none",
      stroke: "var(--hairline-mid)",
      "stroke-width": "0.85",
    })
  );

  const ringCenterX = (tx0 + tx1) / 2;
  const ringCenterZ = 5.45;
  const ringRadius = 0.44;
  const buildTowerRingD = (scaleMul: number) => {
    const pts: Pt2[] = [];
    const steps = 24;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const rx = ringCenterX + Math.cos(a) * ringRadius * scaleMul;
      const rz = ringCenterZ + Math.sin(a) * ringRadius * scaleMul;
      pts.push(iso(rx, ty1, rz));
    }
    return polyPath(pts);
  };
  const towerRingEl = svgEl("path", {
    d: buildTowerRingD(1),
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.15",
    opacity: "0.5",
  });
  towerGroup.appendChild(towerRingEl);

  const ledPt = iso(tx1 - 0.85, ty1, tz1 - 2.1);
  const cpuLedEl = svgEl("circle", {
    cx: fmt(ledPt[0]),
    cy: fmt(ledPt[1]),
    r: "2.1",
    fill: "var(--conduit-signal)",
    opacity: "0.65",
  });
  towerGroup.appendChild(cpuLedEl);
  svg.appendChild(towerGroup);

  // =========================================================================
  // 3. DISPLAY / MONITOR (Centre-Back): Clean Logo + Animated "BRIGHTWAY"
  // =========================================================================
  const displayGroup = svgEl("g");

  const sb = boxFaces(-3.6, -6.9, 0, 0.4, -5.0, 0.22);
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(sb.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(sb.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(sb.top),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-mid)",
      "stroke-width": "0.9",
    })
  );

  const stem = boxFaces(-2.05, -6.35, 0.22, -1.15, -5.75, 2.8);
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(stem.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(stem.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );

  const mx0 = -6.9;
  const mx1 = 3.7;
  const myFront = -5.25;
  const mDepth = 0.28;
  const mz0 = 2.4;
  const mz1 = 8.8;
  const tiltShift = -0.35;

  const screenPt = (x: number, yOff: number, z: number): Pt2 => {
    const t = (z - mz0) / (mz1 - mz0);
    return iso(x, myFront + yOff + t * tiltShift, z);
  };

  const fBL = screenPt(mx0, 0, mz0);
  const fBR = screenPt(mx1, 0, mz0);
  const fTR = screenPt(mx1, 0, mz1);
  const fTL = screenPt(mx0, 0, mz1);
  const bBR = screenPt(mx1, -mDepth, mz0);
  const bTR = screenPt(mx1, -mDepth, mz1);
  const bTL = screenPt(mx0, -mDepth, mz1);

  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fBR, bBR, bTR, fTR]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fTL, fTR, bTR, bTL]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fBL, fBR, fTR, fTL]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "1.05",
    })
  );

  const inPadX = 0.32;
  const inPadZ = 0.32;
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([
        screenPt(mx0 + inPadX, 0.01, mz0 + inPadZ),
        screenPt(mx1 - inPadX, 0.01, mz0 + inPadZ),
        screenPt(mx1 - inPadX, 0.01, mz1 - inPadZ),
        screenPt(mx0 + inPadX, 0.01, mz1 - inPadZ),
      ]),
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.8",
    })
  );

  // Screen Center & Exact 2D Affine Matrix for Flush Isometric Brand Display
  const mCx = (mx0 + mx1) / 2;
  const mCz = (mz0 + mz1) / 2;

  const pOrigin = screenPt(mCx, 0.03, mCz - 0.15);
  const pRight = screenPt(mCx + 1, 0.03, mCz - 0.15);
  const pDown = screenPt(mCx, 0.03, mCz - 1.15);
  const ux = (pRight[0] - pOrigin[0]) / SCALE;
  const uy = (pRight[1] - pOrigin[1]) / SCALE;
  const vx = (pDown[0] - pOrigin[0]) / SCALE;
  const vy = (pDown[1] - pOrigin[1]) / SCALE;

  const screenContentGroup = svgEl("g", {
    transform: `matrix(${ux.toFixed(5)} ${uy.toFixed(5)} ${vx.toFixed(5)} ${vy.toFixed(5)} ${fmt(pOrigin[0])} ${fmt(pOrigin[1])})`,
  });

  // Clean Brightway Logo positioned cleanly above "BRIGHTWAY" (no clutter, no rotating diamond)
  const logoEl = svgEl("image", {
    href: "/brightway-logo.png",
    x: "-26",
    y: "-66",
    width: "52",
    height: "44",
    preserveAspectRatio: "xMidYMid meet",
    opacity: "0.95",
  });
  screenContentGroup.appendChild(logoEl);

  // Animated "BRIGHTWAY" headline text flush on screen
  const brandTextEl = svgEl("text", {
    x: "0",
    y: "14",
    "text-anchor": "middle",
    fill: "var(--hairline-hi)",
    "font-family": "var(--font-cormorant), Georgia, serif",
    "font-size": "36",
    "font-weight": "700",
    "letter-spacing": "4.2",
  });
  brandTextEl.textContent = BRAND_WORD;
  screenContentGroup.appendChild(brandTextEl);

  // Animated cobalt underline rule beneath BRIGHTWAY
  const underlineEl = svgEl("line", {
    x1: "-88",
    y1: "25",
    x2: "88",
    y2: "25",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.6",
    pathLength: "1",
    "stroke-dasharray": "1",
    "stroke-dashoffset": "0",
    opacity: "0.9",
  });
  screenContentGroup.appendChild(underlineEl);

  // Subtle academy subtitle below rule
  const subTextEl = svgEl("text", {
    x: "0",
    y: "43",
    "text-anchor": "middle",
    fill: "var(--hairline-mid)",
    "font-family": "var(--font-jetbrains-mono), monospace",
    "font-size": "9.4",
    "font-weight": "600",
    "letter-spacing": "3.4",
    opacity: "0.85",
  });
  subTextEl.textContent = "COMPUTER EDUCATION";
  screenContentGroup.appendChild(subTextEl);

  displayGroup.appendChild(screenContentGroup);
  svg.appendChild(displayGroup);

  // =========================================================================
  // 4. REAL QWERTY KEYBOARD (Foreground, Centre-Left): 15 x 5 x 0.5 Slab + Staggered QWERTY Caps
  // =========================================================================
  const kbGroup = svgEl("g");
  const kx0 = -9.1;
  const kx1 = 5.9;
  const ky0 = -0.2;
  const ky1 = 4.8;
  const kz0 = 0;
  const kz1 = 0.52;
  const kbBox = boxFaces(kx0, ky0, kz0, kx1, ky1, kz1);

  kbGroup.appendChild(
    svgEl("path", {
      d: polyPath(kbBox.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  kbGroup.appendChild(
    svgEl("path", {
      d: polyPath(kbBox.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  kbGroup.appendChild(
    svgEl("path", {
      d: polyPath(kbBox.top),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );

  // Basis vectors for projecting whisper-thin QWERTY legends flat on the keycap top plane (+x right, +y down)
  const kp0 = iso(0, 0, 0);
  const kpX = iso(1, 0, 0);
  const kpY = iso(0, 1, 0);
  const kux = (kpX[0] - kp0[0]) / SCALE;
  const kuy = (kpX[1] - kp0[1]) / SCALE;
  const kvx = (kpY[0] - kp0[0]) / SCALE;
  const kvy = (kpY[1] - kp0[1]) / SCALE;

  const keys: KeyDef[] = [];
  const keyByChar = new Map<string, number>();
  const keyLayer = svgEl("g");
  const keyMarginX = 0.5;
  const keyMarginY = 0.45;
  const keyGap = 0.12;
  const keyHeight = 0.26;
  let keyIdCounter = 0;

  for (let row = 0; row < QWERTY_ROWS.length; row += 1) {
    const rowSpecs = QWERTY_ROWS[row];
    const rowRise = (3 - row) * 0.035;
    let xCursor = kx0 + keyMarginX;

    for (let i = 0; i < rowSpecs.length; i += 1) {
      const spec = rowSpecs[i];
      const x0 = xCursor;
      const x1 = xCursor + spec.width - keyGap;
      const y0 = ky0 + keyMarginY + row * 1.0;
      const y1 = y0 + (1.0 - keyGap);
      const zBase = kz1 + rowRise;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;

      const leftEl = svgEl("path", {
        d: "",
        fill: "var(--hairline-plate)",
        stroke: "var(--hairline-mid)",
        "stroke-width": "0.8",
      });
      const rightEl = svgEl("path", {
        d: "",
        fill: "var(--hairline-plate)",
        stroke: "var(--hairline-mid)",
        "stroke-width": "0.8",
      });
      const topEl = svgEl("path", {
        d: "",
        fill: "var(--hairline-plate)",
        stroke: "var(--hairline-mid)",
        "stroke-width": "0.85",
      });
      const signalEl = svgEl("path", {
        d: "",
        fill: "none",
        stroke: "var(--conduit-signal)",
        "stroke-width": "1.35",
        opacity: "0",
      });

      keyLayer.appendChild(leftEl);
      keyLayer.appendChild(rightEl);
      keyLayer.appendChild(topEl);
      keyLayer.appendChild(signalEl);

      // Render crisp isometric QWERTY letter legends on letter keys
      let legendEl: SVGTextElement | null = null;
      if (spec.char) {
        legendEl = svgEl("text", {
          x: "0",
          y: "3.5",
          "text-anchor": "middle",
          fill: "var(--hairline-mid)",
          "font-family": "var(--font-jetbrains-mono), monospace",
          "font-size": "10.5",
          "font-weight": "700",
        });
        legendEl.textContent = spec.char;
        keyLayer.appendChild(legendEl);
      }

      const keyObj: KeyDef = {
        id: keyIdCounter,
        label: spec.label || "SPACE",
        char: spec.char,
        x0,
        y0,
        x1,
        y1,
        zBase,
        cx,
        cy,
        screenCenter: iso(cx, cy, zBase + keyHeight),
        depth: 0,
        vel: 0,
        flash: 0,
        topEl,
        leftEl,
        rightEl,
        signalEl,
        legendEl,
      };
      keys.push(keyObj);

      if (spec.char) {
        keyByChar.set(spec.char, keyIdCounter);
      }

      keyIdCounter += 1;
      xCursor += spec.width;
    }
  }
  kbGroup.appendChild(keyLayer);
  svg.appendChild(kbGroup);

  const renderKey = (k: KeyDef) => {
    const zTop = k.zBase + keyHeight - k.depth;
    const kf = boxFaces(k.x0, k.y0, k.zBase, k.x1, k.y1, zTop);
    const topD = polyPath(kf.top);
    k.leftEl.setAttribute("d", polyPath(kf.left));
    k.rightEl.setAttribute("d", polyPath(kf.right));
    k.topEl.setAttribute("d", topD);
    k.signalEl.setAttribute("d", topD);
    k.signalEl.setAttribute("opacity", k.flash > 0.01 ? k.flash.toFixed(2) : "0");

    if (k.legendEl) {
      const centerTop = iso(k.cx, k.cy, zTop + 0.01);
      k.legendEl.setAttribute(
        "transform",
        `matrix(${kux.toFixed(5)} ${kuy.toFixed(5)} ${kvx.toFixed(5)} ${kvy.toFixed(5)} ${fmt(centerTop[0])} ${fmt(centerTop[1])})`
      );
      k.legendEl.setAttribute(
        "fill",
        k.flash > 0.2 ? "var(--conduit-signal)" : "var(--hairline-mid)"
      );
    }
  };

  for (const k of keys) renderKey(k);

  // =========================================================================
  // 5. ISOMETRIC MOUSE (Foreground, Right of Keyboard) on Subtle Hairline Pad
  // =========================================================================
  const mouseGroup = svgEl("g");
  mouseGroup.appendChild(
    svgEl("path", {
      d: polyPath([
        iso(6.65, 0.2, 0.01),
        iso(10.1, 0.2, 0.01),
        iso(10.1, 4.45, 0.01),
        iso(6.65, 4.45, 0.01),
      ]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.85",
    })
  );

  const mxA = 7.45;
  const mxB = 9.15;
  const myA = 1.05;
  const myB = 3.65;
  const mzBase = 0.02;
  const mzTop = 0.62;
  const mouseScreenCenter = iso((mxA + mxB) / 2, (myA + myB) / 2, mzTop);

  const mBox = boxFaces(mxA, myA, mzBase, mxB, myB, mzTop);
  mouseGroup.appendChild(
    svgEl("path", {
      d: polyPath(mBox.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  mouseGroup.appendChild(
    svgEl("path", {
      d: polyPath(mBox.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.95",
    })
  );
  mouseGroup.appendChild(
    svgEl("path", {
      d: polyPath(mBox.top),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );

  const mMidX = (mxA + mxB) / 2;
  const mSplitY = myA + 1.05;
  let mouseSeamsD = "";
  mouseSeamsD += lineSeg(iso(mxA, mSplitY, mzTop), iso(mxB, mSplitY, mzTop));
  mouseSeamsD += lineSeg(iso(mMidX, myA, mzTop), iso(mMidX, mSplitY, mzTop));
  mouseGroup.appendChild(
    svgEl("path", {
      d: mouseSeamsD,
      fill: "none",
      stroke: "var(--hairline-mid)",
      "stroke-width": "0.85",
    })
  );

  mouseGroup.appendChild(
    svgEl("path", {
      d: lineSeg(iso(mMidX, myA + 0.32, mzTop + 0.03), iso(mMidX, myA + 0.72, mzTop + 0.03)),
      fill: "none",
      stroke: "var(--conduit-signal)",
      "stroke-width": "1.6",
      opacity: "0.75",
    })
  );

  const mouseSignalEl = svgEl("path", {
    d: polyPath([
      iso(mxA, myA, mzTop),
      iso(mMidX, myA, mzTop),
      iso(mMidX, mSplitY, mzTop),
      iso(mxA, mSplitY, mzTop),
    ]),
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.25",
    opacity: "0",
  });
  mouseGroup.appendChild(mouseSignalEl);
  svg.appendChild(mouseGroup);

  // =========================================================================
  // 6. MOTION: EXACT QWERTY B-R-I-G-H-T-W-A-Y TYPING & POINTER INTERACTION
  // =========================================================================
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let mouseFlash = 0;
  let typedCount = reducedMotion ? BRAND_WORD.length : 0;
  let holdUntil = 0;
  let lastTypeTime = 0;

  let pointerActive = false;
  let hoveredKeyId: number | null = null;
  let focusedKeyId: number | null = null;
  let isVisible = true;
  let rafId = 0;
  let lastFrameTime = performance.now();
  const startTime = lastFrameTime;

  const advanceBrandTyping = (now: number) => {
    if (typedCount < BRAND_WORD.length) {
      typedCount += 1;
      if (typedCount === BRAND_WORD.length) {
        holdUntil = now + 2600;
      }
    } else if (now >= holdUntil) {
      typedCount = 1;
    }
  };

  const triggerKey = (keyIdx: number, now: number, advanceWord = true) => {
    const k = keys[keyIdx % keys.length];
    if (!k) return;
    k.depth = Math.max(k.depth, 0.09);
    k.flash = 1;
    if (advanceWord) {
      advanceBrandTyping(now);
    }
    const labelStr = k.label || String(k.id + 1).padStart(2, "0");
    liveRegion.textContent = `Key ${labelStr}`;
    opts.onRead?.(labelStr);
  };

  const clientToViewBox = (e: PointerEvent): Pt2 => {
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 1000;
    const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 800;
    return [vx, vy];
  };

  const findNearestKey = (pt: Pt2): number | null => {
    let bestId: number | null = null;
    let bestDistSq = 28 * 28;
    for (const k of keys) {
      const dx = k.screenCenter[0] - pt[0];
      const dy = k.screenCenter[1] - pt[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestId = k.id;
      }
    }
    return bestId;
  };

  const isNearMouse = (pt: Pt2): boolean => {
    const dx = mouseScreenCenter[0] - pt[0];
    const dy = mouseScreenCenter[1] - pt[1];
    return dx * dx + dy * dy < 42 * 42;
  };

  const onPointerMove = (e: PointerEvent) => {
    const pt = clientToViewBox(e);
    const nearest = findNearestKey(pt);
    pointerActive = nearest !== null;
    if (nearest !== null && nearest !== hoveredKeyId) {
      hoveredKeyId = nearest;
      triggerKey(nearest, performance.now(), true);
    } else if (nearest === null) {
      hoveredKeyId = null;
      if (isNearMouse(pt) && mouseFlash < 0.2) {
        mouseFlash = 1;
      }
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    const pt = clientToViewBox(e);
    const nearest = findNearestKey(pt);
    if (nearest !== null) {
      pointerActive = true;
      hoveredKeyId = nearest;
      triggerKey(nearest, performance.now(), true);
    } else if (isNearMouse(pt)) {
      mouseFlash = 1;
      advanceBrandTyping(performance.now());
    }
  };

  const onPointerLeave = () => {
    pointerActive = false;
    hoveredKeyId = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const upper = e.key.toUpperCase();
    if (keyByChar.has(upper)) {
      const kid = keyByChar.get(upper)!;
      focusedKeyId = kid;
      triggerKey(kid, performance.now(), true);
      return;
    }
    if (focusedKeyId === null) focusedKeyId = 1;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusedKeyId = (focusedKeyId + 1) % keys.length;
      triggerKey(focusedKeyId, performance.now(), true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusedKeyId = (focusedKeyId - 1 + keys.length) % keys.length;
      triggerKey(focusedKeyId, performance.now(), true);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerKey(focusedKeyId, performance.now(), true);
    }
  };

  const onBlur = () => {
    focusedKeyId = null;
  };

  svg.addEventListener("pointermove", onPointerMove);
  svg.addEventListener("pointerdown", onPointerDown);
  svg.addEventListener("pointerleave", onPointerLeave);
  wrapper.addEventListener("keydown", onKeyDown);
  wrapper.addEventListener("blur", onBlur);

  const tick = (now: number) => {
    if (!isVisible) {
      rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const elapsedSec = (now - startTime) / 1000;

    // 1. CPU Tower calm breathing power ring & LED (6s cycle)
    const breathPhase = (elapsedSec % 6) / 6;
    const breathSine = 0.5 - 0.5 * Math.cos(breathPhase * Math.PI * 2);
    towerRingEl.setAttribute("d", buildTowerRingD(0.97 + breathSine * 0.06));
    towerRingEl.setAttribute("opacity", (0.28 + breathSine * 0.52).toFixed(3));
    cpuLedEl.setAttribute("opacity", (0.35 + breathSine * 0.55).toFixed(3));

    // 2. Press exact QWERTY keys B -> R -> I -> G -> H -> T -> W -> A -> Y
    if (
      opts.play &&
      !reducedMotion &&
      !pointerActive &&
      focusedKeyId === null
    ) {
      if (typedCount < BRAND_WORD.length) {
        if (now - lastTypeTime >= 320) {
          lastTypeTime = now;
          const nextChar = BRAND_WORD[typedCount];
          const targetKeyId = keyByChar.get(nextChar);
          if (targetKeyId !== undefined) {
            triggerKey(targetKeyId, now, true);
          } else {
            advanceBrandTyping(now);
          }
        }
      } else if (now >= holdUntil) {
        typedCount = 0;
        lastTypeTime = now - 100;
      }
    }

    // 3. Render animated "BRIGHTWAY" text + blinking cursor + underline sweep
    const cursorOn = Math.floor(elapsedSec * 2.1) % 2 === 0;
    const visibleWord = BRAND_WORD.slice(0, typedCount);
    const showCursor = !reducedMotion && (typedCount < BRAND_WORD.length || cursorOn);
    brandTextEl.textContent =
      typedCount === 0 ? (cursorOn ? "|" : "") : `${visibleWord}${showCursor ? "|" : ""}`;

    const underlineProgress = typedCount / BRAND_WORD.length;
    underlineEl.setAttribute("stroke-dashoffset", (1 - underlineProgress).toFixed(3));
    subTextEl.setAttribute(
      "opacity",
      typedCount >= BRAND_WORD.length ? "0.85" : (underlineProgress * 0.35).toFixed(2)
    );

    // 4. Critically-damped spring update for QWERTY keys + neighbour dip
    const activeKey = hoveredKeyId !== null ? keys[hoveredKeyId] : null;
    const patchRadius = 1.4 + opts.intensity * 2.2;
    const stiffness = 135;
    const damping = 2 * Math.sqrt(stiffness);

    for (const k of keys) {
      let targetDepth = 0;
      if (activeKey) {
        if (k.id === activeKey.id) {
          targetDepth = 0.09;
        } else {
          const dist = Math.hypot(k.cx - activeKey.cx, k.cy - activeKey.cy);
          if (dist < patchRadius) {
            const falloff = 1 - dist / patchRadius;
            targetDepth = 0.09 * falloff * falloff * (0.35 + opts.intensity * 0.45);
          }
        }
      }

      const force = (targetDepth - k.depth) * stiffness - k.vel * damping;
      k.vel += force * dt;
      k.depth = Math.max(0, k.depth + k.vel * dt);

      if (activeKey && k.id === activeKey.id) {
        k.flash = Math.min(1, k.flash + dt * 5);
      } else if (k.flash > 0) {
        k.flash = Math.max(0, k.flash - dt * 2.2);
      }

      if (k.depth > 0.0005 || Math.abs(k.vel) > 0.0005 || k.flash > 0.005) {
        renderKey(k);
      } else if (k.depth !== 0) {
        k.depth = 0;
        k.vel = 0;
        renderKey(k);
      }
    }

    if (mouseFlash > 0) {
      mouseFlash = Math.max(0, mouseFlash - dt * 2.2);
      mouseSignalEl.setAttribute("opacity", mouseFlash.toFixed(2));
    }

    rafId = requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const nowVis = entries[0]?.isIntersecting ?? true;
      isVisible = nowVis;
      if (isVisible && rafId === 0) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    },
    { threshold: 0.05 }
  );
  observer.observe(wrapper);

  lastTypeTime = performance.now();
  rafId = requestAnimationFrame(tick);

  return {
    update(nextOpts) {
      if (nextOpts.intensity !== undefined) {
        opts.intensity = Math.min(1, Math.max(0, nextOpts.intensity));
      }
      if (nextOpts.theme !== undefined) {
        opts.theme = nextOpts.theme;
        applyTheme();
      }
      if (nextOpts.label !== undefined) {
        opts.label = nextOpts.label;
        wrapper.setAttribute("aria-label", opts.label);
      }
      if (nextOpts.play !== undefined) {
        opts.play = nextOpts.play;
      }
      if (nextOpts.onRead !== undefined) {
        opts.onRead = nextOpts.onRead;
      }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      svg.removeEventListener("pointermove", onPointerMove);
      svg.removeEventListener("pointerdown", onPointerDown);
      svg.removeEventListener("pointerleave", onPointerLeave);
      wrapper.removeEventListener("keydown", onKeyDown);
      wrapper.removeEventListener("blur", onBlur);
      container.innerHTML = "";
    },
  };
}

/**
 * Thin React wrapper `<Conduit />` — sits directly on the hero background with no box or frame.
 */
export function Conduit({
  intensity = 0.5,
  theme = "light",
  label = DEFAULT_LABEL,
  play = true,
  onRead,
  className = "",
}: ConduitOptions & { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<ConduitHandle | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    handleRef.current = conduit(el, { intensity, theme, label, play, onRead });
    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
    };
    // Mount once; live prop changes flow through handle.update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handleRef.current?.update({ intensity, theme, label, play, onRead });
  }, [intensity, theme, label, play, onRead]);

  return (
    <div
      ref={hostRef}
      className={`w-full ${className}`}
      style={{ aspectRatio: "5 / 4" }}
    />
  );
}
