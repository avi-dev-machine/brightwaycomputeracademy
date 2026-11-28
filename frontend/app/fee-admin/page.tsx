"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Wallet,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Plus,
  Loader2,
  X,
  Save,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonthNum, setSelectedMonthNum] = useState("06");
  const activeMonth = `${selectedYear}-${selectedMonthNum}`;

  // Add Student Modal State
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newContact, setNewContact] = useState("");
  const [newCourse, setNewCourse] = useState("CERT");
  const [newParentName, setNewParentName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newAdmissionDate, setNewAdmissionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [newMonthlyFee, setNewMonthlyFee] = useState("600");
  const [newPhotoDataUrl, setNewPhotoDataUrl] = useState<string | null>(null);
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);

  const { data: stats, isLoading: statsLoading } =
    useQuery<FeeAdminDashboardStats>({
      queryKey: ["fee-admin", "dashboard", activeMonth],
      queryFn: () =>
        api.get<FeeAdminDashboardStats>("/v1/admin/dashboard", {
          month: activeMonth,
        }),
    });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setNewPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsCreatingStudent(true);
    try {
      const created = await api.post<{ id: string; name: string }>(
        "/v1/admin/students",
        {
          name: newName.trim(),
          student_id: newStudentId.trim().toUpperCase(),
          contact_number: newContact.trim(),
          course: newCourse,
          parent_name: newParentName.trim(),
          dob: newDob.trim(),
          address: newAddress.trim(),
          admission_date: newAdmissionDate,
          monthly_fee: Number(newMonthlyFee) || 600,
          active: true,
          ...(newPhotoDataUrl ? { photo_data_url: newPhotoDataUrl } : {}),
        }
      );
      toast({
        type: "success",
        title: "Student Added",
        description: `Added ${created.name} to the Student Directory.`,
      });
      setShowAddStudentModal(false);
      setNewName("");
      setNewStudentId("");
      setNewContact("");
      setNewParentName("");
      setNewDob("");
      setNewAddress("");
      setNewPhotoDataUrl(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["fee-admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Failed to Add Student",
        description:
          err instanceof Error ? err.message : "Could not create student.",
      });
    } finally {
      setIsCreatingStudent(false);
    }
  };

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
            Student Profile, edit details or photo, check monthly fees, collect
            payment, generate official bills, and send WhatsApp reminders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#FBBF24]" />
            <span>Add New Student</span>
          </button>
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

      {/* Add New Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateStudent}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Student Enrollment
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
                  onChange={(e) => setNewCourse(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="CERT">CERT</option>
                  <option value="NON-CERT">NON-CERT</option>
                </select>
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
                  Student Photograph (Optional)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handlePhotoChange}
                  className="w-full text-xs"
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
