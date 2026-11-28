"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  UserCheck,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  KeyRound,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { api } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";

// Section 4 of changes.md: Fee Admin Navigation (Strictly 4 items)
const feeAdminNavItems = [
  {
    href: "/fee-admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/fee-admin/students",
    label: "Students",
    icon: Users,
  },
  {
    href: "/fee-admin/payments",
    label: "Payment History",
    icon: CreditCard,
  },
  {
    href: "/fee-admin/account",
    label: "My Account",
    icon: UserCheck,
  },
];

export function FeeAdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { toast } = useToast();

  const isFeeAdmin = user?.role === "ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login?mode=fee_admin");
      } else if (isSuperAdmin) {
        // Super Admin has their own separate /admin dashboard
        if (pathname.startsWith("/fee-admin/students/")) {
          const rest = pathname.replace("/fee-admin/students/", "");
          router.replace(`/admin/students/${rest}`);
        } else {
          router.replace("/admin");
        }
      } else if (!isFeeAdmin) {
        router.replace("/login?mode=fee_admin");
      }
    }
  }, [isLoading, user, isFeeAdmin, isSuperAdmin, pathname, router]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      toast({
        type: "error",
        title: "Invalid Password",
        description: "New password must be at least 6 characters.",
      });
      return;
    }
    setIsChangingPwd(true);
    try {
      await api.post("/v1/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword.trim(),
      });
      toast({
        type: "success",
        title: "Password Changed",
        description: "Your Fee Admin password has been updated securely.",
      });
      setShowPwdModal(false);
      setCurrentPassword("");
      setNewPassword("");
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
      setIsChangingPwd(false);
    }
  };

  if (isLoading || !user || !isFeeAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm border border-slate-200">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#1E3A8A] border-t-transparent" />
          <span className="text-xs font-bold text-[#1E3A8A]">
            Verifying Fee Admin Workspace Session...
          </span>
        </div>
      </div>
    );
  }

  const adminIdCode = user.admin_id || user.student_code || "ADM001";
  const roleLabel = "FEE ADMIN";

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Change Password Modal */}
      {showPwdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handlePasswordChange}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Fee Admin Security
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  Change Your Password ({adminIdCode})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPwdModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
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

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowPwdModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isChangingPwd}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-slate-900 text-white px-5 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isChangingPwd ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5 text-[#FBBF24]" />
                )}
                <span>Update Password</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Fee Admin Sidebar (Strictly 4 items) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-slate-900 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
          <Link href="/fee-admin" className="flex items-center gap-2.5">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-9 w-auto rounded bg-white p-0.5 object-contain"
            />
            <div className="flex flex-col">
              <span className="font-display text-xs font-extrabold tracking-tight text-white leading-none">
                BRIGHTWAY
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FBBF24] mt-0.5">
                Fee Admin Portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-300 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-1">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FBBF24]">
            <KeyRound className="h-3 w-3" />
            Fee Collection Workspace
          </span>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-3 overflow-y-auto">
          {feeAdminNavItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-extrabold transition-all ${
                  isActive
                    ? "bg-[#F59E0B] text-slate-950 shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
            <ShieldCheck className="h-4 w-4 text-[#FBBF24] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-white">
                {user.display_name || "Fee Admin"}
              </p>
              <p className="truncate text-[10px] font-mono text-[#FBBF24]">
                ID: {adminIdCode} • {roleLabel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowPwdModal(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-2.5 py-2 text-[11px] font-bold text-white transition-colors cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Password</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-red-500/90 px-2.5 py-2 text-[11px] font-bold text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                BRIGHTWAY COMPUTER EDUCATION —{" "}
                <span className="text-[#1E3A8A]">
                  Fee Admin Workspace ({user.display_name} • {adminIdCode})
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-extrabold text-amber-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {user.display_name} ({adminIdCode} • {roleLabel})
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
