"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  GraduationCap,
  IdCard,
  CreditCard,
  MapPin,
  FileCheck2,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { SITE_CONTENT } from "@/content/site";
import { ProximityText } from "@/components/fx/ProximityText";
import { TypedCode } from "@/components/fx/TypedCode";
import { usePointerGlow } from "@/hooks/usePointerGlow";

interface DragOffset {
  x: number;
  y: number;
}

/**
 * Section 9.1: Boot + Hero ("The Desktop").
 * - Variable-font proximity headline (`Stop watching tutorials. Build the thing.`)
 * - Primary CTA ("Book a free demo class"), Secondary ("See courses"), plus Student Portal & Admission Form
 * - Draggable `first-app.py` liquid-glass code window with working red/yellow traffic lights
 * - Draggable Student Digital Portal & Next Batch widget window
 */
export function HeroDesktop({
  isNight,
  isCodeWindowClosed,
  onCloseCodeWindow,
  onReopenCodeWindow,
  onScrollToEnroll,
}: {
  isNight: boolean;
  isCodeWindowClosed: boolean;
  onCloseCodeWindow: () => void;
  onReopenCodeWindow: () => void;
  onScrollToEnroll: () => void;
}) {
  const codeGlowRef = usePointerGlow<HTMLDivElement>();
  const widgetGlowRef = usePointerGlow<HTMLDivElement>();

  // Lightweight pointer-drag state for the two desktop windows (zero external dependencies)
  const [activeZ, setActiveZ] = useState<"code" | "widget">("code");
  const [codeOffset, setCodeOffset] = useState<DragOffset>({ x: 0, y: 0 });
  const [widgetOffset, setWidgetOffset] = useState<DragOffset>({ x: 0, y: 0 });
  const dragStartRef = useRef<{
    target: "code" | "widget";
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const startDrag = (
    target: "code" | "widget",
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    // Do not drag if clicking a button or link inside the titlebar
    if ((e.target as HTMLElement).closest("button, a")) return;
    setActiveZ(target);
    const current = target === "code" ? codeOffset : widgetOffset;
    dragStartRef.current = {
      target,
      startX: e.clientX,
      startY: e.clientY,
      origX: current.x,
      origY: current.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStartRef.current;
    if (!st) return;
    const dx = Math.max(-140, Math.min(140, e.clientX - st.startX));
    const dy = Math.max(-90, Math.min(110, e.clientY - st.startY));
    const next = { x: st.origX + dx, y: st.origY + dy };
    if (st.target === "code") setCodeOffset(next);
    else setWidgetOffset(next);
  };

  const endDrag = () => {
    dragStartRef.current = null;
  };

  return (
    <section
      id="desktop-hero"
      className="relative mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:pt-14 lg:pb-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Column: Variable-Font Proximity Headline & Action Dock */}
        <div className="lg:col-span-7 space-y-6">
          {/* Affiliation Pill (Sentence case, no tracked-out all-caps eyebrow) */}
          <div
            className={`inline-flex flex-wrap items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              isNight
                ? "border-white/20 bg-white/10 text-white/90"
                : "border-slate-900/12 bg-white/80 text-slate-900"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#7BE05A]" />
            <span>
              {SITE_CONTENT.academyName} · Affiliated to{" "}
              <a
                href={SITE_CONTENT.affiliation.coursesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#14B8E6] underline-offset-4 font-bold"
              >
                {SITE_CONTENT.affiliation.shortCode} (
                {SITE_CONTENT.affiliation.ascCode})
              </a>
            </span>
          </div>

          {/* Proximity Variable-Font Hero H1 */}
          <div className={isNight ? "text-white" : "text-[#0B0C1F]"}>
            <ProximityText
              text={SITE_CONTENT.hero.headline}
              className="text-[clamp(2.65rem,1rem+6.2vw,5.4rem)] font-bold"
            />
          </div>

          <p
            className={`text-[17px] leading-[1.55] max-w-[58ch] ${
              isNight ? "text-white/82" : "text-slate-700"
            }`}
          >
            {SITE_CONTENT.hero.subheadline}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onScrollToEnroll}
              className="pressable group relative overflow-hidden inline-flex items-center gap-2.5 rounded-full bg-[#14B8E6] hover:bg-[#38BDF8] text-[#0B0C1F] font-extrabold px-6 py-3.5 text-sm sm:text-base shadow-[0_14px_34px_-8px_rgba(20,184,230,0.65)] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{SITE_CONTENT.hero.primaryCta}</span>
            </button>

            <a
              href="#launchpad"
              className={`pressable inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm sm:text-base font-bold ${
                isNight
                  ? "border-white/25 bg-white/12 text-white hover:bg-white/20"
                  : "border-slate-900/15 bg-white/85 text-[#0B0C1F] hover:bg-white"
              }`}
            >
              <span>{SITE_CONTENT.hero.secondaryCta}</span>
            </a>

            <Link
              href="/login"
              className={`pressable inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-bold ${
                isNight
                  ? "border-[#6D4AFF]/50 bg-[#6D4AFF]/20 text-white hover:bg-[#6D4AFF]/30"
                  : "border-[#6D4AFF]/30 bg-[#6D4AFF]/10 text-[#0B0C1F] hover:bg-[#6D4AFF]/15"
              }`}
            >
              <GraduationCap className="h-4 w-4 text-[#14B8E6]" />
              <span>{SITE_CONTENT.hero.studentPortalCta}</span>
            </Link>

            <Link
              href="/admissions"
              className={`pressable inline-flex items-center gap-2 rounded-full border px-4 py-3.5 text-xs sm:text-sm font-bold ${
                isNight
                  ? "border-white/15 bg-white/8 text-white/90 hover:bg-white/15"
                  : "border-slate-900/12 bg-white/70 text-slate-800 hover:bg-white"
              }`}
            >
              <FileCheck2 className="h-4 w-4 text-[#FF9A3D]" />
              <span>Online Admission Form</span>
            </Link>
          </div>

          {/* Real Institutional Credentials Bar */}
          <div
            className={`pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium ${
              isNight ? "text-white/70" : "text-slate-600"
            }`}
          >
            <span>{SITE_CONTENT.affiliation.isoBadge}</span>
            <span>{SITE_CONTENT.contact.address}</span>
            <a
              href={SITE_CONTENT.contact.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#14B8E6] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Open campus map</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Right Column: Draggable macOS Liquid-Glass Windows */}
        <div className="lg:col-span-5 space-y-5 relative">
          {/* Window 1: Draggable Live-Typed Code Window (first-app.py) */}
          {!isCodeWindowClosed ? (
            <div
              ref={codeGlowRef}
              onPointerDown={() => setActiveZ("code")}
              style={{
                transform: `translate3d(${codeOffset.x}px, ${codeOffset.y}px, 0)`,
                zIndex: activeZ === "code" ? 20 : 10,
              }}
              className="glass rounded-[28px] overflow-hidden border border-white/25 shadow-2xl transition-shadow"
            >
              {/* Draggable Window Title Bar */}
              <div
                onPointerDown={(e) => startDrag("code", e)}
                onPointerMove={onDragMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="flex items-center justify-between bg-[#0B0C1F]/80 px-4 py-3 text-xs text-white/80 cursor-grab active:cursor-grabbing select-none border-b border-white/12"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onCloseCodeWindow}
                    aria-label="Close code window"
                    title="Close window (reopen from Dock)"
                    className="h-3 w-3 rounded-full bg-[#FF5F57] hover:brightness-110 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={onCloseCodeWindow}
                    aria-label="Minimize code window to Dock"
                    title="Minimize to Dock"
                    className="h-3 w-3 rounded-full bg-[#FEBC2E] hover:brightness-110 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setCodeOffset({ x: 0, y: 0 })}
                    aria-label="Reset window position"
                    title="Reset position"
                    className="h-3 w-3 rounded-full bg-[#28C840] hover:brightness-110 cursor-pointer"
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-white/85">
                  {SITE_CONTENT.hero.codeWindow.filename} — drag me
                </span>
                <span className="text-[10px] text-[#7BE05A] font-semibold">
                  Python 3.12
                </span>
              </div>

              {/* Contrast-Safe Dark Inner Code Surface */}
              <div className="bg-[#0B0C1F]/90 p-5 text-white">
                <TypedCode
                  lines={SITE_CONTENT.hero.codeWindow.lines}
                  output={SITE_CONTENT.hero.codeWindow.output}
                />
              </div>
            </div>
          ) : (
            <div className="glass rounded-[24px] p-4 flex items-center justify-between text-xs text-white bg-[#0B0C1F]/65">
              <span>
                <code className="font-mono text-[#7BE05A]">first-app.py</code>{" "}
                minimized to Dock
              </span>
              <button
                type="button"
                onClick={onReopenCodeWindow}
                className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#14B8E6] px-3 py-1.5 font-bold text-[#0B0C1F] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore window</span>
              </button>
            </div>
          )}

          {/* Window 2: Draggable Student Portal & Next Batch Widget */}
          <div
            ref={widgetGlowRef}
            onPointerDown={() => setActiveZ("widget")}
            style={{
              transform: `translate3d(${widgetOffset.x}px, ${widgetOffset.y}px, 0)`,
              zIndex: activeZ === "widget" ? 20 : 10,
            }}
            className={`glass ${
              isNight ? "text-white" : "glass-day text-[#0B0C1F]"
            } rounded-[28px] overflow-hidden border border-white/25`}
          >
            <div
              onPointerDown={(e) => startDrag("widget", e)}
              onPointerMove={onDragMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`flex items-center justify-between px-4 py-2.5 text-xs font-semibold cursor-grab active:cursor-grabbing select-none border-b ${
                isNight
                  ? "bg-white/8 border-white/12 text-white/85"
                  : "bg-white/70 border-slate-900/10 text-slate-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#14B8E6]" />
                <span>{SITE_CONTENT.hero.portalWidget.title}</span>
              </div>
              <span className="rounded-full bg-[#7BE05A]/20 text-[#7BE05A] border border-[#7BE05A]/40 px-2.5 py-0.5 text-[10px] font-bold">
                {SITE_CONTENT.hero.batchWidget.centreCode}
              </span>
            </div>

            {/* Inner Tinted Widget Body (No Nested Glass, High Contrast) */}
            <div
              className={`p-5 space-y-3.5 ${
                isNight
                  ? "bg-[#0B0C1F]/75 text-white"
                  : "bg-white/88 text-[#0B0C1F]"
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  className={`rounded-[20px] p-3.5 ${
                    isNight
                      ? "bg-white/8 border border-white/12"
                      : "bg-slate-900/5 border border-slate-900/10"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <CreditCard className="h-4 w-4 text-[#14B8E6]" />
                    <span>Online Fee Desk</span>
                  </div>
                  <p className="mt-1 text-[11.5px] opacity-80 leading-snug">
                    Pay monthly fees via Razorpay (UPI/Cards) & download instant
                    PDF bills.
                  </p>
                </div>

                <div
                  className={`rounded-[20px] p-3.5 ${
                    isNight
                      ? "bg-white/8 border border-white/12"
                      : "bg-slate-900/5 border border-slate-900/10"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <IdCard className="h-4 w-4 text-[#FF9A3D]" />
                    <span>Digital ID Card</span>
                  </div>
                  <p className="mt-1 text-[11.5px] opacity-80 leading-snug">
                    Upload photo & download your official RGYCSM / Brightway ID
                    card.
                  </p>
                </div>
              </div>

              {/* Masked Login Format (Preserving XX mock values rule) */}
              <div className="rounded-[18px] bg-[#0B0C1F] text-white px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 border border-white/12">
                <div>
                  <span className="text-white/65">Student ID: </span>
                  <code className="font-mono font-bold text-[#14B8E6]">
                    {SITE_CONTENT.hero.portalWidget.sampleId}
                  </code>
                  <span className="mx-2 text-white/30">|</span>
                  <span className="text-white/65">Passcode: </span>
                  <code className="font-mono font-bold text-[#FF9A3D]">
                    {SITE_CONTENT.hero.portalWidget.samplePasscode}
                  </code>
                </div>
                <Link
                  href="/login"
                  className="pressable rounded-full bg-[#14B8E6] px-3 py-1 text-[11px] font-extrabold text-[#0B0C1F]"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
