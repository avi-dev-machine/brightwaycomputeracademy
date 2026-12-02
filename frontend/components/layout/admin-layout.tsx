"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  UserCog,
  CreditCard,
  FileText,
  CalendarOff,
  Bell,
  Activity,
  Settings,
  UserCheck,
  Wallet,
  FileCheck2,
  Images,
  Upload,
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

// Section 6: Super Admin Navigation (Organized into meaningful operational groups)
const superAdminNavGroups = [
  {
    title: "Overview & Finance",
    items: [
      {
        href: "/admin",
        label: "Overview",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        href: "/admin/fees",
        label: "Fee Collection",
        icon: CreditCard,
      },
      {
        href: "/admin/receipts",
        label: "Invoices",
        icon: FileText,
      },
      {
        href: "/admin/cash-flow",
        label: "Cash Flow",
        icon: Wallet,
      },
    ],
  },
  {
    title: "Students & Admissions",
    items: [
      {
        href: "/admin/students",
        label: "Students",
        icon: Users,
      },
      {
        href: "/admin/admissions",
        label: "Online Admissions",
        icon: FileCheck2,
      },
      {
        href: "/admin/absences",
        label: "Monthly Absence",
        icon: CalendarOff,
      },
      {
        href: "/admin/import",
        label: "Excel Import & Export",
        icon: Upload,
      },
    ],
  },
  {
    title: "Campus & Outreach",
    items: [
      {
        href: "/admin/notifications",
        label: "Notifications",
        icon: Bell,
      },
      {
        href: "/admin/albums",
        label: "Photo Albums",
        icon: Images,
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        href: "/admin/fee-admins",
        label: "Fee Admin Management",
        icon: UserCog,
      },
      {
        href: "/admin/activity-logs",
        label: "Activity Logs",
        icon: Activity,
      },
      {
        href: "/admin/settings",
        label: "Settings",
        icon: Settings,
      },
      {
        href: "/admin/account",
        label: "My Account",
        icon: UserCheck,
      },
    ],
  },
];

const superAdminNavItems = superAdminNavGroups.flatMap((g) => g.items);

export function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isChangingPwd, setIsChangingPwd] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { toast } = useToast();

  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const isFeeAdmin = user?.role === "ADMIN";

  const { data: pendingAdmissions } = useQuery<Array<{ id: string }>>({
    queryKey: ["admin", "admissions", "PENDING"],
    queryFn: () =>
      api.get<Array<{ id: string }>>("/v1/admin/admissions", {
        status: "PENDING",
      }),
    enabled: isSuperAdmin,
    refetchInterval: 30000,
  });
  const pendingAdmissionsCount = pendingAdmissions?.length || 0;

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login?mode=super_admin");
      } else if (isFeeAdmin) {
        // Strictly separate Fee Admin onto /fee-admin routes
        if (pathname.startsWith("/admin/students/")) {
          const rest = pathname.replace("/admin/students/", "");
          router.replace(`/fee-admin/students/${rest}`);
        } else if (pathname.startsWith("/admin/students")) {
          router.replace("/fee-admin/students");
        } else if (
          pathname.startsWith("/admin/fees") ||
          pathname.startsWith("/admin/receipts")
        ) {
          router.replace("/fee-admin/payments");
        } else if (pathname.startsWith("/admin/account")) {
          router.replace("/fee-admin/account");
        } else {
          router.replace("/fee-admin");
        }
      } else if (!isSuperAdmin) {
        router.replace("/login?mode=super_admin");
      }
    }
  }, [isLoading, user, isSuperAdmin, isFeeAdmin, pathname, router]);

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
        description: "Your administrator password has been updated securely.",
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

  if (isLoading || !user || !isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-sm border border-slate-200">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#1E3A8A] border-t-transparent" />
          <span className="text-xs font-bold text-[#1E3A8A]">
            Verifying Super Admin Session...
          </span>
        </div>
      </div>
    );
  }

  const visibleNavItems = superAdminNavItems;
  const adminIdCode =
    user.admin_id || user.student_code || "SUPERADMIN";
  const roleLabel = "SUPER ADMIN";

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
                  Administrator Security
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

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-[#1E3A8A] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-2.5">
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
                {isSuperAdmin ? "Super Admin Dashboard" : "Fee Admin Workspace"}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-blue-200 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 px-3 py-4 overflow-y-auto">
          {superAdminNavGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/60 mb-1.5">
                {group.title}
              </p>
              {group.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition-all ${
                      isActive
                        ? "bg-[#F59E0B] text-slate-950 shadow-sm"
                        : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.href === "/admin/admissions" &&
                      pendingAdmissionsCount > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-black text-white shadow-xs">
                          {pendingAdmissionsCount}
                        </span>
                      )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5">
            <ShieldCheck className="h-4 w-4 text-[#FBBF24] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-white">
                {user.display_name || "Administrator"}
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
              <h1 className="font-display text-sm sm:text-base font-extrabold text-[#1E3A8A]">
                BRIGHTWAY COMPUTER EDUCATION —{" "}
                {isSuperAdmin
                  ? "Super Admin Dashboard"
                  : `Fee Admin Workspace (${user.display_name} • ${adminIdCode})`}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold border ${
                isSuperAdmin
                  ? "bg-blue-50 border-blue-200 text-[#1E3A8A]"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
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
