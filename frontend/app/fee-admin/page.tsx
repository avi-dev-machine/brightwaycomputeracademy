"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  Plus,
  Loader2,
  X,
  Save,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";
import { StudentDirectoryTable } from "@/components/students/student-directory-table";
import {
  DailyCollectionSection,
  type TodayIstBreakdown,
} from "@/components/dashboard/daily-collection-section";
import { CameraPhotoCapture } from "@/components/ui/camera-photo-capture";

const ROMAN_CLASSES = [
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
];

export default function FeeAdminDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Add Student Modal State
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
  const [newPhotoDataUrl, setNewPhotoDataUrl] = useState<string | null>(null);
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);

  const { data: dailySummary } = useQuery<{ today: TodayIstBreakdown }>({
    queryKey: ["fee-admin", "daily-summary"],
    queryFn: () =>
      api.get<{ today: TodayIstBreakdown }>("/v1/reports/daily-summary"),
  });

  const handlePhotoFile = (file: File) => {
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
          course_name: newCourseName.trim(),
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
      setNewCourseName("");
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
      {/* Fee Admin Workspace Header (Distinct Deep Teal / Emerald Palette) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#042F2E] via-[#0D4F4C] to-[#0F766E] p-6 sm:p-7 text-white shadow-[0_14px_36px_rgba(4,47,46,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-emerald-300/40 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Fee Admin Desk • {user?.display_name} ({user?.admin_id || "ADM001"})
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Student Fee Collection &amp; Billing Workspace
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/85 mt-1 max-w-2xl">
            Search any student below to open their profile, check monthly fees,
            collect Cash/UPI payments, generate official bills, and send WhatsApp
            or SMS receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#042F2E] px-4 py-2.5 text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#042F2E]" />
            <span>Add New Student</span>
          </button>
        </div>
      </div>

      {/* Today's Collection (IST Auto-Midnight Reset: Total / Cash / UPI) */}
      <DailyCollectionSection today={dailySummary?.today} theme="teal" />

      {/* Common Student Directory Table */}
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
                  placeholder="e.g. RG24XXXX"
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
                      {ROMAN_CLASSES.map((rc) => (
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
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Student Photograph (Camera or File)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <CameraPhotoCapture
                    accent="teal"
                    compact
                    onFileSelected={handlePhotoFile}
                  />
                  {newPhotoDataUrl && (
                    <span className="text-[11px] font-bold text-emerald-700">
                      ✓ Photo attached
                    </span>
                  )}
                </div>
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
