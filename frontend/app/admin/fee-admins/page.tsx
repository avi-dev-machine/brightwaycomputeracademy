"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  UserCog,
  UserPlus,
  KeyRound,
  CheckCircle2,
  Ban,
  Trash2,
  Edit,
  Sparkles,
  Copy,
  Check,
  Loader2,
  X,
  Save,
  ShieldCheck,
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

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const specials = "@#!";
  let out = "BW-";
  for (let i = 0; i < 8; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  out += specials.charAt(Math.floor(Math.random() * specials.length));
  return out;
}

export default function FeeAdminManagementPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  // Create Fee Admin Form
  const [fullName, setFullName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // One-time Temporary Password Display Banner
  const [oneTimeCredential, setOneTimeCredential] = useState<{
    label: string;
    fullName: string;
    adminId: string;
    email: string;
    tempPassword: string;
  } | null>(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  // Edit Fee Admin Modal
  const [editingAdmin, setEditingAdmin] = useState<AdminUserItem | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editAdminId, setEditAdminId] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editContact, setEditContact] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<AdminUserItem | null>(null);
  const [resetNewPwd, setResetNewPwd] = useState("");
  const [isResettingPwd, setIsResettingPwd] = useState(false);

  const { data: adminsData, isLoading } = useQuery<
    AdminUserItem[] | { items: AdminUserItem[] }
  >({
    queryKey: ["admin", "users"],
    queryFn: () =>
      api.get<AdminUserItem[] | { items: AdminUserItem[] }>("/v1/admin/admins"),
    enabled: isSuperAdmin,
  });

  if (!isSuperAdmin) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs text-red-800">
        Access Restricted: Only the authorised Super Admin can manage Fee Admin
        accounts.
      </div>
    );
  }

  const admins = Array.isArray(adminsData)
    ? adminsData
    : adminsData?.items || [];

  const handleGenerateRandomPassword = () => {
    const generated = generateTempPassword();
    setPassword(generated);
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !adminId.trim() ||
      !email.trim() ||
      password.trim().length < 6
    ) {
      toast({
        type: "error",
        title: "Invalid Input",
        description:
          "Full Name, Admin ID, Email Address, and Initial Password (min 6 chars) are required.",
      });
      return;
    }
    setIsCreating(true);
    try {
      const cleanPwd = password.trim();
      await api.post("/v1/admin/admins", {
        full_name: fullName.trim(),
        display_name: fullName.trim(),
        admin_id: adminId.trim().toUpperCase(),
        username: adminId.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        password: cleanPwd,
        contact_number: contactNumber.trim(),
        role: "ADMIN",
      });

      setOneTimeCredential({
        label: "New Fee Admin Account Created",
        fullName: fullName.trim(),
        adminId: adminId.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        tempPassword: cleanPwd,
      });
      setCopiedPwd(false);

      setFullName("");
      setAdminId("");
      setEmail("");
      setPassword("");
      setContactNumber("");
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast({
        type: "success",
        title: "Fee Admin Account Created",
        description: `Created Fee Admin ${fullName.trim()} (${adminId
          .trim()
          .toUpperCase()}). Temporary password displayed once below.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Creation Failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not create Fee Admin account.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (a: AdminUserItem) => {
    setEditingAdmin(a);
    setEditFullName(a.full_name || a.display_name || "");
    setEditAdminId(a.admin_id || a.username || "");
    setEditEmail(a.email || "");
    setEditContact(a.contact_number || "");
  };

  const handleSaveEditAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setIsSavingEdit(true);
    try {
      await api.patch(
        `/v1/admin/admins/${encodeURIComponent(editingAdmin.id)}`,
        {
          full_name: editFullName.trim(),
          display_name: editFullName.trim(),
          admin_id: editAdminId.trim().toUpperCase(),
          email: editEmail.trim().toLowerCase(),
          contact_number: editContact.trim(),
        }
      );
      toast({
        type: "success",
        title: "Account Details Updated",
        description: `Updated details for ${editFullName} (${editAdminId.toUpperCase()}).`,
      });
      setEditingAdmin(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Update Failed",
        description:
          err instanceof Error ? err.message : "Could not update admin account.",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const openResetPasswordModal = (a: AdminUserItem) => {
    setResetTarget(a);
    setResetNewPwd(generateTempPassword());
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetNewPwd.trim().length < 6) {
      toast({
        type: "error",
        title: "Password Too Short",
        description: "New password must be at least 6 characters.",
      });
      return;
    }
    setIsResettingPwd(true);
    try {
      const cleanPwd = resetNewPwd.trim();
      await api.post(
        `/v1/admin/admins/${encodeURIComponent(
          resetTarget.id
        )}/reset-password`,
        { new_password: cleanPwd }
      );
      setOneTimeCredential({
        label: "Password Reset Completed",
        fullName: resetTarget.full_name || resetTarget.display_name,
        adminId: resetTarget.admin_id || resetTarget.username,
        email: resetTarget.email,
        tempPassword: cleanPwd,
      });
      setCopiedPwd(false);
      setResetTarget(null);
      toast({
        type: "success",
        title: "Password Reset Complete",
        description:
          "New temporary password has been set and is displayed once below.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Reset Failed",
        description:
          err instanceof Error ? err.message : "Could not reset password.",
      });
    } finally {
      setIsResettingPwd(false);
    }
  };

  const handleToggleActive = async (target: AdminUserItem) => {
    const nextActive = !target.active;
    try {
      await api.patch(
        `/v1/admin/admins/${encodeURIComponent(target.id)}/status`,
        { active: nextActive }
      );
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast({
        type: "success",
        title: nextActive ? "Account Activated" : "Account Deactivated",
        description: `${target.full_name} (${target.admin_id}) is now ${
          nextActive ? "ACTIVE" : "DEACTIVATED"
        }.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Status Update Failed",
        description:
          err instanceof Error ? err.message : "Could not change status.",
      });
    }
  };

  const handleDeleteAdmin = async (target: AdminUserItem) => {
    if (
      !window.confirm(
        `Remove Fee Admin login account for ${target.full_name} (${target.admin_id})?\n\nAll previously generated invoices, recorded payments, administrator name & ID on bills, audit logs, and WhatsApp delivery records will be preserved.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/v1/admin/admins/${encodeURIComponent(target.id)}`);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast({
        type: "success",
        title: "Fee Admin Login Removed",
        description: `${target.full_name} (${target.admin_id}) login removed. All historical invoices and payment records remain intact.`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Removal Failed",
        description:
          err instanceof Error ? err.message : "Could not remove account.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Section 7 • Super Admin Exclusive Governance
        </span>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
          Fee Admin Account Management
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Create Fee Admin accounts with specific email addresses and initial
          passwords, edit basic details, activate/deactivate, reset passwords,
          or remove login access while preserving all historical financial
          records.
        </p>
      </div>

      {/* One-Time Temporary Password Display Banner */}
      {oneTimeCredential && (
        <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                One-Time Security Display • Copy Now
              </span>
              <h3 className="mt-1 text-base font-extrabold text-emerald-950">
                {oneTimeCredential.label}: {oneTimeCredential.fullName} (
                {oneTimeCredential.adminId})
              </h3>
              <p className="text-xs text-emerald-800">
                Passwords are stored only as secure bcrypt hashes and cannot be
                retrieved later. Share this temporary password securely with the
                Fee Admin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOneTimeCredential(null)}
              className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-white border border-emerald-200 p-3.5 text-xs">
            <div>
              <span className="text-slate-500">Admin ID:</span>
              <p className="font-mono font-extrabold text-[#1E3A8A]">
                {oneTimeCredential.adminId}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Login Email:</span>
              <p className="font-mono font-bold text-slate-900">
                {oneTimeCredential.email}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-slate-500">
                  Temporary Password (Displayed Once):
                </span>
                <p className="font-mono text-sm font-black text-emerald-700">
                  {oneTimeCredential.tempPassword}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(oneTimeCredential.tempPassword);
                  setCopiedPwd(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 text-xs font-extrabold text-emerald-900 cursor-pointer"
              >
                {copiedPwd ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Fee Admin Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <UserPlus className="h-5 w-5 text-[#1E3A8A]" />
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Create Fee Admin Account
            </h2>
            <p className="text-xs text-slate-500">
              Assign Full Name, Unique Admin ID (stamped on every generated
              invoice), Specific Email Address, and Initial Password.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                Admin ID *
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
                Specific Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rahul@brightway.edu.in"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                Initial Password *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  title="Generate Random Temporary Password"
                  onClick={handleGenerateRandomPassword}
                  className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-2.5 py-2 text-[11px] font-extrabold text-[#1E3A8A] shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Random</span>
                </button>
              </div>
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
          </div>

          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
          >
            {isCreating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4 text-[#FBBF24]" />
            )}
            <span>Create Fee Admin Account</span>
          </button>
        </form>
      </div>

      {/* Section 7: Fee Admin Management Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-[#1E3A8A]" />
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Fee Admin Management Table ({admins.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Removing a Fee Admin removes their login access without deleting any
            historical invoices, payments, or audit records.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
              <tr>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Admin ID</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Created On</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading administrator accounts...
                  </td>
                </tr>
              ) : (
                admins.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">
                        {a.full_name || a.display_name}
                      </p>
                      <span className="text-[10px] font-extrabold text-slate-500">
                        {a.role_label || a.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-[#1E3A8A]">
                      {a.admin_id || a.username}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-800">
                      {a.email}
                      {a.contact_number && (
                        <p className="text-[11px] text-slate-500">
                          {a.contact_number}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {a.created_at ? String(a.created_at).slice(0, 10) : "—"}
                    </td>
                    <td className="py-3.5 px-4">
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
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openResetPasswordModal(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] px-2.5 py-1 text-xs font-bold cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Reset Password</span>
                      </button>

                      {a.username !== "BWADMIN" && a.role !== "SUPER_ADMIN" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(a)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 px-2.5 py-1 text-xs font-bold cursor-pointer"
                          >
                            <span>{a.active ? "Deactivate" : "Activate"}</span>
                          </button>

                          {user?.role === "SUPER_ADMIN" && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmin(a)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 text-xs font-bold cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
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

      {/* Edit Fee Admin Basic Account Details Modal */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveEditAdmin}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Edit Fee Admin Account
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  {editingAdmin.full_name} ({editingAdmin.admin_id})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin ID *
                </label>
                <input
                  type="text"
                  required
                  value={editAdminId}
                  onChange={(e) => setEditAdminId(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="text"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSavingEdit ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5 text-[#FBBF24]" />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Fee Admin Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleConfirmResetPassword}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Reset Fee Admin Password
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  {resetTarget.full_name} ({resetTarget.admin_id})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                New Temporary Password (min 6 characters) *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  minLength={6}
                  value={resetNewPwd}
                  onChange={(e) => setResetNewPwd(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
                <button
                  type="button"
                  onClick={() => setResetNewPwd(generateTempPassword())}
                  className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-2 text-xs font-extrabold text-[#1E3A8A] shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                This temporary password will be displayed once after saving so
                you can share it with the administrator.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isResettingPwd}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isResettingPwd ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5 text-[#FBBF24]" />
                )}
                <span>Reset Password</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
