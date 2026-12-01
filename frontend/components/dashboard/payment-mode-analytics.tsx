"use client";

import { useState } from "react";
import {
  Banknote,
  Smartphone,
  CreditCard,
  CheckCircle2,
  PieChart,
} from "lucide-react";

export interface PaymentModeEntry {
  label: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface PaymentModeBreakdown {
  cash: PaymentModeEntry;
  upi: PaymentModeEntry;
  razorpay: PaymentModeEntry;
  combined_total: number;
  total_count: number;
}

interface PaymentModeAnalyticsProps {
  monthLabel: string;
  monthBreakdown?: PaymentModeBreakdown;
  allTimeBreakdown?: PaymentModeBreakdown;
}

const EMPTY_BREAKDOWN: PaymentModeBreakdown = {
  cash: { label: "Cash", amount: 0, count: 0, percentage: 0 },
  upi: { label: "UPI", amount: 0, count: 0, percentage: 0 },
  razorpay: { label: "Razorpay", amount: 0, count: 0, percentage: 0 },
  combined_total: 0,
  total_count: 0,
};

export function PaymentModeAnalytics({
  monthLabel,
  monthBreakdown,
  allTimeBreakdown,
}: PaymentModeAnalyticsProps) {
  const [scope, setScope] = useState<"MONTH" | "ALL_TIME">("MONTH");

  const activeData =
    scope === "MONTH"
      ? monthBreakdown || EMPTY_BREAKDOWN
      : allTimeBreakdown || EMPTY_BREAKDOWN;

  const modes = [
    {
      key: "cash",
      label: "Cash",
      subtitle: "Counter & Offline Cash Receipts",
      amount: activeData.cash?.amount || 0,
      count: activeData.cash?.count || 0,
      percentage: activeData.cash?.percentage || 0,
      color: "#059669", // Emerald
      bgSoft: "bg-emerald-50/70",
      borderSoft: "border-emerald-200/80",
      textAccent: "text-emerald-700",
      badgeBg: "bg-emerald-100 text-emerald-800",
      Icon: Banknote,
    },
    {
      key: "upi",
      label: "UPI",
      subtitle: "GPay, PhonePe, Paytm & QR Transfers",
      amount: activeData.upi?.amount || 0,
      count: activeData.upi?.count || 0,
      percentage: activeData.upi?.percentage || 0,
      color: "#2563EB", // Royal Blue
      bgSoft: "bg-blue-50/70",
      borderSoft: "border-blue-200/80",
      textAccent: "text-[#1D4ED8]",
      badgeBg: "bg-blue-100 text-[#1E3A8A]",
      Icon: Smartphone,
    },
    {
      key: "razorpay",
      label: "Razorpay",
      subtitle: "Verified Online Gateway Payments",
      amount: activeData.razorpay?.amount || 0,
      count: activeData.razorpay?.count || 0,
      percentage: activeData.razorpay?.percentage || 0,
      color: "#D97706", // Gold / Amber
      bgSoft: "bg-amber-50/70",
      borderSoft: "border-amber-200/80",
      textAccent: "text-amber-700",
      badgeBg: "bg-amber-100 text-amber-900",
      Icon: CreditCard,
    },
  ];

  // SVG Donut Geometry (radius 58, circumference ~ 364.42)
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const total = activeData.combined_total || 0;

  let cumulativeOffset = 0;
  const segments = modes.map((m) => {
    const fraction = total > 0 ? m.amount / total : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += dashLength;
    return {
      ...m,
      dashLength,
      dashOffset,
    };
  });

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(10,31,68,0.04)] space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#1D4ED8] text-white shadow-xs shrink-0">
            <PieChart className="h-5 w-5 text-[#E8CF7A]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0A1F44]">
              Collection by Payment Mode
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified receipts reconciled directly from database transactions •{" "}
              <span className="font-semibold text-[#1D4ED8]">
                {scope === "MONTH" ? monthLabel : "All-Time (Since Dec 2026)"}
              </span>
            </p>
          </div>
        </div>

        {/* Scope Filter Switcher */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setScope("MONTH")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              scope === "MONTH"
                ? "bg-white text-[#0A1F44] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {monthLabel}
          </button>
          <button
            type="button"
            onClick={() => setScope("ALL_TIME")}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              scope === "ALL_TIME"
                ? "bg-white text-[#0A1F44] shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All-Time
          </button>
        </div>
      </div>

      {/* Main Content: 3 Mode Cards + Donut Visualisation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: 3 Payment Mode Summary Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {modes.map((m) => {
            const Icon = m.Icon;
            return (
              <div
                key={m.key}
                className={`rounded-2xl border ${m.borderSoft} ${m.bgSoft} p-4 flex flex-col justify-between transition-all hover:shadow-sm`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    <Icon className={`h-4 w-4 ${m.textAccent}`} />
                    {m.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${m.badgeBg}`}
                  >
                    {m.percentage.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-3">
                  <p className={`text-2xl font-black tracking-tight ${m.textAccent}`}>
                    ₹{m.amount.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-1 font-medium">
                    {m.count} verified {m.count === 1 ? "receipt" : "receipts"}
                  </p>
                </div>

                {/* Mini Contribution Bar */}
                <div className="mt-3.5">
                  <div className="h-1.5 w-full rounded-full bg-white/90 overflow-hidden border border-slate-200/60">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(0, m.percentage))}%`,
                        backgroundColor: m.color,
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1.5 leading-tight">
                    {m.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Donut Chart + Reconciled Combined Total */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
          <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 150 150"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Payment mode distribution donut chart"
            >
              {/* Background Track */}
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="18"
              />
              {total > 0 &&
                segments.map(
                  (seg) =>
                    seg.dashLength > 0 && (
                      <circle
                        key={seg.key}
                        cx="75"
                        cy="75"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="18"
                        strokeDasharray={`${seg.dashLength} ${circumference}`}
                        strokeDashoffset={seg.dashOffset}
                        strokeLinecap="butt"
                      />
                    )
                )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Combined
              </span>
              <span className="text-base font-black text-[#0A1F44] leading-tight mt-0.5">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            <div className="flex items-center justify-between text-xs border-b border-slate-200/80 pb-2">
              <span className="font-bold text-slate-600">Mode Distribution</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Reconciled
              </span>
            </div>

            {modes.map((m) => (
              <div
                key={m.key}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: m.color }}
                  />
                  <span className="font-semibold text-slate-700">
                    {m.label}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-slate-900">
                    ₹{m.amount.toLocaleString("en-IN")}
                  </span>
                  <span className="ml-1.5 text-[11px] text-slate-500">
                    ({m.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
              <span className="font-extrabold text-[#0A1F44]">
                Combined Total
              </span>
              <span className="font-black text-[#0A1F44]">
                ₹{total.toLocaleString("en-IN")} ({activeData.total_count})
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
