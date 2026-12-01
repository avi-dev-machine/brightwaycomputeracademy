"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarOff,
  CheckCircle2,
  AlertTriangle,
  UserX,
  Plus,
  Trash2,
  MessageSquare,
  Loader2,
  ShieldCheck,
  Search,
  Filter,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { CardSkeleton } from "@/components/ui/skeleton";
import { getDefaultActiveBillingPeriod } from "@/lib/utils";

interface TeacherNotificationInfo {
  id: string;
  teacher_name: string;
  teacher_contact: string;
  student_name: string;
  student_id: string;
  month_year: string;
  month_label: string;
  confirmed_status: string;
  admin_name: string;
  admin_id: string;
  admin_role: string;
  delivery_status: string;
  whatsapp_url?: string | null;
  message: string;
  created_at: string;
}

interface MonthlyAbsenceItem {
  id: string;
  student_key: string;
  student_id: string;
  student_name: string;
  course: string;
  month_year: string;
  month_label: string;
  status: "ABSENT FOR MONTH" | "PENDING CONFIRMATION";
  reported_by_teacher: string;
  teacher_contact?: string;
  reason: string;
  remarks?: string;
  exempted_fee_amount: number;
  recorded_by_name: string;
  recorded_by_admin_id: string;
  recorded_by_role: string;
  has_consecutive_absence?: boolean;
  total_absent_months_for_student?: number;
  teacher_notification?: TeacherNotificationInfo | null;
  created_at: string;
  updated_at: string;
}

interface MonthlyAbsenceResponse {
  total_absent_students: number;
  total_fee_exempted_students: number;
  total_exempted_amount: number;
  consecutive_absent_students_count: number;
  pending_confirmation_count: number;
  items: MonthlyAbsenceItem[];
  notification_logs: TeacherNotificationInfo[];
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

export default function MonthlyAbsenceTrackerPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const defaultPeriod = getDefaultActiveBillingPeriod();

  // Filter State (Section 4 Required Filters)
  const [filterYear, setFilterYear] = useState<string>(defaultPeriod.yearStr);
  const [filterMonthNum, setFilterMonthNum] = useState<string>("ALL");
  const [filterStudentName, setFilterStudentName] = useState<string>("");
  const [filterStudentId, setFilterStudentId] = useState<string>("");
  const [filterCourse, setFilterCourse] = useState<string>("ALL");
  const [filterTeacher, setFilterTeacher] = useState<string>("");
  const [filterAdmin, setFilterAdmin] = useState<string>("");

  // Record Monthly Absence Form State
  const [studentIdentifier, setStudentIdentifier] = useState("");
  const [absenceYear, setAbsenceYear] = useState(defaultPeriod.yearStr);
  const [absenceMonthNum, setAbsenceMonthNum] = useState(defaultPeriod.monthNum);
  const [absenceStatus, setAbsenceStatus] = useState<
    "ABSENT FOR MONTH" | "PENDING CONFIRMATION"
  >("ABSENT FOR MONTH");
  const [teacherName, setTeacherName] = useState("");
  const [teacherContact, setTeacherContact] = useState("");
  const [reason, setReason] = useState("Not attending classes for the entire month");
  const [remarks, setRemarks] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  const monthYearParam =
    filterMonthNum === "ALL" ? undefined : `${filterYear}-${filterMonthNum}`;

  const { data: absenceData, isLoading } = useQuery<MonthlyAbsenceResponse>({
    queryKey: [
      "admin",
      "absences",
      filterYear,
      filterMonthNum,
      filterStudentName,
      filterStudentId,
      filterCourse,
      filterTeacher,
      filterAdmin,
    ],
    queryFn: () =>
      api.get<MonthlyAbsenceResponse>("/v1/admin/absences", {
        year: Number(filterYear),
        month_year: monthYearParam,
        student_name: filterStudentName.trim() || undefined,
        student_id: filterStudentId.trim() || undefined,
        course: filterCourse !== "ALL" ? filterCourse : undefined,
        teacher: filterTeacher.trim() || undefined,
        recorded_by_admin: filterAdmin.trim() || undefined,
      }),
  });

  const handleRecordAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentIdentifier.trim() || !teacherName.trim()) {
      toast({
        type: "error",
        title: "Missing Required Fields",
        description: "Please enter Student ID / Name and Reporting Teacher's Name.",
      });
      return;
    }

    setIsRecording(true);
    const targetMonth = `${absenceYear}-${absenceMonthNum}`;
    try {
      const res = await api.post<MonthlyAbsenceItem>("/v1/admin/absences", {
        student_id: studentIdentifier.trim(),
        month_year: targetMonth,
        status: absenceStatus,
        reported_by_teacher: teacherName.trim(),
        teacher_contact: teacherContact.trim(),
        reason: reason.trim() || "Not attending classes",
        remarks: remarks.trim(),
      });

      toast({
        type: "success",
        title: `Marked ${res.status} (${res.month_label})`,
        description: `${res.student_name} (${res.student_id || "No ID"}) exempted from ${res.month_label} unpaid fees. Teacher notification logged.`,
      });
      setStudentIdentifier("");
      setRemarks("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Could Not Record Absence",
        description:
          err instanceof Error
            ? err.message
            : "Failed to record monthly absence.",
      });
    } finally {
      setIsRecording(false);
    }
  };

  const handleConfirmPending = async (item: MonthlyAbsenceItem) => {
    try {
      await api.patch(`/v1/admin/absences/${item.id}`, {
        status: "ABSENT FOR MONTH",
      });
      toast({
        type: "success",
        title: "Monthly Absence Confirmed",
        description: `${item.student_name} confirmed ABSENT FOR MONTH (${item.month_label}). Teacher notified.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Confirmation Failed",
        description:
          err instanceof Error ? err.message : "Could not confirm absence.",
      });
    }
  };

  const handleRevokeAbsence = async (item: MonthlyAbsenceItem) => {
    const revokeReason = window.prompt(
      `Enter reason for revoking ${item.student_name}'s absence for ${item.month_label} (reverts month to UNPAID):`,
      "Student resumed classes / admin correction"
    );
    if (!revokeReason) return;

    try {
      await api.delete(`/v1/admin/absences/${item.id}`, {
        query: { reason: revokeReason },
      });
      toast({
        type: "success",
        title: "Absence Revoked",
        description: `${item.student_name} (${item.month_label}) reverted to UNPAID with audit log.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Revoke Failed",
        description:
          err instanceof Error ? err.message : "Could not revoke absence.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] text-slate-950 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
            <CalendarOff className="h-3.5 w-3.5" />
            Section 4 • Full-Month Absence &amp; Fee Exemption System
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
            Monthly Absence Tracker &amp; Teacher Notifications
          </h1>
          <p className="text-xs text-blue-100 mt-1 max-w-3xl">
            Mark students reported by teachers as <strong>ABSENT FOR MONTH</strong> when they do not attend classes for an entire billing month. Exempts that month from UNPAID fee tracking without treating it as a payment or generating a PAID invoice, and notifies the concerned teacher.
          </p>
        </div>
      </div>

      {/* 4 Required Section 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-indigo-800">
              Total Absent Students
            </span>
            <UserX className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-indigo-900">
            {absenceData?.total_absent_students ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Confirmed ABSENT FOR MONTH records
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-emerald-800">
              Total Fee-Exempted Students
            </span>
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-800">
            {absenceData?.total_fee_exempted_students ?? 0}{" "}
            <span className="text-sm font-bold text-slate-600">
              (₹{(absenceData?.total_exempted_amount ?? 0).toLocaleString("en-IN")} exempted)
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Excluded from UNPAID dues &amp; PAID revenue
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-amber-900">
              Consecutive Monthly Absences
            </span>
            <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-black text-amber-900">
            {absenceData?.consecutive_absent_students_count ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Students absent for 2+ adjacent months
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[#1E3A8A]">
              Pending Confirmation
            </span>
            <CalendarOff className="h-5 w-5 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#1E3A8A]">
            {absenceData?.pending_confirmation_count ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Awaiting admin confirmation
          </p>
        </div>
      </div>

      {/* Record New Monthly Absence Card + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleRecordAbsence}
          className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 h-fit"
        >
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
              Teacher Report Entry
            </span>
            <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
              Record Student Monthly Absence
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Each billing month requires its own confirmation and never carries over automatically to the next month.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Student ID or Exact Student Name *
            </label>
            <input
              type="text"
              required
              value={studentIdentifier}
              onChange={(e) => setStudentIdentifier(e.target.value)}
              placeholder="e.g. RG240017 or AGNIRUDRA BASU"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Billing Year *
              </label>
              <select
                value={absenceYear}
                onChange={(e) => setAbsenceYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-extrabold text-[#1E3A8A]"
              >
                {defaultPeriod.availableYearStrings.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Absence Month *
              </label>
              <select
                value={absenceMonthNum}
                onChange={(e) => setAbsenceMonthNum(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-extrabold text-[#1E3A8A]"
              >
                {MONTHS_LIST.map((m) => (
                  <option key={m.num} value={m.num}>
                    {m.name} ({absenceYear}-{m.num})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Absence Status *
            </label>
            <select
              value={absenceStatus}
              onChange={(e) =>
                setAbsenceStatus(
                  e.target.value as "ABSENT FOR MONTH" | "PENDING CONFIRMATION"
                )
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-extrabold text-indigo-900"
            >
              <option value="ABSENT FOR MONTH">
                ABSENT FOR MONTH (Confirm &amp; Notify Teacher)
              </option>
              <option value="PENDING CONFIRMATION">
                PENDING CONFIRMATION (Draft Report)
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reported By (Teacher Name) *
              </label>
              <input
                type="text"
                required
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="e.g. Mr. S. Chatterjee"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teacher WhatsApp No.
              </label>
              <input
                type="text"
                value={teacherContact}
                onChange={(e) => setTeacherContact(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Reason *
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Not attending classes for the entire month"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Remarks (Optional)
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Additional notes"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={isRecording}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white py-3 px-4 text-xs font-extrabold shadow-sm cursor-pointer"
          >
            {isRecording ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#FBBF24]" />
            ) : (
              <Plus className="h-4 w-4 text-[#FBBF24]" />
            )}
            <span>Confirm Monthly Absence Record</span>
          </button>
        </form>

        {/* Filters & Monthly Absence Directory */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 4 Required Filters Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
              <Filter className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>
                Filter Monthly Absences (Month, Year, Student, ID, Course, Teacher, Fee Admin)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-[#1E3A8A]"
              >
                {defaultPeriod.availableYearStrings.map((yr) => (
                  <option key={yr} value={yr}>
                    Year: {yr}
                  </option>
                ))}
              </select>

              <select
                value={filterMonthNum}
                onChange={(e) => setFilterMonthNum(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-[#1E3A8A]"
              >
                <option value="ALL">All 12 Months</option>
                {MONTHS_LIST.map((m) => (
                  <option key={m.num} value={m.num}>
                    {m.name}
                  </option>
                ))}
              </select>

              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-bold text-[#1E3A8A]"
              >
                <option value="ALL">All Categories</option>
                <option value="CERT">CERT</option>
                <option value="NON-CERT">NON-CERT</option>
              </select>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filterStudentName}
                  onChange={(e) => setFilterStudentName(e.target.value)}
                  placeholder="Student Name..."
                  className="w-full rounded-xl border border-slate-300 pl-8 pr-2.5 py-2 text-xs"
                />
              </div>

              <input
                type="text"
                value={filterStudentId}
                onChange={(e) => setFilterStudentId(e.target.value)}
                placeholder="Student ID..."
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-mono"
              />

              <input
                type="text"
                value={filterTeacher}
                onChange={(e) => setFilterTeacher(e.target.value)}
                placeholder="Teacher Name..."
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <input
                type="text"
                value={filterAdmin}
                onChange={(e) => setFilterAdmin(e.target.value)}
                placeholder="Filter by Fee Admin who recorded the absence (Name or Admin ID)..."
                className="w-full sm:w-80 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  setFilterMonthNum("ALL");
                  setFilterStudentName("");
                  setFilterStudentId("");
                  setFilterCourse("ALL");
                  setFilterTeacher("");
                  setFilterAdmin("");
                }}
                className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Monthly Absences Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
              Recorded Monthly Absences ({absenceData?.items.length ?? 0})
            </h2>

            {isLoading || !absenceData ? (
              <CardSkeleton />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1E3A8A] text-white uppercase">
                    <tr>
                      <th className="py-3 px-3.5 font-extrabold">Student</th>
                      <th className="py-3 px-3 font-extrabold">Month</th>
                      <th className="py-3 px-3 font-extrabold">Status</th>
                      <th className="py-3 px-3 font-extrabold">
                        Reported By Teacher
                      </th>
                      <th className="py-3 px-3 font-extrabold">
                        Recorded By Admin
                      </th>
                      <th className="py-3 px-3 font-extrabold">
                        Teacher Notification
                      </th>
                      <th className="py-3 px-3 text-right font-extrabold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {absenceData.items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-slate-400"
                        >
                          No monthly absence records match the selected filters.
                        </td>
                      </tr>
                    ) : (
                      absenceData.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3.5">
                            <p className="font-extrabold text-slate-900">
                              {item.student_name}
                            </p>
                            <p className="font-mono text-[11px] font-bold text-[#1E3A8A]">
                              {item.student_id || "Unassigned ID"} •{" "}
                              {item.course}
                            </p>
                            {item.has_consecutive_absence && (
                              <span className="mt-1 inline-flex items-center gap-1 rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-[10px] font-extrabold">
                                <AlertTriangle className="h-3 w-3" />
                                Consecutive Absence (
                                {item.total_absent_months_for_student} mos)
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-extrabold text-slate-900">
                              {item.month_label}
                            </p>
                            <p className="text-[11px] text-emerald-700 font-bold">
                              Exempt: ₹{item.exempted_fee_amount}
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                                item.status === "ABSENT FOR MONTH"
                                  ? "bg-indigo-100 text-indigo-900"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {item.status}
                            </span>
                            <p className="text-[11px] text-slate-500 mt-0.5 max-w-[160px] truncate">
                              {item.reason}
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-bold text-slate-900">
                              {item.reported_by_teacher}
                            </p>
                            {item.teacher_contact && (
                              <p className="font-mono text-[11px] text-slate-500">
                                {item.teacher_contact}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-bold text-slate-900">
                              {item.recorded_by_name}
                            </p>
                            <p className="font-mono text-[10px] text-[#1E3A8A] font-bold">
                              ID: {item.recorded_by_admin_id} ({item.recorded_by_role})
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            {item.teacher_notification ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {item.teacher_notification.delivery_status}
                                </span>
                                {item.teacher_notification.whatsapp_url && (
                                  <div>
                                    <a
                                      href={item.teacher_notification.whatsapp_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 hover:underline"
                                    >
                                      <MessageSquare className="h-3 w-3" />
                                      <span>Send WhatsApp</span>
                                    </a>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                Pending confirmation
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right space-x-1.5">
                            {item.status === "PENDING CONFIRMATION" && (
                              <button
                                type="button"
                                onClick={() => handleConfirmPending(item)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-extrabold cursor-pointer"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Confirm</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRevokeAbsence(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                              title="Revoke absence and revert month to UNPAID"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Revoke</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Teacher Notification Delivery Logs */}
          {absenceData?.notification_logs &&
            absenceData.notification_logs.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Teacher Absence Confirmation Notification Delivery Logs (
                  {absenceData.notification_logs.length})
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-64">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">Time</th>
                        <th className="py-2.5 px-3 font-bold">Teacher</th>
                        <th className="py-2.5 px-3 font-bold">
                          Student &amp; Month
                        </th>
                        <th className="py-2.5 px-3 font-bold">
                          Confirmed By Admin
                        </th>
                        <th className="py-2.5 px-3 font-bold">
                          Delivery Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {absenceData.notification_logs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                            {log.created_at?.slice(0, 16).replace("T", " ")}
                          </td>
                          <td className="py-2 px-3 font-bold text-slate-900">
                            {log.teacher_name}
                          </td>
                          <td className="py-2 px-3">
                            <strong>{log.student_name}</strong> ({log.student_id}) •{" "}
                            {log.month_label}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px]">
                            {log.admin_name} ({log.admin_id})
                          </td>
                          <td className="py-2 px-3">
                            <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                              {log.delivery_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
