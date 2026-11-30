"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Monitor,
  Cpu,
  Network,
  PenTool,
  LayoutGrid,
  Film,
  Briefcase,
  Calculator,
  CircuitBoard,
  Smartphone,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import type { ProgramIconName } from "@/lib/content";

/**
 * 1. Continuous Gold Monogram "B" + Serif Wordmark "Brightway" / "COMPUTER ACADEMY"
 */
export function BrightwayCrestWordmark({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Monogram "B" formed from a single continuous gold line inside a soft-UI tile */}
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-2xl ${
          compact ? "h-9 w-9" : "h-10 w-10"
        } ${
          dark
            ? "bg-[#0A1F44] border border-[#C9A227]/40 shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
            : "icon-tile-gold"
        }`}
      >
        <svg
          viewBox="0 0 48 48"
          className={compact ? "h-5 w-5" : "h-6 w-6"}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="bwMonogramGold"
              x1="6"
              y1="6"
              x2="42"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#C9A227" />
              <stop offset="55%" stopColor="#E8CF7A" />
              <stop offset="100%" stopColor="#C9A227" />
            </linearGradient>
          </defs>
          <path
            d="M15 37 V11 H26.5 C31 11 33.8 13.6 33.8 17.2 C33.8 20.4 31.3 22.8 27 23.5 C32.2 24 35 26.8 35 30.8 C35 34.8 31.4 37 26.2 37 H12.5"
            stroke="url(#bwMonogramGold)"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Serif Wordmark + Widely Letter-Spaced Uppercase Subtitle */}
      <div className="flex flex-col leading-none">
        <span
          className={`font-cormorant font-semibold tracking-[-0.02em] ${
            compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-[26px]"
          } ${dark ? "text-white" : "text-[#0A1F44]"}`}
        >
          Brightway
        </span>
        <span
          className={`font-manrope text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.28em] mt-0.5 ${
            dark ? "text-[#E8CF7A]" : "text-[#0A1F44]/75"
          }`}
        >
          COMPUTER ACADEMY
        </span>
      </div>
    </div>
  );
}

/**
 * 2. Consistent 1.25-stroke icon inside a Soft-UI rounded tile (gold or royal blue tint)
 */
export function ProgramIconTile({
  name,
  tone = "blue",
  size = "md",
}: {
  name: ProgramIconName;
  tone?: "blue" | "gold";
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "sm"
      ? "h-10 w-10 rounded-xl"
      : size === "lg"
      ? "h-14 w-14 rounded-2xl"
      : "h-12 w-12 rounded-2xl";
  const iconDim =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  const colorClass = tone === "gold" ? "text-[#C9A227]" : "text-[#1D4ED8]";
  const tileClass = tone === "gold" ? "icon-tile-gold" : "icon-tile-blue";

  const renderIcon = () => {
    const props = { className: `${iconDim} ${colorClass}`, strokeWidth: 1.25 };
    switch (name) {
      case "Desktop":
        return <Monitor {...props} />;
      case "Cpu":
        return <Cpu {...props} />;
      case "Network":
        return <Network {...props} />;
      case "PenNib":
        return <PenTool {...props} />;
      case "Layout":
        return <LayoutGrid {...props} />;
      case "FilmSlate":
        return <Film {...props} />;
      case "Briefcase":
        return <Briefcase {...props} />;
      case "Calculator":
        return <Calculator {...props} />;
      case "Circuitry":
        return <CircuitBoard {...props} />;
      case "DeviceMobile":
        return <Smartphone {...props} />;
      case "ShieldCheck":
        return <ShieldCheck {...props} />;
      case "ChalkboardTeacher":
        return <GraduationCap {...props} />;
      default:
        return <Monitor {...props} />;
    }
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center ${dim} ${tileClass}`}
    >
      {renderIcon()}
    </div>
  );
}

/**
 * 3. SectionHeader — Eyebrow label with gold hairline + Cormorant Garamond fluid heading
 */
export function SectionHeader({
  index,
  eyebrow,
  title,
  subtitle,
  align = "left",
  dark = false,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <div
      className={`space-y-4 ${
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"
      }`}
    >
      <div
        className={`inline-flex items-center gap-3 ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        {index && (
          <span
            className={`font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] ${
              dark ? "text-[#E8CF7A]" : "text-[#C9A227]"
            }`}
          >
            {index}
          </span>
        )}
        <span
          aria-hidden="true"
          className="h-[1px] w-10 bg-gradient-to-r from-[#C9A227] to-[#E8CF7A]"
        />
        <span
          className={`font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] ${
            dark ? "text-[#E6EEFB]/85" : "text-[#0A1F44]/75"
          }`}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        className={`font-cormorant font-semibold tracking-[-0.02em] leading-[1.08] text-[clamp(2.1rem,3.6vw,3.35rem)] ${
          dark ? "text-white" : "text-[#0A1F44]"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`text-base sm:text-[17px] leading-[1.7] ${
            dark ? "text-[#E6EEFB]/75" : "text-[#0A1F44]/72"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * 4. TiltCard — Gentle 3D tilt on hover (max 5.5 degrees, perspective 1000px) with moving specular highlight.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function TiltCard({
  children,
  className = "",
  goldEdge = false,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  goldEdge?: boolean;
  onClick?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = useState<{
    transform: string;
    glowX: number;
    glowY: number;
    hovering: boolean;
  }>({
    transform: "perspective(1000px) rotateX(0deg) rotateY(0deg)",
    glowX: 50,
    glowY: 50,
    hovering: false,
  });

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 8; // max ±4 deg
    const rotateX = (0.5 - y) * 8;
    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setStyle((prev) => ({
      ...prev,
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      hovering: false,
    }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: style.transform,
      }}
      className={`relative overflow-hidden ${
        goldEdge ? "soft-card-gold" : "soft-card"
      } ${className}`}
    >
      {/* Moving specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: style.hovering ? 1 : 0,
          background: `radial-gradient(360px circle at ${style.glowX}% ${style.glowY}%, rgba(232, 207, 122, 0.14), rgba(29, 78, 216, 0.05) 45%, transparent 80%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * 5. ScrollReveal — Fade + 24px rise + slight blur-to-sharp with cubic-bezier(0.22, 1, 0.36, 1)
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionDuration: "720ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0px)" : "translateY(24px)",
        filter: visible ? "blur(0px)" : "blur(4px)",
      }}
      className={`transition-all ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * 6. AnimatedCounter — Smooth count-up in Cormorant Garamond display serif when visible
 */
export function AnimatedCounter({
  target,
  suffix = "",
  durationMs = 1500,
}: {
  target: number;
  suffix?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [count, setCount] = useState<number>(target);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCount(target);
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / durationMs);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(eased * target));
            if (progress < 1) {
              requestAnimationFrame(step);
            }
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, durationMs, hasAnimated]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}
