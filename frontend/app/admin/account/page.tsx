"use client";

import { useState } from "react";
import { ShieldCheck, KeyRound, Loader2, UserCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";

export default function AdminMyAccountPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const adminIdCode =
    user?.admin_id ||
    user?.student_code ||
    (isSuperAdmin ? "SUPERADMIN" : "ADM001");
  const roleLabel =
    user?.role_label || (isSuperAdmin ? "SUPER ADMIN" : "FEE ADMIN");

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      toast({
        type: "error",
        title: "Password Too Short",
        description: "New password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      toast({
        type: "error",
        title: "Passwords Do Not Match",
        description: "New password and confirmation password must match.",
      });
      return;
    }

    setIsUpdating(true);
    try {
      await api.post("/v1/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword.trim(),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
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
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <UserCheck className="h-5 w-5 text-[#1E3A8A]" />
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              My Administrator Account
            </h1>
            <p className="text-xs text-slate-500">
              Your identity and Admin ID are permanently recorded on every
              official bill and receipt you issue.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <dt className="text-slate-500 font-medium">Full Name</dt>
            <dd className="mt-1 text-sm font-extrabold text-slate-900">
              {user?.display_name || "Administrator"}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <dt className="text-slate-500 font-medium">Unique Admin ID</dt>
            <dd className="mt-1 font-mono text-sm font-extrabold text-[#1E3A8A]">
              {adminIdCode}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <dt className="text-slate-500 font-medium">Email Address</dt>
            <dd className="mt-1 font-mono text-xs font-bold text-slate-900">
              {user?.email ||
                (isSuperAdmin
                  ? "rgycsm.kolkata@gmail.com"
                  : `${adminIdCode.toLowerCase()}@brightway.edu.in`)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <dt className="text-slate-500 font-medium">Access Role</dt>
            <dd className="mt-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {roleLabel}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Change Own Password Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <KeyRound className="h-5 w-5 text-[#1E3A8A]" />
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">
              Change Your Password
            </h2>
            <p className="text-xs text-slate-500">
              Update your personal administrator login password.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                New Password (min 6 chars) *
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4 text-[#FBBF24]" />
            )}
            <span>Update My Password</span>
          </button>
        </form>
      </div>
    </div>
  );
}
