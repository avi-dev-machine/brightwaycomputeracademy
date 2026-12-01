"use client";

import { useEffect, useRef } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";
const COS30 = Math.cos(Math.PI / 6); // 0.8660254
const SIN30 = 0.5;

// World-to-screen isometric projection constants (viewBox 0 0 1000 800)
const SCALE = 28.5;
const ORIGIN_X = 485;
const ORIGIN_Y = 475;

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
    // Faces visible from (+x, +y, +z)
    top: [p001, p101, p111, p011] as Pt2[],
    right: [p100, p110, p111, p101] as Pt2[], // +x face (faces lower-right)
    left: [p010, p110, p111, p011] as Pt2[], // +y face (faces lower-left)
    // Silhouette / tone edge lists
    hiEdges: [
      [p001, p101],
      [p001, p011],
      [p110, p111],
    ] as [Pt2, Pt2][],
    edgeEdges: [
      [p100, p101],
      [p010, p011],
      [p100, p110],
      [p010, p110],
    ] as [Pt2, Pt2][],
    midEdges: [
      [p101, p111],
      [p011, p111],
    ] as [Pt2, Pt2][],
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
  // Spring state
  depth: number;
  vel: number;
  flash: number;
  // DOM elements
  topEl: SVGPathElement;
  leftEl: SVGPathElement;
  rightEl: SVGPathElement;
  signalEl: SVGPathElement;
}

interface Pulse {
  startTime: number;
  el: SVGPathElement;
  arrived: boolean;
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
  "A keyboard whose keystrokes run along a line into a turning geometric form.";

// Practised 10-key phrase (calm, intentional rhythm across the board)
const PRACTISED_PHRASE = [16, 20, 31, 24, 38, 18, 27, 45, 22, 56];

const OCT_VERTS: Vec3[] = [
  [0, 0, 1.38], // 0: top
  [1.08, 0, 0], // 1: +u
  [0, 1.08, 0], // 2: +v
  [-1.08, 0, 0], // 3: -u
  [0, -1.08, 0], // 4: -v
  [0, 0, -1.38], // 5: bottom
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

  // Scoped Hairline CSS custom properties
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
    r: "46%",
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
  // 1. GROUND: 24 x 24 Isometric Drafting Grid + 3 subtle dimension ticks
  // =========================================================================
  const gridGroup = svgEl("g", { mask: `url(#${maskId})` });
  let gridD = "";
  const gridMin = -12;
  const gridMax = 12;
  for (let i = gridMin; i <= gridMax; i += 1) {
    gridD += lineSeg(iso(i, gridMin, 0), iso(i, gridMax, 0));
    gridD += lineSeg(iso(gridMin, i, 0), iso(gridMax, i, 0));
  }
  const gridPath = svgEl("path", {
    d: gridD,
    fill: "none",
    stroke: "var(--hairline-lo)",
    "stroke-width": "0.85",
  });
  gridGroup.appendChild(gridPath);

  // Architect's tiny dimension ticks at grid perimeter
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
  // 2. TOWER (Right, behind monitor): Prism 3 x 3 x 11 + 3 slits + breathing ring
  // =========================================================================
  const towerGroup = svgEl("g");
  const tx0 = 5.4;
  const tx1 = 8.4;
  const ty0 = -9.6;
  const ty1 = -6.6;
  const tz0 = 0;
  const tz1 = 11.0;
  const tBox = boxFaces(tx0, ty0, tz0, tx1, ty1, tz1);

  // Plate-filled faces (occlude grid behind)
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.left),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.right),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  towerGroup.appendChild(
    svgEl("path", {
      d: polyPath(tBox.top),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );

  // Nearest vertical edge in hi
  towerGroup.appendChild(
    svgEl("path", {
      d: lineSeg(iso(tx1, ty1, tz0), iso(tx1, ty1, tz1)),
      fill: "none",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );

  // 3 vertical hairline slits near top of front-facing (+y) face in mid
  let slitsD = "";
  for (const frac of [0.28, 0.5, 0.72]) {
    const sx = tx0 + (tx1 - tx0) * frac;
    slitsD += lineSeg(iso(sx, ty1, tz1 - 2.35), iso(sx, ty1, tz1 - 0.75));
  }
  towerGroup.appendChild(
    svgEl("path", {
      d: slitsD,
      fill: "none",
      stroke: "var(--hairline-mid)",
      "stroke-width": "0.85",
    })
  );

  // Breathing cobalt ring at mid-height on front-facing (+y) face
  const ringCenterX = (tx0 + tx1) / 2;
  const ringCenterZ = 5.4;
  const ringRadius = 0.62;
  const buildTowerRingD = (scaleMul: number) => {
    const pts: Pt2[] = [];
    const steps = 28;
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
    "stroke-width": "1.1",
    opacity: "0.45",
  });
  towerGroup.appendChild(towerRingEl);
  svg.appendChild(towerGroup);

  // =========================================================================
  // 3. CONDUIT LINE (Ground -> Monitor Stand Rear Edge -> Screen)
  // =========================================================================
  const conduitGroup = svgEl("g");
  const kbRearCenter: Vec3 = [-1.4, -0.3, 0.02];
  const turnPt: Vec3 = [-1.4, -4.6, 0.02];
  const standBaseRear: Vec3 = [-1.4, -6.2, 0.02];
  const standTopRear: Vec3 = [-1.4, -6.2, 2.75];

  const conduitPts: Pt2[] = [
    iso(...kbRearCenter),
    iso(...turnPt),
    iso(...standBaseRear),
    iso(...standTopRear),
  ];
  const conduitD = conduitPts
    .map((pt, i) => `${i === 0 ? "M" : "L"}${fmt(pt[0])} ${fmt(pt[1])}`)
    .join("");

  const conduitBaseEl = svgEl("path", {
    d: conduitD,
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "0.85",
    opacity: "0.32",
    pathLength: "1",
  });
  conduitGroup.appendChild(conduitBaseEl);

  const pulseLayer = svgEl("g");
  conduitGroup.appendChild(pulseLayer);
  svg.appendChild(conduitGroup);

  // =========================================================================
  // 4. DISPLAY / MONITOR (Centre-Back): Minimal L-Stand + 10 x 6.2 x 0.25 Slab
  // =========================================================================
  const displayGroup = svgEl("g");

  // 4a. Stand base plate
  const sb = boxFaces(-3.3, -6.7, 0, 0.5, -4.9, 0.22);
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

  // 4b. Stand vertical stem
  const stem = boxFaces(-1.85, -6.2, 0.22, -0.95, -5.65, 2.8);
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

  // 4c. Screen slab (10 wide along x, 6.2 tall along z, 0.25 deep along y, subtle 5° rear tilt)
  const mx0 = -6.4;
  const mx1 = 3.6;
  const myFront = -5.15;
  const mDepth = 0.28;
  const mz0 = 2.45;
  const mz1 = 8.65;
  const tiltShift = -0.35; // subtle backward tilt at top edge

  const screenPt = (x: number, yOff: number, z: number): Pt2 => {
    const t = (z - mz0) / (mz1 - mz0);
    return iso(x, myFront + yOff + t * tiltShift, z);
  };

  // Back/side/top slab faces
  const fBL = screenPt(mx0, 0, mz0);
  const fBR = screenPt(mx1, 0, mz0);
  const fTR = screenPt(mx1, 0, mz1);
  const fTL = screenPt(mx0, 0, mz1);
  const bBR = screenPt(mx1, -mDepth, mz0);
  const bTR = screenPt(mx1, -mDepth, mz1);
  const bTL = screenPt(mx0, -mDepth, mz1);

  // Right thickness edge
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fBR, bBR, bTR, fTR]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-edge)",
      "stroke-width": "0.9",
    })
  );
  // Top thickness edge
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fTL, fTR, bTR, bTL]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    })
  );
  // Front display plate (no bezel — screen IS the face)
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath([fBL, fBR, fTR, fTL]),
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "1.0",
    })
  );

  // Compass ring on the screen plane (radius 2.05)
  const mCx = (mx0 + mx1) / 2;
  const mCz = (mz0 + mz1) / 2;
  const compassRadius = 2.05;
  const compassPts: Pt2[] = [];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    compassPts.push(
      screenPt(mCx + Math.cos(a) * compassRadius, 0.02, mCz + Math.sin(a) * compassRadius)
    );
  }
  displayGroup.appendChild(
    svgEl("path", {
      d: polyPath(compassPts),
      fill: "none",
      stroke: "var(--hairline-lo)",
      "stroke-width": "0.85",
    })
  );

  // Compass ring cobalt arrival arc
  const ringArcEl = svgEl("path", {
    d: "",
    fill: "none",
    stroke: "var(--conduit-signal)",
    "stroke-width": "1.35",
    opacity: "0",
  });
  displayGroup.appendChild(ringArcEl);

  // Rotating plate-filled octahedron (8 faces sorted back-to-front per frame)
  const octGroup = svgEl("g");
  const octFaceEls: SVGPathElement[] = [];
  for (let i = 0; i < OCT_FACES.length; i += 1) {
    const fEl = svgEl("path", {
      d: "",
      fill: "var(--hairline-plate)",
      stroke: "var(--hairline-hi)",
      "stroke-width": "0.95",
    });
    octGroup.appendChild(fEl);
    octFaceEls.push(fEl);
  }
  displayGroup.appendChild(octGroup);
  svg.appendChild(displayGroup);

  // =========================================================================
  // 5. KEYBOARD (Foreground, Centre-Left): 15 x 5 x 0.5 Slab + 14 x 4 Keycaps + Spacebar
  // =========================================================================
  const kbGroup = svgEl("g");
  const kx0 = -8.6;
  const kx1 = 6.4;
  const ky0 = -0.3;
  const ky1 = 4.7;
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

  // Build keys in strict back-to-front painter's order (row 0..3 -> y increases, col 0..13 -> x increases)
  const keys: KeyDef[] = [];
  const keyLayer = svgEl("g");
  const keyMarginX = 0.55;
  const keyMarginY = 0.45;
  const keyPitch = 1.0;
  const keySize = 0.88;
  const keyHeight = 0.26;
  let keyIdCounter = 0;

  // 4 rows: rows 0..2 have 14 keys; row 3 has left keys (0..3), long spacebar (4..9), right keys (10..13)
  for (let row = 0; row < 4; row += 1) {
    // Subtle rear rise for tactile ergonomics
    const rowRise = (3 - row) * 0.035;
    let col = 0;
    while (col < 14) {
      let span = 1;
      if (row === 3 && col === 4) {
        span = 6; // Spacebar
      }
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

  // Initial static frame render
  for (const k of keys) renderKey(k);

  // =========================================================================
  // 6. MOTION, PULSES, OCTAHEDRON & INTERACTION
  // =========================================================================
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pulses: Pulse[] = [];
  let octAngle = 0.45;
  let octFlash = 0; // 0..1 intensity when sparks arrive
  let octWaveProgress = 1; // 0 -> 1 bottom-to-top sweep
  let ringArcProgress = 1;

  let pointerActive = false;
  let hoveredKeyId: number | null = null;
  let focusedKeyId: number | null = null;
  let phraseIndex = 0;
  let lastAutoKeyTime = 0;
  let isVisible = true;
  let rafId = 0;
  let lastFrameTime = performance.now();
  const startTime = lastFrameTime;

  const spawnPulse = (now: number) => {
    const pEl = svgEl("path", {
      d: conduitD,
      fill: "none",
      stroke: "var(--conduit-signal)",
      "stroke-width": "1.6",
      pathLength: "1",
      "stroke-dasharray": "0.08 1.2",
      "stroke-dashoffset": "0.08",
      opacity: "0.95",
    });
    pulseLayer.appendChild(pEl);
    pulses.push({ startTime: now, el: pEl, arrived: false });
  };

  const triggerKey = (keyIdx: number, now: number) => {
    const k = keys[keyIdx % keys.length];
    if (!k) return;
    k.depth = Math.max(k.depth, 0.085);
    k.flash = 1;
    spawnPulse(now);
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
      // Rotate around vertical z axis
      const rx = vx * cosA - vy * sinA;
      const ry = vx * sinA + vy * cosA;
      // Gentle forward pitch so all edges read cleanly
      const py = ry * cosT - vz * sinT;
      const pz = ry * sinT + vz * cosT;
      return [rx, py, pz];
    });

    // Sort faces back-to-front by average depth (ry: lower/more negative is farther back)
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
        return screenPt(mCx + rx, 0.04, mCz + pz);
      });
      fEl.setAttribute("d", polyPath(pts));

      // Bottom-to-top cobalt wave (-1.38 .. +1.38 normalized to 0..1)
      const normHeight = (avgZ + 1.38) / 2.76;
      const waveBand =
        flashAmt > 0.02
          ? Math.max(0, 1 - Math.abs(normHeight - waveProg) * 2.2) * flashAmt
          : 0;

      if (waveBand > 0.12) {
        fEl.setAttribute("stroke", "var(--conduit-signal)");
        fEl.setAttribute("stroke-width", (0.95 + waveBand * 0.7).toFixed(2));
      } else {
        fEl.setAttribute("stroke", "var(--hairline-hi)");
        fEl.setAttribute("stroke-width", "0.95");
      }
    }

    // Compass ring cobalt arrival arc
    if (ringArcProgress < 1 && flashAmt > 0.02) {
      const startA = -Math.PI * 0.5 + ringArcProgress * 0.9;
      const endA = startA + 0.55;
      let arcD = "";
      const steps = 12;
      for (let s = 0; s <= steps; s += 1) {
        const a = startA + ((endA - startA) * s) / steps;
        const pt = screenPt(
          mCx + Math.cos(a) * compassRadius,
          0.03,
          mCz + Math.sin(a) * compassRadius
        );
        arcD += `${s === 0 ? "M" : "L"}${fmt(pt[0])} ${fmt(pt[1])}`;
      }
      ringArcEl.setAttribute("d", arcD);
      ringArcEl.setAttribute("opacity", (flashAmt * (1 - ringArcProgress)).toFixed(2));
    } else {
      ringArcEl.setAttribute("opacity", "0");
    }
  };

  // Initial octahedron frame
  renderOctahedron(octAngle, 0, 1);

  // Pointer interaction on SVG
  const clientToViewBox = (e: PointerEvent): Pt2 => {
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 1000;
    const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 800;
    return [vx, vy];
  };

  const findNearestKey = (pt: Pt2): number | null => {
    let bestId: number | null = null;
    let bestDistSq = 28 * 28; // hit radius around keycap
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

  const onPointerMove = (e: PointerEvent) => {
    const pt = clientToViewBox(e);
    const nearest = findNearestKey(pt);
    pointerActive = nearest !== null;
    if (nearest !== null && nearest !== hoveredKeyId) {
      hoveredKeyId = nearest;
      triggerKey(nearest, performance.now());
    } else if (nearest === null) {
      hoveredKeyId = null;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    const pt = clientToViewBox(e);
    const nearest = findNearestKey(pt);
    if (nearest !== null) {
      pointerActive = true;
      hoveredKeyId = nearest;
      triggerKey(nearest, performance.now());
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

    // 1. Tower breathing ring (6s calm cycle, always runs gently)
    const breathPhase = (elapsedSec % 6) / 6;
    const breathSine = 0.5 - 0.5 * Math.cos(breathPhase * Math.PI * 2); // 0 -> 1 -> 0
    const ringOpacity = 0.25 + breathSine * 0.55;
    const ringScale = 0.97 + breathSine * 0.06;
    towerRingEl.setAttribute("d", buildTowerRingD(ringScale));
    towerRingEl.setAttribute("opacity", ringOpacity.toFixed(3));

    // 2. Idle practised phrase when pointer & keyboard focus are away
    if (
      opts.play &&
      !reducedMotion &&
      !pointerActive &&
      focusedKeyId === null &&
      now - lastAutoKeyTime >= 1200
    ) {
      lastAutoKeyTime = now;
      const nextKey = PRACTISED_PHRASE[phraseIndex % PRACTISED_PHRASE.length];
      phraseIndex += 1;
      triggerKey(nextKey, now);
    }

    // 3. Critically-damped spring update for keys + neighbour dip around hovered key
    const activeKey = hoveredKeyId !== null ? keys[hoveredKeyId] : null;
    const patchRadius = 1.4 + opts.intensity * 2.2;
    const stiffness = 135;
    const damping = 2 * Math.sqrt(stiffness); // critically damped (zero overshoot)

    for (const k of keys) {
      let targetDepth = 0;
      if (activeKey) {
        if (k.id === activeKey.id) {
          targetDepth = 0.085;
        } else {
          const dx = k.cx - activeKey.cx;
          const dy = k.cy - activeKey.cy;
          const dist = Math.hypot(dx, dy);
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
        k.flash = Math.max(0, k.flash - dt * 2.0);
      }

      if (k.depth > 0.0005 || Math.abs(k.vel) > 0.0005 || k.flash > 0.005) {
        renderKey(k);
      } else if (k.depth !== 0) {
        k.depth = 0;
        k.vel = 0;
        renderKey(k);
      }
    }

    // 4. Advance cobalt conduit pulses (1.4s end-to-end)
    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      const p = pulses[i];
      const prog = (now - p.startTime) / 1400;
      if (prog >= 1) {
        if (!p.arrived) {
          p.arrived = true;
          octFlash = Math.min(1, octFlash + 0.85);
          octWaveProgress = 0;
          ringArcProgress = 0;
        }
        p.el.remove();
        pulses.splice(i, 1);
      } else {
        // Move dash along pathLength="1"
        const offset = 0.08 - prog * 1.08;
        p.el.setAttribute("stroke-dashoffset", offset.toFixed(4));
        const edgeFade = Math.min(1, prog * 8, (1 - prog) * 8);
        p.el.setAttribute("opacity", (0.95 * edgeFade).toFixed(2));
      }
    }

    // 5. Octahedron slow rotation (1 turn per 24s) + arrival flash wave (0.6s)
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

  // Pause when scrolled off screen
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

  // Trigger first pulse shortly after mount
  lastAutoKeyTime = performance.now() - 400;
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
