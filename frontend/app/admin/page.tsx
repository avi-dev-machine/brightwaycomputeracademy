"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  UserCheck,
  UserCog,
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  CalendarOff,
  FileText,
  Activity,
  Plus,
  Calendar,
  Loader2,
  X,
  Save,
  ShieldCheck,
  Printer,
  Download,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";
import { CardSkeleton } from "@/components/ui/skeleton";
import { StudentDirectoryTable } from "@/components/students/student-directory-table";
import { getDefaultActiveBillingPeriod } from "@/lib/utils";
import {
  PaymentModeAnalytics,
  type PaymentModeBreakdown,
} from "@/components/dashboard/payment-mode-analytics";
import {
  DailyCollectionSection,
  type TodayIstBreakdown,
  type DailyHistoryRow,
} from "@/components/dashboard/daily-collection-section";

interface DashboardAnalytics {
  active_month: string;
  active_month_label: string;
  year: number;
  total_students: number;
  active_students: number;
  inactive_students: number;
  total_fee_admins?: number;
  active_fee_admins?: number;
  paid_students_count: number;
  unpaid_students_count: number;
  absent_students_count: number;
  total_monthly_absences: number;
  total_paid_invoices: number;
  today_revenue_collected?: number;
  today_transactions_count?: number;
  today_ist_breakdown?: TodayIstBreakdown;
  daily_collection_history?: DailyHistoryRow[];
  pending_admissions_count?: number;
  monthly_revenue_collected: number;
  monthly_pending_dues: number;
  all_time_revenue_collected: number;
  payment_mode_breakdown?: PaymentModeBreakdown;
  all_time_payment_mode_breakdown?: PaymentModeBreakdown;
  monthly_breakdown?: Record<
    string,
    {
      month_year: string;
      month_label: string;
      paid_count: number;
      collected_amount: number;
    }
  >;
  yearly_breakdown?: Array<{
    year: string;
    paid_count: number;
    collected_amount: number;
  }>;
  recent_payment_activity?: Array<{
    id: string;
    student_id: string;
    student_name: string;
    course?: string;
    month_year: string;
    amount: number;
    payment_mode?: string;
    invoice_number?: string;
    generated_by_name?: string;
    generated_by_admin_id?: string;
    payment_date?: string;
  }>;
  recent_activity_logs?: Array<{
    id: string;
    actor?: string;
    actor_admin_id?: string;
    role?: string;
    action: string;
    target: string;
    details?: string;
    created_at: string;
  }>;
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

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const defaultPeriod = getDefaultActiveBillingPeriod();

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [selectedYear, setSelectedYear] = useState(defaultPeriod.yearStr);
  const [selectedMonthNum, setSelectedMonthNum] = useState(defaultPeriod.monthNum);
  const activeMonth = `${selectedYear}-${selectedMonthNum}`;

  // Pending Admission Requests Modal State
  const [showAdmissionsModal, setShowAdmissionsModal] = useState(false);
  const [processingAdmId, setProcessingAdmId] = useState<string | null>(null);

  const { data: pendingAdmissions } = useQuery<
    Array<{
      id: string;
      application_number: string;
      student_name: string;
      parent_name?: string;
      contact_number: string;
      course: string;
      course_name?: string;
      address?: string;
      created_at: string;
    }>
  >({
    queryKey: ["admin", "admissions", "PENDING"],
    queryFn: () =>
      api.get("/v1/admin/admissions", {
        status: "PENDING",
      }),
    enabled: isSuperAdmin,
  });

  const handleQuickApproveAdmission = async (adm: {
    id: string;
    student_name: string;
  }) => {
    setProcessingAdmId(adm.id);
    try {
      const res = await api.post<{
        student_id: string;
        password: string;
        whatsapp_delivery_status?: string;
        whatsapp_url?: string | null;
      }>(`/v1/admin/admissions/${adm.id}/approve`, {
        monthly_fee: 600,
      });
      toast({
        type: "success",
        title: `Approved ${adm.student_name}`,
        description: `Student ID: ${res.student_id} | Passcode: ${res.password} • WhatsApp: ${res.whatsapp_delivery_status || "READY"}`,
      });
      if (res.whatsapp_delivery_status !== "SENT" && res.whatsapp_url) {
        window.open(res.whatsapp_url, "_blank", "noopener,noreferrer");
      }
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Approval Failed",
        description:
          err instanceof Error ? err.message : "Could not approve admission.",
      });
    } finally {
      setProcessingAdmId(null);
    }
  };

  const handleQuickDisapproveAdmission = async (adm: {
    id: string;
    student_name: string;
  }) => {
    setProcessingAdmId(adm.id);
    try {
      await api.post(`/v1/admin/admissions/${adm.id}/reject`, {});
      toast({
        type: "success",
        title: "Application Disapproved",
        description: `${adm.student_name} has been marked as rejected.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Action Failed",
        description:
          err instanceof Error ? err.message : "Could not disapprove admission.",
      });
    } finally {
      setProcessingAdmId(null);
    }
  };

  // Super Admin Add Student Modal State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newContact, setNewContact] = useState("");
  const [newCourse, setNewCourse] = useState("CERT");
  const [newCourseName, setNewCourseName] = useState("");
  const [newParentName, setNewParentName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newAdmissionDate, setNewAdmissionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [newMonthlyFee, setNewMonthlyFee] = useState("600");
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardAnalytics>(
    {
      queryKey: ["admin", "dashboard", activeMonth],
      queryFn: () =>
        api.get<DashboardAnalytics>("/v1/admin/dashboard", {
          month: activeMonth,
        }),
    }
  );

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast({
        type: "error",
        title: "Student Name Required",
        description: "Please enter the student's full name.",
      });
      return;
    }
    setIsCreatingStudent(true);
    try {
      const created = await api.post<{ id: string; name: string }>(
        "/v1/admin/students",
        {
          name: newName.trim(),
          student_id: newStudentId.trim().toUpperCase(),
          contact_number: newContact.trim(),
          course: newCourse,
          course_name: newCourseName.trim(),
          parent_name: newParentName.trim(),
          dob: newDob.trim(),
          address: newAddress.trim(),
          admission_date: newAdmissionDate,
          monthly_fee: Number(newMonthlyFee) || 600,
          active: true,
        }
      );
      toast({
        type: "success",
        title: "Student Enrolled",
        description: `Added ${created.name} to the student directory.`,
      });
      setShowAddStudentModal(false);
      setNewName("");
      setNewStudentId("");
      setNewContact("");
      setNewParentName("");
      setNewDob("");
      setNewAddress("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Could Not Add Student",
        description:
          err instanceof Error ? err.message : "Failed to create student.",
      });
    } finally {
      setIsCreatingStudent(false);
    }
  };

  // ===========================================================================
  // FEE ADMIN WORKSPACE DASHBOARD
  // ===========================================================================
  if (!isSuperAdmin) {
    return (
      <div className="space-y-6">
        {/* Classy Gradient Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0A1F44] via-[#133883] to-[#1D4ED8] p-6 sm:p-7 text-white shadow-[0_14px_36px_rgba(10,31,68,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-[#E8CF7A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Fee Admin Workspace • {user?.display_name} ({user?.admin_id || "ADM001"})
            </span>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Fee Collection &amp; Billing Desk
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/85 mt-1 max-w-2xl">
              Track verified monthly collections, review payment modes, and
              manage student invoices cleanly from December 2026 onward.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 backdrop-blur-md px-3 py-2">
              <Calendar className="h-4 w-4 text-[#E8CF7A]" />
              <select
                value={selectedMonthNum}
                onChange={(e) => setSelectedMonthNum(e.target.value)}
                className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
              >
                {MONTHS_LIST.map((m) => (
                  <option key={m.num} value={m.num} className="text-slate-900">
                    {m.name}
                  </option>
                ))}
              </select>
              <span className="text-white/30">|</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
              >
                {defaultPeriod.availableYearStrings.map((yr) => (
                  <option key={yr} value={yr} className="text-slate-900">
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 1: Overall Collection Overview */}
        {statsLoading || !stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_16px_rgba(10,31,68,0.03)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Total Fee Collection
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-[#0A1F44]">
                    <Wallet className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black tracking-tight text-[#0A1F44]">
                  ₹{(stats.all_time_revenue_collected || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.total_paid_invoices || 0} verified invoices since Dec 2026
                </p>
              </div>

              <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 shadow-[0_4px_16px_rgba(10,31,68,0.03)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                    {stats.active_month_label}
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-[#1D4ED8]">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black tracking-tight text-[#1E3A8A]">
                  ₹{(stats.monthly_revenue_collected || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {stats.paid_students_count || 0} students paid this month
                </p>
              </div>

              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5 shadow-[0_4px_16px_rgba(10,31,68,0.03)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                    Pending Dues
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                    <AlertCircle className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black tracking-tight text-rose-700">
                  ₹{(stats.monthly_pending_dues || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-rose-700/90">
                  {stats.unpaid_students_count || 0} unpaid in {stats.active_month_label}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-[0_4px_16px_rgba(10,31,68,0.03)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Today&apos;s Collection
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-black tracking-tight text-emerald-700">
                  ₹{(stats.today_revenue_collected || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs text-emerald-800/80">
                  {stats.today_transactions_count || 0} payments recorded today
                </p>
              </div>
            </div>

            {/* Section 2: Collection by Payment Mode (Cash, UPI, Razorpay) */}
            <PaymentModeAnalytics
              monthLabel={stats.active_month_label}
              monthBreakdown={stats.payment_mode_breakdown}
              allTimeBreakdown={stats.all_time_payment_mode_breakdown}
            />
          </>
        )}

        {/* Student Directory */}
        <StudentDirectoryTable />
      </div>
    );
  }

  // ===========================================================================
  // SUPER ADMIN EXECUTIVE DASHBOARD
  // ===========================================================================
  const monthlySummaries = stats?.monthly_breakdown
    ? Object.values(stats.monthly_breakdown).sort((a, b) =>
        b.month_year.localeCompare(a.month_year)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Executive Gradient Header */}
      <div className="rounded-3xl bg-gradient-to-r from-[#071633] via-[#113175] to-[#1D4ED8] p-6 sm:p-7 text-white shadow-[0_14px_36px_rgba(10,31,68,0.18)] flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-[#E8CF7A]/40 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-[#E8CF7A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin • {user?.display_name || "Abhijit Paul"} ({user?.email || "rgycsm.kolkata@gmail.com"})
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Academy Financial &amp; Operations Overview
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/85 mt-1 max-w-2xl">
            Live database-reconciled fee collections starting December 2026,
            payment-mode analytics, student enrollment, and audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start xl:self-auto">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/20 backdrop-blur-md px-3 py-2">
            <Calendar className="h-4 w-4 text-[#E8CF7A]" />
            <select
              value={selectedMonthNum}
              onChange={(e) => setSelectedMonthNum(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {MONTHS_LIST.map((m) => (
                <option key={m.num} value={m.num} className="text-slate-900">
                  {m.name}
                </option>
              ))}
            </select>
            <span className="text-white/30">|</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {defaultPeriod.availableYearStrings.map((yr) => (
                <option key={yr} value={yr} className="text-slate-900">
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-blue-50 text-[#0A1F44] px-4 py-2 text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#1D4ED8]" />
            <span>Add Student</span>
          </button>

          <Link
            href="/admin/fee-admins"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-3.5 py-2 text-xs font-bold transition-colors"
          >
            <UserCog className="h-4 w-4 text-[#E8CF7A]" />
            <span>Fee Admins</span>
          </Link>
        </div>
      </div>

      {/* Section 1: Overall Collection Overview (4 Primary Financial Cards) */}
      {statsLoading || !stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_20px_rgba(10,31,68,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Fee Collection
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#0A1F44]">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-[#0A1F44]">
                ₹{(stats.all_time_revenue_collected || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                {stats.total_paid_invoices || 0} verified invoices since Dec 2026
              </p>
            </div>

            <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 shadow-[0_6px_20px_rgba(10,31,68,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A8A]">
                  {stats.active_month_label} Collection
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-[#1D4ED8]">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-[#1E3A8A]">
                ₹{(stats.monthly_revenue_collected || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1.5 text-xs text-slate-600">
                {stats.paid_students_count} paid students ({stats.active_month})
              </p>
            </div>

            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5 shadow-[0_6px_20px_rgba(10,31,68,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                  Pending Dues
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-rose-700">
                ₹{(stats.monthly_pending_dues || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1.5 text-xs text-rose-700/90">
                {stats.unpaid_students_count} unpaid students ({stats.active_month})
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-[0_6px_20px_rgba(10,31,68,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Today&apos;s Collection
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-emerald-700">
                ₹{(stats.today_revenue_collected || 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1.5 text-xs text-emerald-800/80">
                {stats.today_transactions_count || 0} payments recorded today
              </p>
            </div>
          </div>

          {/* Pending Online Admission Requests Notification Banner */}
          {pendingAdmissions && pendingAdmissions.length > 0 && (
            <div className="rounded-2xl border border-amber-300/90 bg-amber-50/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-rose-600 px-2 text-xs font-black text-white shadow-xs">
                  {pendingAdmissions.length}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-amber-950">
                    {pendingAdmissions.length} Pending Online Admission{" "}
                    {pendingAdmissions.length === 1 ? "Request" : "Requests"}
                  </p>
                  <p className="text-xs text-amber-900/80">
                    Approve to enroll into the Student Directory and send an
                    automated WhatsApp confirmation, or Disapprove to reject.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAdmissionsModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1F44] hover:bg-[#1D4ED8] text-white px-4 py-2 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                >
                  <span>Review Requests ({pendingAdmissions.length})</span>
                </button>
                <Link
                  href="/admin/admissions"
                  className="rounded-xl border border-amber-400/70 bg-white hover:bg-amber-100/60 text-amber-950 px-3.5 py-2 text-xs font-bold"
                >
                  Full Page
                </Link>
              </div>
            </div>
          )}

          {/* Section 1b: Today's Collection (IST Auto-Midnight Reset) + Clickable Date-Wise Daily Collection Table */}
          <DailyCollectionSection
            today={stats.today_ist_breakdown}
            dailyHistory={stats.daily_collection_history}
            showHistoryTable
            theme="navy"
          />

          {/* Section 2: Collection by Payment Mode (Cash, UPI, Razorpay + Donut) */}
          <PaymentModeAnalytics
            monthLabel={stats.active_month_label}
            monthBreakdown={stats.payment_mode_breakdown}
            allTimeBreakdown={stats.all_time_payment_mode_breakdown}
          />

          {/* Section 3: Compact Academy & Operations Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-center justify-between shadow-2xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Students
                </p>
                <p className="text-xl font-black text-slate-900 mt-0.5">
                  {stats.total_students}
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-[#1E3A8A]">
                <Users className="h-4 w-4" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-center justify-between shadow-2xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Active Students
                </p>
                <p className="text-xl font-black text-emerald-700 mt-0.5">
                  {stats.active_students}{" "}
                  <span className="text-[11px] font-semibold text-slate-400">
                    ({stats.inactive_students || 0} inactive)
                  </span>
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <UserCheck className="h-4 w-4" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-center justify-between shadow-2xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Fee Admins
                </p>
                <p className="text-xl font-black text-[#1E3A8A] mt-0.5">
                  {stats.total_fee_admins ?? 1}{" "}
                  <span className="text-[11px] font-semibold text-slate-400">
                    ({stats.active_fee_admins ?? 1} active)
                  </span>
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <UserCog className="h-4 w-4" />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 flex items-center justify-between shadow-2xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Monthly Absences
                </p>
                <p className="text-xl font-black text-slate-800 mt-0.5">
                  {stats.absent_students_count || 0}{" "}
                  <span className="text-[11px] font-semibold text-slate-400">
                    ({stats.total_monthly_absences || 0} total)
                  </span>
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <CalendarOff className="h-4 w-4" />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Section 4: Student Directory */}
      <StudentDirectoryTable />

      {/* Monthly & Yearly Collection Summaries + Recent Transactions & Administrative Activities */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly & Yearly Collection Summaries */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#1E3A8A]" />
                <h3 className="font-display text-sm font-extrabold text-slate-900">
                  Monthly &amp; Yearly Collection Summary
                </h3>
              </div>
            </div>

            {stats.yearly_breakdown && stats.yearly_breakdown.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase text-slate-500">
                  Yearly Totals
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {stats.yearly_breakdown.slice(0, 4).map((yb) => (
                    <div
                      key={yb.year}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs"
                    >
                      <p className="font-mono font-bold text-slate-600">
                        Year {yb.year}
                      </p>
                      <p className="font-extrabold text-[#1E3A8A] text-sm">
                        ₹{yb.collected_amount.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {yb.paid_count} paid invoices
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[11px] font-extrabold uppercase text-slate-500">
                Monthly Breakdown
              </p>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                {monthlySummaries.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-500">
                    No monthly collections recorded yet.
                  </p>
                ) : (
                  monthlySummaries.slice(0, 12).map((m) => (
                    <div
                      key={m.month_year}
                      className="flex items-center justify-between px-3.5 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {m.month_label}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {m.paid_count} students paid
                        </p>
                      </div>
                      <span className="font-extrabold text-emerald-700">
                        ₹{m.collected_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#1E3A8A]" />
                <h3 className="font-display text-sm font-extrabold text-slate-900">
                  Recent Transactions
                </h3>
              </div>
              <Link
                href="/admin/receipts"
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
              {!stats.recent_payment_activity ||
              stats.recent_payment_activity.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No recent transactions recorded.
                </p>
              ) : (
                stats.recent_payment_activity.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">
                        {tx.student_name}{" "}
                        <span className="font-mono text-[11px] text-[#1E3A8A]">
                          ({tx.student_id})
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {tx.month_year} • Invoice{" "}
                        <span className="font-mono font-bold text-slate-700">
                          {tx.invoice_number || "—"}
                        </span>{" "}
                        • By {tx.generated_by_name || "Admin"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-extrabold text-emerald-700">
                        ₹{Number(tx.amount || 0).toLocaleString("en-IN")}
                      </span>
                      <a
                        href={`/api/backend/v1/payments/${encodeURIComponent(
                          tx.id
                        )}/invoice`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="View Bill"
                        className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-[#1E3A8A]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`/api/backend/v1/payments/${encodeURIComponent(
                          tx.id
                        )}/receipt.pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Download PDF"
                        className="rounded p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Administrative Activities */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#1E3A8A]" />
                <h3 className="font-display text-sm font-extrabold text-slate-900">
                  Recent Administrative Activities
                </h3>
              </div>
              <Link
                href="/admin/activity-logs"
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                All Logs
              </Link>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
              {!stats.recent_activity_logs ||
              stats.recent_activity_logs.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No administrative activities logged yet.
                </p>
              ) : (
                stats.recent_activity_logs.map((log) => (
                  <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2563EB]">
                        {String(log.action || "")}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {String(log.created_at || "")
                          .slice(0, 16)
                          .replace("T", " ")}
                      </span>
                    </div>
                    <p className="font-bold text-slate-800 truncate">
                      {String(log.target || "")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      By {String(log.actor || "Admin")}{" "}
                      {log.actor_admin_id ? `(${log.actor_admin_id})` : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Add New Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateStudent}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Super Admin • Student Enrollment
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  Enroll New Student
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student ID
                </label>
                <input
                  type="text"
                  value={newStudentId}
                  onChange={(e) =>
                    setNewStudentId(e.target.value.toUpperCase())
                  }
                  placeholder="e.g. RG240099"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Number *
                </label>
                <input
                  type="text"
                  required
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Course *
                </label>
                <select
                  value={newCourse}
                  onChange={(e) => {
                    setNewCourse(e.target.value);
                    setNewCourseName("");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="CERT">CERT</option>
                  <option value="NON-CERT">NON-CERT</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                {newCourse === "CERT" ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Course Name (Manual Entry for CERT)
                    </label>
                    <input
                      type="text"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      placeholder="Enter Course Name (e.g. ADOAP, DCAE, DDTP, RCIT)..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Class (1–12 in Roman for NON-CERT)
                    </label>
                    <select
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    >
                      <option value="">— Select Class (I – XII) / Professional —</option>
                      {[
                        "I",
                        "II",
                        "III",
                        "IV",
                        "V",
                        "VI",
                        "VII",
                        "VIII",
                        "IX",
                        "X",
                        "XI",
                        "XII",
                      ].map((rc) => (
                        <option key={rc} value={rc}>
                          Class {rc}
                        </option>
                      ))}
                      <option value="Professional">Professional</option>
                    </select>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Guardian / Parent Name
                </label>
                <input
                  type="text"
                  value={newParentName}
                  onChange={(e) => setNewParentName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={newDob}
                  onChange={(e) => setNewDob(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admission Date
                </label>
                <input
                  type="date"
                  value={newAdmissionDate}
                  onChange={(e) => setNewAdmissionDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Monthly Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newMonthlyFee}
                  onChange={(e) => setNewMonthlyFee(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreatingStudent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isCreatingStudent ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5 text-[#FBBF24]" />
                )}
                <span>Create Student</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending Online Admission Requests Modal (Approve + Auto-WhatsApp / Disapprove) */}
      {showAdmissionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                  Super Admin • Online Admission Verification
                </span>
                <h3 className="text-lg font-extrabold text-[#0A1F44]">
                  Pending Admission Requests ({pendingAdmissions?.length || 0})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdmissionsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!pendingAdmissions || pendingAdmissions.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                All pending admission requests have been processed.
              </p>
            ) : (
              <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                {pendingAdmissions.map((adm) => {
                  const isBusy = processingAdmId === adm.id;
                  return (
                    <div
                      key={adm.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-extrabold text-sm text-slate-900">
                            {adm.student_name}
                          </p>
                          <span className="rounded bg-blue-50 text-[#1E3A8A] px-2 py-0.5 text-[10px] font-extrabold">
                            {adm.course_name || adm.course}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {adm.application_number}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Guardian: {adm.parent_name || "—"} • Mobile:{" "}
                          <span className="font-mono font-bold text-slate-800">
                            +91 {adm.contact_number}
                          </span>
                        </p>
                        {adm.address && (
                          <p className="text-[11px] text-slate-500 truncate">
                            {adm.address}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickApproveAdmission(adm)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickDisapproveAdmission(adm)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 text-rose-700 px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Disapprove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
