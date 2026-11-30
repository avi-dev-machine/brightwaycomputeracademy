"use client";

import { useEffect, useRef } from "react";
import { PenTool, CircuitBoard, ShieldCheck } from "lucide-react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Interactive 3D Translucent Glass-and-Gold Crystalline Neural Lattice & Cube Cluster
 * (`components/three/NeuralLatticeVisual.tsx`):
 * - Real-time 3D perspective projection of an inner sapphire glass cube, outer faceted
 *   rhombicuboctahedron / neural lattice of interconnected nodes, and thin champagne-gold
 *   filaments (#C9A227 / #E8CF7A) suspended over a studio-lit ivory field.
 * - Mouse-responsive with heavy damping (`0.04` lerp factor) and slow autonomous rotation.
 * - Respects `prefers-reduced-motion` (renders a crisp high-DPI still frame).
 * - Enclosed in a large soft-UI / glass frame with a faint gold hairline and 3 drifting
 *   glass chips ("Graphic Design", "Chip-Level Labs", "Cyber Security").
 */
export function NeuralLatticeVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Define 3D Geometry:
    // Inner Sapphire Glass Cube (8 vertices, radius 0.92)
    const innerR = 0.9;
    const innerVertices: Vec3[] = [
      { x: -innerR, y: -innerR, z: -innerR },
      { x: innerR, y: -innerR, z: -innerR },
      { x: innerR, y: innerR, z: -innerR },
      { x: -innerR, y: innerR, z: -innerR },
      { x: -innerR, y: -innerR, z: innerR },
      { x: innerR, y: -innerR, z: innerR },
      { x: innerR, y: innerR, z: innerR },
      { x: -innerR, y: innerR, z: innerR },
    ];

    const innerFaces: number[][] = [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [2, 3, 7, 6],
      [0, 3, 7, 4],
      [1, 2, 6, 5],
    ];

    const innerEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // Outer Crystalline Octahedral / Neural Lattice (14 vertices)
    const outerR = 1.58;
    const midR = 1.24;
    const outerVertices: Vec3[] = [
      // 6 axial poles
      { x: outerR, y: 0, z: 0 },
      { x: -outerR, y: 0, z: 0 },
      { x: 0, y: outerR, z: 0 },
      { x: 0, y: -outerR, z: 0 },
      { x: 0, y: 0, z: outerR },
      { x: 0, y: 0, z: -outerR },
      // 8 diagonal lattice nodes
      { x: midR, y: midR, z: midR },
      { x: -midR, y: midR, z: midR },
      { x: -midR, y: -midR, z: midR },
      { x: midR, y: -midR, z: midR },
      { x: midR, y: midR, z: -midR },
      { x: -midR, y: midR, z: -midR },
      { x: -midR, y: -midR, z: -midR },
      { x: midR, y: -midR, z: -midR },
    ];

    const outerEdges: [number, number][] = [
      [0, 6], [0, 9], [0, 10], [0, 13],
      [1, 7], [1, 8], [1, 11], [1, 12],
      [2, 6], [2, 7], [2, 10], [2, 11],
      [3, 8], [3, 9], [3, 12], [3, 13],
      [4, 6], [4, 7], [4, 8], [4, 9],
      [5, 10], [5, 11], [5, 12], [5, 13],
    ];

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let angleY = 0.42;
    let angleX = 0.28;
    let rafId = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetMouseX = Math.max(-1, Math.min(1, nx));
      targetMouseY = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });

    const rotatePoint = (p: Vec3, ax: number, ay: number, az: number): Vec3 => {
      // Rotate Y
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;
      // Rotate X
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;
      // Rotate Z
      const cosZ = Math.cos(az);
      const sinZ = Math.sin(az);
      const x3 = x1 * cosZ - y2 * sinZ;
      const y3 = y2 * cosZ + x1 * sinZ;
      return { x: x3, y: y3, z: z2 };
    };

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 500;
      const height = canvas.clientHeight || 440;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Heavy mouse damping
      smoothMouseX += (targetMouseX - smoothMouseX) * 0.04;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.04;

      if (!reducedMotion) {
        angleY += 0.0042;
        angleX = 0.28 + Math.sin(angleY * 0.7) * 0.08;
      }

      const rx = angleX + smoothMouseY * 0.32;
      const ry = angleY + smoothMouseX * 0.45;
      const rz = smoothMouseX * 0.08;

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.215;
      const cameraDist = 4.6;

      // Soft studio caustic halo & gold light flare at centre
      const bgGlow = ctx.createRadialGradient(cx, cy, 12, cx, cy, scale * 1.9);
      bgGlow.addColorStop(0, "rgba(232, 207, 122, 0.22)");
      bgGlow.addColorStop(0.42, "rgba(29, 78, 216, 0.11)");
      bgGlow.addColorStop(1, "rgba(247, 249, 253, 0)");
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Delicate orbital gold ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.24 + smoothMouseX * 0.08);
      ctx.scale(1, 0.42);
      ctx.strokeStyle = "rgba(201, 162, 39, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const project = (v: Vec3) => {
        const fov = cameraDist / (cameraDist - v.z);
        return {
          x: cx + v.x * scale * fov,
          y: cy + v.y * scale * fov,
          z: v.z,
          fov,
        };
      };

      const rotInner = innerVertices.map((v) => rotatePoint(v, rx, ry, rz));
      const projInner = rotInner.map(project);

      const rotOuter = outerVertices.map((v) =>
        rotatePoint(v, -rx * 0.65, ry * 0.72, -rz)
      );
      const projOuter = rotOuter.map(project);

      // 1. Draw translucent sapphire facets of inner glass cube sorted back-to-front
      const sortedFaces = innerFaces
        .map((face) => {
          const avgZ =
            face.reduce((acc, idx) => acc + rotInner[idx].z, 0) / face.length;
          return { face, avgZ };
        })
        .sort((a, b) => a.avgZ - b.avgZ);

      sortedFaces.forEach(({ face, avgZ }) => {
        ctx.beginPath();
        face.forEach((vIdx, i) => {
          const pt = projInner[vIdx];
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();

        const alpha = 0.06 + Math.max(0, (avgZ + 1) * 0.06);
        const grad = ctx.createLinearGradient(
          projInner[face[0]].x,
          projInner[face[0]].y,
          projInner[face[2]].x,
          projInner[face[2]].y
        );
        grad.addColorStop(0, `rgba(29, 78, 216, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.6, `rgba(59, 130, 246, ${(alpha * 0.75).toFixed(3)})`);
        grad.addColorStop(1, `rgba(232, 207, 122, ${(alpha * 0.6).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // 2. Draw gold radial filaments linking inner glass cube corners to outer neural nodes
      for (let i = 0; i < 8; i++) {
        const pIn = projInner[i];
        const pOut = projOuter[i + 6];
        ctx.beginPath();
        ctx.moveTo(pIn.x, pIn.y);
        ctx.lineTo(pOut.x, pOut.y);
        ctx.strokeStyle = "rgba(201, 162, 39, 0.34)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // 3. Draw Outer Neural Lattice Filaments (Sapphire & Champagne Gold)
      outerEdges.forEach(([a, b], idx) => {
        const pa = projOuter[a];
        const pb = projOuter[b];
        const depthAlpha = Math.max(0.18, Math.min(0.68, (pa.z + pb.z + 3) / 5));
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle =
          idx % 3 === 0
            ? `rgba(201, 162, 39, ${depthAlpha.toFixed(2)})`
            : `rgba(29, 78, 216, ${(depthAlpha * 0.75).toFixed(2)})`;
        ctx.lineWidth = idx % 3 === 0 ? 1.15 : 0.85;
        ctx.stroke();
      });

      // 4. Draw Inner Glass Cube Hairline Gold & Sapphire Edges
      innerEdges.forEach(([a, b]) => {
        const pa = projInner[a];
        const pb = projInner[b];
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = "rgba(201, 162, 39, 0.78)";
        ctx.lineWidth = 1.35;
        ctx.stroke();
      });

      // 5. Draw Luminous Crystalline Nodes (Outer + Inner)
      projOuter.forEach((pt, idx) => {
        const r = (idx < 6 ? 3.8 : 2.8) * pt.fov;
        // Soft node halo
        const halo = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, r * 3.2);
        if (idx < 6) {
          halo.addColorStop(0, "rgba(201, 162, 39, 0.95)");
          halo.addColorStop(0.45, "rgba(232, 207, 122, 0.35)");
          halo.addColorStop(1, "rgba(201, 162, 39, 0)");
        } else {
          halo.addColorStop(0, "rgba(29, 78, 216, 0.9)");
          halo.addColorStop(0.5, "rgba(59, 130, 246, 0.25)");
          halo.addColorStop(1, "rgba(29, 78, 216, 0)");
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Crisp core
        ctx.fillStyle = idx < 6 ? "#C9A227" : "#1D4ED8";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1.8, r * 0.75), 0, Math.PI * 2);
        ctx.fill();
      });

      projInner.forEach((pt) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#C9A227";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handlePointerMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-[540px]"
    >
      {/* Background Champagne Gold & Sapphire Light Flare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[36px] opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(circle at 62% 35%, rgba(232, 207, 122, 0.34), rgba(29, 78, 216, 0.14) 52%, transparent 78%)",
        }}
      />

      {/* Large Soft-UI / Glass Frame with Faint Gold Hairline */}
      <div className="relative overflow-hidden rounded-[28px] soft-card-gold p-4 sm:p-6">
        {/* Top Technical Meta Strip inside Frame */}
        <div className="flex items-center justify-between border-b border-[#0A1F44]/[0.07] pb-3 mb-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#C9A227]" />
            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#0A1F44]/70">
              BRIGHTWAY // ARCHITECTURAL LATTICE
            </span>
          </div>
          <span className="font-mono-tech text-[10.5px] text-[#1D4ED8] font-medium">
            1 : 1 LAB PRECISION
          </span>
        </div>

        {/* 3D Interactive Canvas Area */}
        <div className="relative h-[320px] sm:h-[390px] w-full flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="h-full w-full block cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D translucent sapphire glass and champagne gold crystalline neural lattice"
          />
        </div>

        {/* Bottom Caption Hairline inside Frame */}
        <div className="mt-2 pt-3 border-t border-[#0A1F44]/[0.07] flex items-center justify-between text-[11px] font-mono-tech text-[#0A1F44]/65">
          <span>WHERE CODE BECOMES CRAFT</span>
          <span className="text-[#C9A227]">12 DIPLOMA PROGRAMMES</span>
        </div>
      </div>

      {/* 3 Floating Glass Chips ("Graphic Design", "Chip-Level Labs", "Cyber Security") */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-0">
        <div
          className="glass-panel rounded-full px-4 py-2 flex items-center gap-2.5 text-xs font-semibold text-[#0A1F44] sm:absolute sm:top-12 sm:-left-5"
          style={{ animation: "chip-drift-1 6s ease-in-out infinite" }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6EEFB] text-[#1D4ED8]">
            <PenTool className="h-3.5 w-3.5" strokeWidth={1.5} />
          </span>
          <span>Graphic Design</span>
        </div>

        <div
          className="glass-panel rounded-full px-4 py-2 flex items-center gap-2.5 text-xs font-semibold text-[#0A1F44] sm:absolute sm:top-1/2 sm:-right-5"
          style={{ animation: "chip-drift-2 7s ease-in-out infinite" }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBF7EA] text-[#C9A227]">
            <CircuitBoard className="h-3.5 w-3.5" strokeWidth={1.5} />
          </span>
          <span>Chip-Level Labs</span>
        </div>

        <div
          className="glass-panel rounded-full px-4 py-2 flex items-center gap-2.5 text-xs font-semibold text-[#0A1F44] sm:absolute sm:bottom-12 sm:left-4"
          style={{ animation: "chip-drift-3 6.5s ease-in-out infinite" }}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6EEFB] text-[#1D4ED8]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
          </span>
          <span>Cyber Security</span>
        </div>
      </div>
    </div>
  );
}
