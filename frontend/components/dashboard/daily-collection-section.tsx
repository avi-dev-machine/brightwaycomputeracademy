"use client";

import { useState } from "react";
import {
  Banknote,
  Smartphone,
  CreditCard,
  Clock,
  CalendarDays,
  X,
  Printer,
  Download,
  ChevronRight,
} from "lucide-react";

export interface DailyTransactionItem {
  id: string;
  student_id: string;
  student_name: string;
  course?: string;
  month_year: string;
  invoice_number?: string;
  amount: number;
  payment_mode: string;
  mode_bucket: string;
  generated_by_name?: string;
  payment_date?: string;
}

export interface TodayIstBreakdown {
  date: string;
  date_label: string;
  timezone: string;
  total_today: number;
  cash_today: number;
  cash_today_count: number;
  upi_today: number;
  upi_today_count: number;
  razorpay_today: number;
  razorpay_today_count: number;
  total_today_count: number;
  today_transactions?: DailyTransactionItem[];
}

export interface DailyHistoryRow {
  date: string;
  date_label: string;
  total_amount: number;
  cash_amount: number;
  cash_count: number;
  upi_amount: number;
  upi_count: number;
  razorpay_amount: number;
  razorpay_count: number;
  total_count: number;
  transactions: DailyTransactionItem[];
}

interface DailyCollectionSectionProps {
  today?: TodayIstBreakdown;
  dailyHistory?: DailyHistoryRow[];
  showHistoryTable?: boolean;
  theme?: "navy" | "teal";
}

export function DailyCollectionSection({
  today,
  dailyHistory = [],
  showHistoryTable = false,
  theme = "navy",
}: DailyCollectionSectionProps) {
  const [selectedDay, setSelectedDay] = useState<DailyHistoryRow | null>(null);

  const todayData: TodayIstBreakdown = today || {
    date: "",
    date_label: "Today",
    timezone: "Asia/Kolkata",
    total_today: 0,
    cash_today: 0,
    cash_today_count: 0,
    upi_today: 0,
    upi_today_count: 0,
    razorpay_today: 0,
    razorpay_today_count: 0,
    total_today_count: 0,
    today_transactions: [],
  };

  const accentBadge =
    theme === "teal"
      ? "bg-teal-50 border-teal-200 text-teal-900"
      : "bg-blue-50 border-blue-200 text-[#1E3A8A]";

  const accentTotalText =
    theme === "teal" ? "text-[#0F766E]" : "text-[#0A1F44]";

  const handleOpenTodayModal = () => {
    setSelectedDay({
      date: todayData.date || "Today",
      date_label: todayData.date_label || "Today",
      total_amount: todayData.total_today,
      cash_amount: todayData.cash_today,
      cash_count: todayData.cash_today_count,
      upi_amount: todayData.upi_today,
      upi_count: todayData.upi_today_count,
      razorpay_amount: todayData.razorpay_today,
      razorpay_count: todayData.razorpay_today_count,
      total_count: todayData.total_today_count,
      transactions: todayData.today_transactions || [],
    });
  };

  return (
    <div className="space-y-5">
      {/* 1. Prominent Today's Collection (IST Auto-Midnight Reset) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(10,31,68,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                Today&apos;s Collection
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${accentBadge}`}
              >
                <Clock className="h-3 w-3" />
                {todayData.date_label} • IST
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Filtered strictly for today (00:00–23:59 IST) — resets
              automatically to ₹0 at midnight while preserving all historical
              records.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenTodayModal}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 self-start sm:self-auto cursor-pointer"
          >
            <span>View Today&apos;s Breakdown</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Today */}
          <button
            type="button"
            onClick={handleOpenTodayModal}
            className="text-left rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100/70 p-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Total Today
              </span>
              <CalendarDays className={`h-4 w-4 ${accentTotalText}`} />
            </div>
            <p className={`mt-2 text-2xl sm:text-3xl font-black tracking-tight ${accentTotalText}`}>
              ₹{(todayData.total_today || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {todayData.total_today_count || 0} verified{" "}
              {todayData.total_today_count === 1 ? "payment" : "payments"} today
            </p>
          </button>

          {/* Cash Today */}
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                Cash Today
              </span>
              <Banknote className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-emerald-700">
              ₹{(todayData.cash_today || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-emerald-800/80">
              {todayData.cash_today_count || 0} cash{" "}
              {todayData.cash_today_count === 1 ? "receipt" : "receipts"}
            </p>
          </div>

          {/* UPI Today */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                UPI Today
              </span>
              <Smartphone className="h-4 w-4 text-[#1D4ED8]" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-[#1D4ED8]">
              ₹{(todayData.upi_today || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-[#1E3A8A]/80">
              {todayData.upi_today_count || 0} UPI{" "}
              {todayData.upi_today_count === 1 ? "receipt" : "receipts"}
              {todayData.razorpay_today > 0
                ? ` • +₹${todayData.razorpay_today.toLocaleString("en-IN")} Razorpay`
                : ""}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Super Admin Stored Date-Wise Daily Collection Table (Click any amount for breakdown) */}
      {showHistoryTable && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(10,31,68,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="text-base font-extrabold text-[#0A1F44]">
                Daily Collection Log (Date-Wise History)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Every day&apos;s collection is preserved in the database after
                midnight reset. Click any date&apos;s collected amount to view
                its Cash / UPI / Razorpay breakdown and receipts.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 self-start sm:self-auto">
              {dailyHistory.length}{" "}
              {dailyHistory.length === 1 ? "day" : "days"} recorded
            </span>
          </div>

          {dailyHistory.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No daily fee collections recorded yet since December 2026. Once
              payments are collected, each date will appear here automatically.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Date (IST)</th>
                    <th className="py-3 px-4">Receipts</th>
                    <th className="py-3 px-4 text-right">Cash</th>
                    <th className="py-3 px-4 text-right">UPI</th>
                    <th className="py-3 px-4 text-right">Razorpay</th>
                    <th className="py-3 px-4 text-right">
                      Total Collected (Click)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dailyHistory.slice(0, 31).map((row) => (
                    <tr
                      key={row.date}
                      className="hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {row.date_label}
                        {row.date === todayData.date && (
                          <span className="ml-2 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                            TODAY
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {row.total_count}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-700">
                        ₹{row.cash_amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#1D4ED8]">
                        ₹{row.upi_amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-amber-700">
                        ₹{row.razorpay_amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedDay(row)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0A1F44] hover:bg-[#1D4ED8] text-white px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer"
                          title="Click to inspect full breakdown for this date"
                        >
                          <span>₹{row.total_amount.toLocaleString("en-IN")}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#E8CF7A]" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* 3. Clickable Date Breakdown Modal */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                  Daily Collection Breakdown (IST)
                </span>
                <h3 className="text-lg font-extrabold text-[#0A1F44]">
                  {selectedDay.date_label} ({selectedDay.date})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mode Split Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] font-bold uppercase text-slate-500">
                  Total Collected
                </span>
                <p className="mt-1 text-lg font-black text-[#0A1F44]">
                  ₹{selectedDay.total_amount.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-slate-500">
                  {selectedDay.total_count} receipts
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <span className="text-[10px] font-bold uppercase text-emerald-800 flex items-center gap-1">
                  <Banknote className="h-3 w-3" /> Cash
                </span>
                <p className="mt-1 text-lg font-black text-emerald-700">
                  ₹{selectedDay.cash_amount.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-emerald-800/80">
                  {selectedDay.cash_count} receipts
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
                <span className="text-[10px] font-bold uppercase text-[#1E3A8A] flex items-center gap-1">
                  <Smartphone className="h-3 w-3" /> UPI
                </span>
                <p className="mt-1 text-lg font-black text-[#1D4ED8]">
                  ₹{selectedDay.upi_amount.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-[#1E3A8A]/80">
                  {selectedDay.upi_count} receipts
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <span className="text-[10px] font-bold uppercase text-amber-800 flex items-center gap-1">
                  <CreditCard className="h-3 w-3" /> Razorpay
                </span>
                <p className="mt-1 text-lg font-black text-amber-700">
                  ₹{selectedDay.razorpay_amount.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-amber-800/80">
                  {selectedDay.razorpay_count} receipts
                </p>
              </div>
            </div>

            {/* Individual Transactions on that Date */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Receipts Collected on {selectedDay.date_label}
              </p>
              {selectedDay.transactions.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-slate-50 py-6 text-center text-xs text-slate-500">
                  No transactions recorded on this date.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {selectedDay.transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">
                          {tx.student_name}{" "}
                          <span className="font-mono text-[11px] text-[#1E3A8A]">
                            ({tx.student_id || "—"})
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Invoice{" "}
                          <span className="font-mono font-bold text-slate-700">
                            {tx.invoice_number || "—"}
                          </span>{" "}
                          • {tx.month_year} • {tx.mode_bucket} • By{" "}
                          {tx.generated_by_name || "Admin"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-extrabold text-emerald-700">
                          ₹{tx.amount.toLocaleString("en-IN")}
                        </span>
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(tx.id)}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-[#1E3A8A]"
                          title="Print Bill"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </a>
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(tx.id)}/receipt.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700"
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
