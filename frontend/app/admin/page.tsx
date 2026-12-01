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
  monthly_revenue_collected: number;
  monthly_pending_dues: number;
  all_time_revenue_collected: number;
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
  // FEE ADMIN SIMPLIFIED DASHBOARD (Section 4)
  // ===========================================================================
  if (!isSuperAdmin) {
    return (
      <div className="space-y-6">
        {/* Fee Admin Workspace Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Fee Admin Workspace • {user?.display_name} ({user?.admin_id || "ADM001"})
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
              Student Fee Collection &amp; Billing Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Find a student below and click their Name or Student ID to open
              their Student Profile, check monthly fees, collect payment,
              generate official bills, and send WhatsApp reminders.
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
              {defaultPeriod.availableYearStrings.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section 4: Fee Admin Dashboard Statistics (6 cards from real DB records) */}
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

        {/* Strict 4-Column Shared Student Directory */}
        <StudentDirectoryTable />
      </div>
    );
  }

  // ===========================================================================
  // SUPER ADMIN COMPREHENSIVE DASHBOARD (Section 6)
  // ===========================================================================
  const monthlySummaries = stats?.monthly_breakdown
    ? Object.values(stats.monthly_breakdown).sort((a, b) =>
        b.month_year.localeCompare(a.month_year)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Super Admin Overview Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Overview • {user?.display_name} ({user?.email || "rgycsm.kolkata@gmail.com"})
          </span>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Academy Administration &amp; Financial Overview
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete control over students, Fee Admins, payments, invoices,
            monthly absences, and audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
              {defaultPeriod.availableYearStrings.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#FBBF24]" />
            <span>Add New Student</span>
          </button>

          <Link
            href="/admin/fee-admins"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2 text-xs font-bold"
          >
            <UserCog className="h-4 w-4 text-[#1E3A8A]" />
            <span>Manage Fee Admins</span>
          </Link>
        </div>
      </div>

      {/* Section 6: Super Admin Dashboard Statistics (8 KPI Cards) */}
      {statsLoading || !stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Total Students
              </span>
              <Users className="h-4 w-4 text-[#1E3A8A]" />
            </div>
            <p className="mt-2 text-xl font-black text-slate-900">
              {stats.total_students}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Enrolled records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Active Students
              </span>
              <UserCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-xl font-black text-emerald-700">
              {stats.active_students}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {stats.inactive_students || 0} inactive
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Total Fee Admins
              </span>
              <UserCog className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-2 text-xl font-black text-[#1E3A8A]">
              {stats.total_fee_admins ?? 1}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {stats.active_fee_admins ?? 1} active accounts
            </p>
          </div>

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
            <p className="mt-0.5 text-[10px] text-slate-500">
              {stats.total_paid_invoices || 0} invoices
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
            <p className="mt-0.5 text-[10px] text-emerald-700">
              {stats.today_transactions_count || 0} payments today
            </p>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-[#1E3A8A]">
                Monthly Collections
              </span>
              <TrendingUp className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-2 text-xl font-black text-[#1E3A8A]">
              ₹{(stats.monthly_revenue_collected || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-600">
              {stats.paid_students_count} paid ({stats.active_month})
            </p>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50/40 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-red-800">
                Pending Payments
              </span>
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <p className="mt-2 text-xl font-black text-red-700">
              ₹{(stats.monthly_pending_dues || 0).toLocaleString("en-IN")}
            </p>
            <p className="mt-0.5 text-[10px] text-red-700">
              {stats.unpaid_students_count} unpaid ({stats.active_month})
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">
                Absent for Month
              </span>
              <CalendarOff className="h-4 w-4 text-slate-600" />
            </div>
            <p className="mt-2 text-xl font-black text-slate-800">
              {stats.absent_students_count || 0}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {stats.total_monthly_absences || 0} total exemptions
            </p>
          </div>
        </div>
      )}

      {/* Strict 4-Column Shared Student Directory */}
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
                      <option value="">— Select Class (I – XII) —</option>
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
    </div>
  );
}
