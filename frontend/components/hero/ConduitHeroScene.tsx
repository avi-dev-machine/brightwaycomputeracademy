"use client";

import { useEffect, useRef } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";
const COS30 = Math.cos(Math.PI / 6); // 0.8660254
const SIN30 = 0.5;

// World-to-screen true isometric projection constants (viewBox 0 0 1000 800)
const SCALE = 27.5;
const ORIGIN_X = 465;
const ORIGIN_Y = 485;

type Vec3 = [number, number, number];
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

interface KeyDef {
  id: number;
  row: number;
  col: number;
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
  "Isometric Brightway computer workstation with interactive keyboard, mouse, CPU tower, and animated Brightway display.";

// Practised key sequence synced with typing "BRIGHTWAY"
const TYPING_KEYS = [18, 17, 21, 19, 20, 16, 15, 14, 22];
const BRAND_WORD = "BRIGHTWAY";

const OCT_VERTS: Vec3[] = [
  [0, 0, 0.92],
  [0.74, 0, 0],
  [0, 0.74, 0],
  [-0.74, 0, 0],
  [0, -0.74, 0],
  [0, 0, -0.92],
];

const OCT_FACES: [number, number, number][] = [
  [0, 1, 2],
  [0, 2, 3],
  [0, 3, 4],
  [0, 4, 1],
  [5, 2, 1],
  [5, 3, 2],
  [5, 4, 3],
  [5, 1, 4],
];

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
  const tx1 = 8.9; // 3.5 width
  const ty0 = -9.8;
  const ty1 = -5.4; // 4.4 depth
  const tz0 = 0.25; // lifted on crisp rubber feet
  const tz1 = 9.4;

  // Rubber chassis feet (drawn first in painter's order)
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

  // Front face (+y), Side face (+x), Top face (+z)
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

  // Nearest vertical spine edge in hi
  towerGroup.appendChild(
    svgEl("path", {
      d: lineSeg(iso(tx1, ty1, tz0), iso(tx1, ty1, tz1)),
      fill: "none",
      stroke: "var(--hairline-hi)",
      "stroke-width": "1.0",
    })
  );

  // Front bezel inner architectural frame (+y face)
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

  // Upper drive bay & I/O divider lines on front face
  let cpuDetailsD = "";
  cpuDetailsD += lineSeg(
    iso(tx0 + bezelInset, ty1, tz1 - 1.55),
    iso(tx1 - bezelInset, ty1, tz1 - 1.55)
  );
  cpuDetailsD += lineSeg(
    iso(tx0 + bezelInset, ty1, tz1 - 2.65),
    iso(tx1 - bezelInset, ty1, tz1 - 2.65)
  );
  // Two crisp USB-C / USB-A micro ports
  cpuDetailsD += lineSeg(iso(tx0 + 0.75, ty1, tz1 - 2.1), iso(tx0 + 1.15, ty1, tz1 - 2.1));
  cpuDetailsD += lineSeg(iso(tx0 + 1.45, ty1, tz1 - 2.1), iso(tx0 + 1.85, ty1, tz1 - 2.1));

  // Lower vertical intake ventilation grille (6 crisp hairline slats)
  for (let s = 0; s < 6; s += 1) {
    const frac = 0.18 + (s / 5) * 0.64;
    const sx = tx0 + (tx1 - tx0) * frac;
    cpuDetailsD += lineSeg(iso(sx, ty1, tz0 + 0.85), iso(sx, ty1, tz0 + 3.55));
  }

  // Side panel architectural window seam + subtle top exhaust louvers (+x face)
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

  // Calm breathing cobalt power ring at upper-mid front panel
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

  // Tiny cobalt status LED beside ports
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
  // 3. DISPLAY / MONITOR (Centre-Back): L-Stand + 10.6 x 6.4 x 0.28 Slab + "BRIGHTWAY" Screen
  // =========================================================================
  const displayGroup = svgEl("g");

  // Stand base plate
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

  // Stand stem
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

  // Monitor screen slab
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

  // Subtle inner hairline display frame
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

  // Screen Center & Isometric Affine Matrix for flush "BRIGHTWAY" typography
  const mCx = (mx0 + mx1) / 2;
  const mCz = (mz0 + mz1) / 2;

  // Compact rotating octahedron emblem positioned gracefully in upper half of screen
  const octCx = mCx;
  const octCz = mCz + 1.25;
  const compassRadius = 1.22;
  const compassPts: Pt2[] = [];
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    compassPts.push(
      screenPt(
        octCx + Math.cos(a) * compassRadius,
        0.02,
        octCz + Math.sin(a) * compassRadius
      )
    );
  }
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(compassPts),
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.8",
    })
  );

  const ringArcEl = svgEl("path", {
    d: "",
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.35",
    opacity: "0",
  });
  displayGroup.appendChild(ringArcEl);

  const octGroup = svgEl("g");
  const octFaceEls: SVGPathElement[] = [];
  for (let i = 0; i < OCT_FACES.length; i += 1) {
    const fEl = svgEl("path", {
      d: "",
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.9",
    });
    octGroup.appendChild(fEl);
    octFaceEls.push(fEl);
  }
  displayGroup.appendChild(octGroup);

  // Compute exact 2D affine matrix mapping screen-local (u, v) -> SVG (X, Y)
  // u = +1 unit right along screen x; v = +1 unit down along screen -z
  const pOrigin = screenPt(mCx, 0.03, mCz - 0.95);
  const pRight = screenPt(mCx + 1, 0.03, mCz - 0.95);
  const pDown = screenPt(mCx, 0.03, mCz - 1.95);
  const ux = (pRight[0] - pOrigin[0]) / SCALE;
  const uy = (pRight[1] - pOrigin[1]) / SCALE;
  const vx = (pDown[0] - pOrigin[0]) / SCALE;
  const vy = (pDown[1] - pOrigin[1]) / SCALE;

  const screenTextGroup = svgEl("g", {
    transform: `matrix(${ux.toFixed(5)} ${uy.toFixed(5)} ${vx.toFixed(5)} ${vy.toFixed(5)} ${fmt(pOrigin[0])} ${fmt(pOrigin[1])})`,
  });

  // Animated "BRIGHTWAY" headline text flush on screen
  const brandTextEl = svgEl("text", {
    x: "0",
    y: "0",
    "text-anchor": "middle",
    fill: "var(--hairline-hi)",
    "font-family": "var(--font-cormorant), Georgia, serif",
    "font-size": "34",
    "font-weight": "700",
    "letter-spacing": "4.2",
  });
  brandTextEl.textContent = BRAND_WORD;
  screenTextGroup.appendChild(brandTextEl);

  // Animated cobalt underline rule beneath BRIGHTWAY
  const underlineEl = svgEl("line", {
    x1: "-86",
    y1: "11",
    x2: "86",
    y2: "11",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.6",
    pathLength: "1",
    "stroke-dasharray": "1",
    "stroke-dashoffset": "0",
    opacity: "0.9",
  });
  screenTextGroup.appendChild(underlineEl);

  // Subtle academy subtitle below rule
  const subTextEl = svgEl("text", {
    x: "0",
    y: "28",
    "text-anchor": "middle",
    fill: "var(--hairline-mid)",
    "font-family": "var(--font-jetbrains-mono), monospace",
    "font-size": "9.2",
    "font-weight": "600",
    "letter-spacing": "3.4",
    opacity: "0.85",
  });
  subTextEl.textContent = "COMPUTER ACADEMY";
  screenTextGroup.appendChild(subTextEl);

  displayGroup.appendChild(screenTextGroup);
  svg.appendChild(displayGroup);

  // =========================================================================
  // 4. KEYBOARD (Foreground, Centre-Left): 15 x 5 x 0.5 Slab + 14 x 4 Keycaps + Spacebar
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

  const keys: KeyDef[] = [];
  const keyLayer = svgEl("g");
  const keyMarginX = 0.55;
  const keyMarginY = 0.45;
  const keyPitch = 1.0;
  const keySize = 0.88;
  const keyHeight = 0.26;
  let keyIdCounter = 0;

  for (let row = 0; row < 4; row += 1) {
    const rowRise = (3 - row) * 0.035;
    let col = 0;
    while (col < 14) {
      const span = row === 3 && col === 4 ? 6 : 1;
      const x0 = kx0 + keyMarginX + col * keyPitch;
      const x1 = x0 + span * keyPitch - (keyPitch - keySize);
      const y0 = ky0 + keyMarginY + row * keyPitch;
      const y1 = y0 + keySize;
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
        "stroke-width": "1.25",
        opacity: "0",
      });

      keyLayer.appendChild(leftEl);
      keyLayer.appendChild(rightEl);
      keyLayer.appendChild(topEl);
      keyLayer.appendChild(signalEl);

      keys.push({
        id: keyIdCounter,
        row,
        col,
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
      });

      keyIdCounter += 1;
      col += span;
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
  };

  for (const k of keys) renderKey(k);

  // =========================================================================
  // 5. ISOMETRIC MOUSE (Foreground, Right of Keyboard) on Subtle Hairline Pad
  // =========================================================================
  const mouseGroup = svgEl("g");
  // Hairline mouse pad outline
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
  const mxB = 9.15; // 1.7 wide
  const myA = 1.05;
  const myB = 3.65; // 2.6 long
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

  // Left/Right button seam + horizontal split + scroll wheel ridge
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

  // Subtle cobalt scroll wheel indicator
  const wheelEl = svgEl("path", {
    d: lineSeg(iso(mMidX, myA + 0.32, mzTop + 0.03), iso(mMidX, myA + 0.72, mzTop + 0.03)),
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.6",
    opacity: "0.75",
  });
  mouseGroup.appendChild(wheelEl);

  // Interactive left-button cobalt highlight on mouse click/hover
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
  // 6. MOTION, "BRIGHTWAY" TYPING ANIMATION, OCTAHEDRON & INTERACTION
  // =========================================================================
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let octAngle = 0.45;
  let octFlash = 0;
  let octWaveProgress = 1;
  let ringArcProgress = 1;
  let mouseFlash = 0;

  // Screen text typing state ("BRIGHTWAY")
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

  const triggerScreenPulse = () => {
    octFlash = Math.min(1, octFlash + 0.85);
    octWaveProgress = 0;
    ringArcProgress = 0;
  };

  const advanceBrandTyping = (now: number) => {
    if (typedCount < BRAND_WORD.length) {
      typedCount += 1;
      if (typedCount === BRAND_WORD.length) {
        holdUntil = now + 2800;
      }
    } else if (now >= holdUntil) {
      typedCount = 1;
    }
    triggerScreenPulse();
  };

  const triggerKey = (keyIdx: number, now: number) => {
    const k = keys[keyIdx % keys.length];
    if (!k) return;
    k.depth = Math.max(k.depth, 0.085);
    k.flash = 1;
    advanceBrandTyping(now);
    const labelStr = String(k.id + 1).padStart(2, "0");
    liveRegion.textContent = `Key ${labelStr}`;
    opts.onRead?.(labelStr);
  };

  const renderOctahedron = (angle: number, flashAmt: number, waveProg: number) => {
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const tiltX = 0.24;
    const cosT = Math.cos(tiltX);
    const sinT = Math.sin(tiltX);

    const rotated: Vec3[] = OCT_VERTS.map(([vx, vy, vz]) => {
      const rx = vx * cosA - vy * sinA;
      const ry = vx * sinA + vy * cosA;
      const py = ry * cosT - vz * sinT;
      const pz = ry * sinT + vz * cosT;
      return [rx, py, pz];
    });

    const faceOrder = OCT_FACES.map((face, idx) => {
      const avgDepth =
        (rotated[face[0]][1] + rotated[face[1]][1] + rotated[face[2]][1]) / 3;
      const avgZ =
        (rotated[face[0]][2] + rotated[face[1]][2] + rotated[face[2]][2]) / 3;
      return { face, idx, avgDepth, avgZ };
    }).sort((a, b) => a.avgDepth - b.avgDepth);

    for (let i = 0; i < faceOrder.length; i += 1) {
      const { face, avgZ } = faceOrder[i];
      const fEl = octFaceEls[i];
      const pts: Pt2[] = face.map((vi) => {
        const [rx, , pz] = rotated[vi];
        return screenPt(octCx + rx, 0.04, octCz + pz);
      });
      fEl.setAttribute("d", polyPath(pts));

      const normHeight = (avgZ + 0.92) / 1.84;
      const waveBand =
        flashAmt > 0.02
          ? Math.max(0, 1 - Math.abs(normHeight - waveProg) * 2.2) * flashAmt
          : 0;

      if (waveBand > 0.14) {
        fEl.setAttribute("stroke", "var(--conduit-signal)");
        fEl.setAttribute("stroke-width", (0.9 + waveBand * 0.65).toFixed(2));
      } else {
        fEl.setAttribute("stroke", "var(--hairline-hi)");
        fEl.setAttribute("stroke-width", "0.9");
      }
    }

    if (ringArcProgress < 1 && flashAmt > 0.02) {
      const startA = -Math.PI * 0.5 + ringArcProgress * 1.1;
      const endA = startA + 0.65;
      let arcD = "";
      const steps = 12;
      for (let s = 0; s <= steps; s += 1) {
        const a = startA + ((endA - startA) * s) / steps;
        const pt = screenPt(
          octCx + Math.cos(a) * compassRadius,
          0.03,
          octCz + Math.sin(a) * compassRadius
        );
        arcD += `${s === 0 ? "M" : "L"}${fmt(pt[0])} ${fmt(pt[1])}`;
      }
      ringArcEl.setAttribute("d", arcD);
      ringArcEl.setAttribute("opacity", (flashAmt * (1 - ringArcProgress)).toFixed(2));
    } else {
      ringArcEl.setAttribute("opacity", "0");
    }
  };

  renderOctahedron(octAngle, 0, 1);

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
      triggerKey(nearest, performance.now());
    } else if (nearest === null) {
      hoveredKeyId = null;
      if (isNearMouse(pt) && mouseFlash < 0.2) {
        mouseFlash = 1;
        triggerScreenPulse();
      }
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    const pt = clientToViewBox(e);
    const nearest = findNearestKey(pt);
    if (nearest !== null) {
      pointerActive = true;
      hoveredKeyId = nearest;
      triggerKey(nearest, performance.now());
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
    if (focusedKeyId === null) focusedKeyId = 16;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusedKeyId = (focusedKeyId + 1) % keys.length;
      triggerKey(focusedKeyId, performance.now());
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusedKeyId = (focusedKeyId - 1 + keys.length) % keys.length;
      triggerKey(focusedKeyId, performance.now());
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      focusedKeyId = Math.min(keys.length - 1, focusedKeyId + 14);
      triggerKey(focusedKeyId, performance.now());
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusedKeyId = Math.max(0, focusedKeyId - 14);
      triggerKey(focusedKeyId, performance.now());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerKey(focusedKeyId, performance.now());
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

  // Main shared animation loop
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

    // 2. Smooth idle typing of "BRIGHTWAY" synced with practised keystrokes
    if (
      opts.play &&
      !reducedMotion &&
      !pointerActive &&
      focusedKeyId === null
    ) {
      if (typedCount < BRAND_WORD.length) {
        if (now - lastTypeTime >= 260) {
          lastTypeTime = now;
          const keyToPress = TYPING_KEYS[typedCount % TYPING_KEYS.length];
          triggerKey(keyToPress, now);
        }
      } else if (now >= holdUntil) {
        // Gently reset to re-type "BRIGHTWAY"
        typedCount = 0;
        lastTypeTime = now - 80;
      }
    }

    // 3. Render animated "BRIGHTWAY" text + subtle blinking cursor + underline sweep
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

    // 4. Critically-damped spring update for keys + neighbour dip
    const activeKey = hoveredKeyId !== null ? keys[hoveredKeyId] : null;
    const patchRadius = 1.4 + opts.intensity * 2.2;
    const stiffness = 135;
    const damping = 2 * Math.sqrt(stiffness);

    for (const k of keys) {
      let targetDepth = 0;
      if (activeKey) {
        if (k.id === activeKey.id) {
          targetDepth = 0.085;
        } else {
          const dist = Math.hypot(k.cx - activeKey.cx, k.cy - activeKey.cy);
          if (dist < patchRadius) {
            const falloff = 1 - dist / patchRadius;
            targetDepth = 0.085 * falloff * falloff * (0.35 + opts.intensity * 0.45);
          }
        }
      }

      const force = (targetDepth - k.depth) * stiffness - k.vel * damping;
      k.vel += force * dt;
      k.depth = Math.max(0, k.depth + k.vel * dt);

      if (activeKey && k.id === activeKey.id) {
        k.flash = Math.min(1, k.flash + dt * 5);
      } else if (k.flash > 0) {
        k.flash = Math.max(0, k.flash - dt * 2.4);
      }

      if (k.depth > 0.0005 || Math.abs(k.vel) > 0.0005 || k.flash > 0.005) {
        renderKey(k);
      } else if (k.depth !== 0) {
        k.depth = 0;
        k.vel = 0;
        renderKey(k);
      }
    }

    // Mouse left-click cobalt highlight decay
    if (mouseFlash > 0) {
      mouseFlash = Math.max(0, mouseFlash - dt * 2.2);
      mouseSignalEl.setAttribute("opacity", mouseFlash.toFixed(2));
    }

    // 5. Octahedron slow rotation (1 turn per 24s) + subtle cobalt pulse wave
    if (!reducedMotion) {
      octAngle += (Math.PI * 2 * dt) / 24;
    }
    if (octFlash > 0.005 || octWaveProgress < 1) {
      octWaveProgress = Math.min(1, octWaveProgress + dt / 0.6);
      ringArcProgress = Math.min(1, ringArcProgress + dt / 0.65);
      octFlash = Math.max(0, octFlash - dt * 1.45);
    }
    renderOctahedron(octAngle, octFlash, octWaveProgress);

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
