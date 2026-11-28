"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { CardSkeleton } from "@/components/ui/skeleton";
import { StudentDirectoryTable } from "@/components/students/student-directory-table";

interface FeeAdminDashboardStats {
  active_month: string;
  active_month_label: string;
  year: number;
  paid_students_count: number;
  unpaid_students_count: number;
  total_paid_invoices: number;
  today_revenue_collected?: number;
  today_transactions_count?: number;
  monthly_revenue_collected: number;
  monthly_pending_dues: number;
  all_time_revenue_collected: number;
}

const MONTHS_LIST = [
  { num: "01", name: "January" },
  { num: "02", name: "February" },
  { num: "03", name: "March" },
  { num: "04", name: "April" },
  { num: "05", name: "May" },
  { num: "06", name: "June" },
  { num: "07", name: "July" },
  { num: "08", name: "August" },
  { num: "09", name: "September" },
  { num: "10", name: "October" },
  { num: "11", name: "November" },
  { num: "12", name: "December" },
];

export default function FeeAdminDashboardPage() {
  const { user } = useAuth();

  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonthNum, setSelectedMonthNum] = useState("06");
  const activeMonth = `${selectedYear}-${selectedMonthNum}`;

  const { data: stats, isLoading: statsLoading } =
    useQuery<FeeAdminDashboardStats>({
      queryKey: ["fee-admin", "dashboard", activeMonth],
      queryFn: () =>
        api.get<FeeAdminDashboardStats>("/v1/admin/dashboard", {
          month: activeMonth,
        }),
    });

  return (
    <div className="space-y-6">
      {/* Fee Admin Workspace Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-900">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
            Fee Admin Workspace • {user?.display_name} ({user?.admin_id || "ADM001"})
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
            Student Fee Collection &amp; Billing Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Find a student below and click their Name or Student ID to open their
            Student Profile, check monthly fees, collect payment, generate
            official bills, and send WhatsApp reminders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#1E3A8A]" />
          <select
            value={selectedMonthNum}
            onChange={(e) => setSelectedMonthNum(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          >
            {MONTHS_LIST.map((m) => (
              <option key={m.num} value={m.num}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          >
            {["2025", "2026", "2027"].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section 4 of changes.md: Fee Admin Dashboard Statistics (Strictly 6 Cards) */}
      {statsLoading || !stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Total Collections
              </span>
              <Wallet className="h-4 w-4 text-[#1E3A8A]" />
            </div>
            <p className="mt-2 text-xl font-black text-slate-900">
              ₹{(stats.all_time_revenue_collected || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.total_paid_invoices || 0} settled invoices
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-emerald-800">
                Today&apos;s Collections
              </span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-xl font-black text-emerald-700">
              ₹{(stats.today_revenue_collected || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700">
              {stats.today_transactions_count || 0} payments today
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-[#1E3A8A]">
                Current Month ({stats.active_month_label})
              </span>
              <TrendingUp className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-2 text-xl font-black text-[#1E3A8A]">
              ₹{(stats.monthly_revenue_collected || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Collected for {stats.active_month}
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50/40 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-red-800">
                Total Pending Payments
              </span>
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <p className="mt-2 text-xl font-black text-red-700">
              ₹{(stats.monthly_pending_dues || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[11px] text-red-700">
              Pending for {stats.active_month}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Paid Students
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-xl font-black text-emerald-700">
              {stats.paid_students_count || 0}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.active_month_label}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Unpaid Students
              </span>
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <p className="mt-2 text-xl font-black text-red-700">
              {stats.unpaid_students_count || 0}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.active_month_label}
            </p>
          </div>
        </div>
      )}

      {/* Common 4-Column Student Directory */}
      <StudentDirectoryTable basePath="/fee-admin/students" />
    </div>
  );
}
