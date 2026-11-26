"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  Power,
  Database,
  Activity,
  Loader2,
  Download,
  Users,
  KeyRound,
  CheckCircle2,
  Ban,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/providers/auth-provider";

interface AdminUserItem {
  id: string;
  admin_id: string;
  username: string;
  full_name: string;
  display_name: string;
  email: string;
  contact_number?: string;
  role: "SUPER_ADMIN" | "ADMIN";
  role_label: string;
  active: boolean;
  created_at?: string;
}

interface SystemSettingsData {
  online_admissions_enabled: boolean;
  online_fee_payment_enabled: boolean;
  student_id_download_enabled: boolean;
  photo_albums_visible_to_students: boolean;
  fee_reminders_enabled: boolean;
  institute_address?: string;
  institute_phone?: string;
  updated_by?: string;
  updated_at?: string;
}

interface ActivityLogItem {
  id: string;
  actor?: string;
  actor_name?: string;
  actor_admin_id?: string;
  role?: string;
  actor_role?: string;
  action: string;
  target: string;
  details?: string | Record<string, unknown>;
  created_at: string;
}

function formatLogDetails(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "object") {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return "";
    return entries.map(([k, v]) => `${k}=${String(v ?? "")}`).join(", ");
  }
  return String(val);
}

export default function SuperAdminSettingsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  // Self password change form (available to both Fee Admin & Super Admin)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isChangingSelfPwd, setIsChangingSelfPwd] = useState(false);

  // Section 3: Create Fee Admin Form
  const [fullName, setFullName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [role, setRole] = useState<"ADMIN" | "SUPER_ADMIN">("ADMIN");
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);

  const { data: adminsData, isLoading: adminsLoading } = useQuery<
    AdminUserItem[] | { items: AdminUserItem[] }
  >({
    queryKey: ["admin", "users"],
    queryFn: () =>
      api.get<AdminUserItem[] | { items: AdminUserItem[] }>("/v1/admin/admins"),
    enabled: isSuperAdmin,
  });

  const { data: settings } = useQuery<SystemSettingsData>({
    queryKey: ["admin", "settings"],
    queryFn: () => api.get<SystemSettingsData>("/v1/admin/settings"),
    enabled: isSuperAdmin,
  });

  const { data: logsData } = useQuery<
    ActivityLogItem[] | { items: ActivityLogItem[] }
  >({
    queryKey: ["admin", "activity-logs"],
    queryFn: () =>
      api.get<ActivityLogItem[] | { items: ActivityLogItem[] }>(
        "/v1/admin/activity-logs?limit=60"
      ),
    enabled: isSuperAdmin,
  });

  const handleSelfPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      toast({
        type: "error",
        title: "Invalid Password",
        description: "New password must be at least 6 characters.",
      });
      return;
    }
    setIsChangingSelfPwd(true);
    try {
      await api.post("/v1/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword.trim(),
      });
      setCurrentPassword("");
      setNewPassword("");
      toast({
        type: "success",
        title: "Password Updated",
        description: "Your administrator password has been changed securely.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Password Change Failed",
        description:
          err instanceof Error
            ? err.message
            : "Current password is incorrect.",
      });
    } finally {
      setIsChangingSelfPwd(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] p-6 sm:p-8 text-white shadow-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-[#FBBF24]/40 px-3 py-1 text-xs font-bold text-[#FBBF24]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Fee Admin Profile &amp; Security
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold">
            {user?.display_name} ({user?.admin_id || "ADM001"} •{" "}
            {user?.role_label || "FEE ADMIN"})
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Your Admin ID ({user?.admin_id || "ADM001"}) and Full Name (
            {user?.display_name}) are automatically stamped on every Generalized
            Fee Receipt you generate.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <KeyRound className="h-5 w-5 text-[#1E3A8A]" />
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
                Change Your Fee Admin Password
              </h2>
              <p className="text-xs text-slate-500">
                Update your initial password assigned by the Super Admin.
              </p>
            </div>
          </div>

          <form onSubmit={handleSelfPasswordChange} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password (min 6 characters) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isChangingSelfPwd}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-slate-900 text-white px-5 py-2.5 text-xs font-extrabold cursor-pointer"
            >
              {isChangingSelfPwd ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4 text-[#FBBF24]" />
              )}
              <span>Update Fee Admin Password</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !adminId.trim() || !email.trim() || password.length < 6) {
      toast({
        type: "error",
        title: "Invalid Input",
        description:
          "Full Name, Unique Admin ID, Email Address, and an Initial Password (min 6 chars) are required.",
      });
      return;
    }
    setIsCreatingAdmin(true);
    try {
      await api.post("/v1/admin/admins", {
        full_name: fullName.trim(),
        display_name: fullName.trim(),
        admin_id: adminId.trim().toUpperCase(),
        username: adminId.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        password,
        contact_number: contactNumber.trim(),
        role,
      });
      setFullName("");
      setAdminId("");
      setEmail("");
      setPassword("");
      setContactNumber("");
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "activity-logs"] });
      toast({
        type: "success",
        title: "Fee Admin Account Created",
        description: `Created ${role === "ADMIN" ? "FEE ADMIN" : "SUPER ADMIN"} ${fullName} (Admin ID: ${adminId.toUpperCase()}).`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Failed to Create Admin",
        description:
          err instanceof Error ? err.message : "Could not create admin account.",
      });
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  const handleResetAdminPassword = async (target: AdminUserItem) => {
    const newPwd = window.prompt(
      `Enter new password for ${target.full_name} (${target.admin_id}):`,
      ""
    );
    if (!newPwd) return;
    if (newPwd.trim().length < 6) {
      toast({
        type: "error",
        title: "Password Too Short",
        description: "New password must be at least 6 characters.",
      });
      return;
    }
    try {
      await api.post(
        `/v1/admin/admins/${encodeURIComponent(target.id)}/reset-password`,
        { new_password: newPwd.trim() }
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "activity-logs"] });
      toast({
        type: "success",
        title: "Password Reset Complete",
        description: `Updated password for ${target.full_name} (${target.admin_id}).`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Reset Failed",
        description:
          err instanceof Error ? err.message : "Could not reset password.",
      });
    }
  };

  const handleToggleAdminActive = async (target: AdminUserItem) => {
    const nextActive = !target.active;
    try {
      await api.patch(
        `/v1/admin/admins/${encodeURIComponent(target.id)}/status`,
        { active: nextActive }
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "activity-logs"] });
      toast({
        type: "success",
        title: nextActive ? "Admin Account Activated" : "Admin Account Deactivated",
        description: `${target.full_name} (${target.admin_id}) is now ${
          nextActive ? "ACTIVE" : "DEACTIVATED"
        }.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Status Update Failed",
        description:
          err instanceof Error ? err.message : "Could not change admin status.",
      });
    }
  };

  const handleDeleteAdmin = async (target: AdminUserItem) => {
    if (
      !window.confirm(
        `Permanently remove Fee Admin login account ${target.full_name} (${target.admin_id})?\n\nNote: All historical invoices, payments, and audit records generated by ${target.full_name} (${target.admin_id}) will remain 100% intact.`
      )
    )
      return;
    try {
      await api.delete(`/v1/admin/admins/${encodeURIComponent(target.id)}`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "activity-logs"] });
      toast({
        type: "success",
        title: "Fee Admin Account Removed",
        description: `${target.full_name} (${target.admin_id}) login removed. Historical invoices retain original Admin ID & Name.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Delete Failed",
        description:
          err instanceof Error ? err.message : "Could not delete admin.",
      });
    }
  };

  const handleToggleSetting = async (
    key: keyof SystemSettingsData,
    currentVal: boolean
  ) => {
    try {
      await api.patch("/v1/admin/settings", {
        [key]: !currentVal,
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "activity-logs"] });
      toast({
        type: "success",
        title: "ON/OFF Setting Updated",
        description: `${String(key).replace(/_/g, " ")} is now ${
          !currentVal ? "ON" : "OFF"
        }.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Update Failed",
        description:
          err instanceof Error ? err.message : "Could not toggle setting.",
      });
    }
  };

  const admins = Array.isArray(adminsData)
    ? adminsData
    : adminsData?.items || [];
  const logs = Array.isArray(logsData) ? logsData : logsData?.items || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] via-[#1E3A8A] to-[#2563EB] p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-[#FBBF24]/40 px-3 py-1 text-xs font-bold text-[#FBBF24]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Section 3 • Super Admin Governance, Fee Admin Lifecycle &amp; Backups
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
            Fee Admin Management, System ON/OFF Controls &amp; Audit Logs
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Create Fee Admin accounts with Unique Admin ID &amp; Email, reset passwords, activate/deactivate or remove accounts (while preserving all historical invoices), and manage ON/OFF controls.
          </p>
        </div>

        <a
          href="/api/backend/v1/admin/backup"
          download="Brightway-Database-Backup.json"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-slate-950 px-5 py-3 text-xs font-extrabold shadow-md transition-colors"
        >
          <Database className="h-4 w-4" />
          <Download className="h-4 w-4" />
          <span>Download Complete JSON Database Backup</span>
        </a>
      </div>

      {/* System ON/OFF Controls + Create Fee Admin Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Power className="h-5 w-5 text-[#1E3A8A]" />
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
                System Feature ON / OFF Switches
              </h2>
              <p className="text-xs text-slate-500">
                Super Admin controls for public and student-facing institute modules
              </p>
            </div>
          </div>

          {settings && (
            <div className="space-y-3">
              {[
                {
                  key: "online_admissions_enabled" as const,
                  title: "Online Admission Forms (CERT & NON-CERT)",
                  desc: "Allow prospective students to submit online admission forms at /admissions",
                },
                {
                  key: "online_fee_payment_enabled" as const,
                  title: "Razorpay Online Fee Payment",
                  desc: "Enable online UPI, Card & Net Banking payments in Student Portal",
                },
                {
                  key: "student_id_download_enabled" as const,
                  title: "Student Digital ID Card Download",
                  desc: "Allow students to download PDF & PNG digital ID cards",
                },
                {
                  key: "photo_albums_visible_to_students" as const,
                  title: "Student Photo Albums Visibility",
                  desc: "Allow logged-in students to view permitted Year-Wise Photo Albums",
                },
                {
                  key: "fee_reminders_enabled" as const,
                  title: "Monthly Fee Reminders",
                  desc: "Display automated monthly due reminders on unpaid student dashboards",
                },
              ].map((item) => {
                const isOn = Boolean(settings[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSetting(item.key, isOn)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                        isOn
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isOn ? "bg-white" : "bg-slate-500"
                        }`}
                      />
                      <span>{isOn ? "ON" : "OFF"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 3: Create Fee Admin Account */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <UserPlus className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
                Create Fee Admin Account (Section 3)
              </h2>
              <p className="text-xs text-slate-500">
                Assign Full Name, Unique Admin ID (printed on every generated invoice), Email Address, Initial Password, and optional Contact Number.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateAdmin} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Avijnan Purkait"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Unique Admin ID *
                </label>
                <input
                  type="text"
                  required
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value.toUpperCase())}
                  placeholder="e.g. ADM002"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Email Address (Login ID) *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. adm002@brightway.edu.in"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Initial Password *
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Contact Number (Optional)
                </label>
                <input
                  type="text"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Access Role *
                </label>
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as "ADMIN" | "SUPER_ADMIN")
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-[#1E3A8A]"
                >
                  <option value="ADMIN">
                    FEE ADMIN (Fees, Generalized Bills, WhatsApp &amp; Absences)
                  </option>
                  <option value="SUPER_ADMIN">
                    SUPER ADMIN (Full System &amp; Governance Access)
                  </option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isCreatingAdmin}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-5 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
            >
              {isCreatingAdmin ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4 text-[#FBBF24]" />
              )}
              <span>Create Fee Admin Account</span>
            </button>
          </form>
        </div>
      </div>

      {/* Existing Admins Directory */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#1E3A8A]" />
            <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
              Authorized Administrator Accounts ({admins.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Removing a Fee Admin account deletes their login access while keeping all historical invoices &amp; payments intact.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1E3A8A] text-white uppercase">
              <tr>
                <th className="py-3 px-4 font-extrabold">Admin ID</th>
                <th className="py-3 px-4 font-extrabold">Full Name</th>
                <th className="py-3 px-4 font-extrabold">Email &amp; Contact</th>
                <th className="py-3 px-4 font-extrabold">Role</th>
                <th className="py-3 px-4 font-extrabold">Status</th>
                <th className="py-3 px-4 font-extrabold text-right">
                  Super Admin Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {adminsLoading ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    Loading administrators...
                  </td>
                </tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-extrabold text-[#1E3A8A]">
                      {a.admin_id || a.username}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {a.full_name || a.display_name}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-slate-800">{a.email}</p>
                      {a.contact_number && (
                        <p className="font-mono text-[11px] text-slate-500">
                          {a.contact_number}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                          a.role === "SUPER_ADMIN"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-blue-100 text-[#1E3A8A]"
                        }`}
                      >
                        {a.role_label || a.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          a.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {a.active ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Ban className="h-3 w-3" />
                        )}
                        {a.active ? "ACTIVE" : "DEACTIVATED"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => handleResetAdminPassword(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] px-2.5 py-1 text-xs font-bold cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Reset Password</span>
                      </button>
                      {a.username !== "BWADMIN" && a.role !== "SUPER_ADMIN" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleAdminActive(a)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 px-2.5 py-1 text-xs font-bold cursor-pointer"
                          >
                            <span>
                              {a.active ? "Deactivate" : "Activate"}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdmin(a)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Audit Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <Activity className="h-5 w-5 text-[#2563EB]" />
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1E3A8A]">
              Administrative Activity Audit Log
            </h2>
            <p className="text-xs text-slate-500">
              Permanent audit trail of Super Admin &amp; Fee Admin actions across fees, invoices, absences, students, expenses, and settings
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-96">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 uppercase sticky top-0">
              <tr>
                <th className="py-2.5 px-4 font-extrabold">Timestamp</th>
                <th className="py-2.5 px-4 font-extrabold">Actor &amp; ID</th>
                <th className="py-2.5 px-4 font-extrabold">Role</th>
                <th className="py-2.5 px-4 font-extrabold">Action</th>
                <th className="py-2.5 px-4 font-extrabold">Target</th>
                <th className="py-2.5 px-4 font-extrabold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                      {String(log.created_at || "").slice(0, 19).replace("T", " ")}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-[#1E3A8A]">
                      {String(log.actor || log.actor_name || "PUBLIC")}{" "}
                      {log.actor_admin_id ? `(${String(log.actor_admin_id)})` : ""}
                    </td>
                    <td className="py-2.5 px-4 font-bold">
                      {String(log.role || log.actor_role || "PUBLIC")}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="rounded-md bg-blue-50 text-[#2563EB] px-2 py-0.5 font-mono font-bold">
                        {String(log.action || "")}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold">
                      {formatLogDetails(log.target)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {formatLogDetails(log.details)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
