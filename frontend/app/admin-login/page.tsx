"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  IdCard,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Mail,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api/client";
import { BrightwayCrestWordmark } from "@/components/ui/academy-primitives";

function AdminLoginForm() {
  const [mode, setMode] = useState<"fee_admin" | "super_admin">("fee_admin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    const redirectParam = searchParams.get("redirect");

    // Mandatorily clear password on entry
    setPassword("");

    if (
      modeParam === "super_admin" ||
      (redirectParam &&
        redirectParam.startsWith("/admin") &&
        !redirectParam.startsWith("/admin/fees"))
    ) {
      setMode("super_admin");
      setIdentifier("rgycsm.kolkata@gmail.com");
    } else {
      setMode("fee_admin");
      setIdentifier("");
    }
  }, [searchParams]);

  const switchAdminMode = (newMode: "fee_admin" | "super_admin") => {
    setMode(newMode);
    setError(null);
    // Always require fresh password entry when switching between Fee Admin and Super Admin
    setPassword("");
    if (newMode === "super_admin") {
      setIdentifier("rgycsm.kolkata@gmail.com");
    } else {
      setIdentifier("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanId = identifier.trim();
    const cleanSecret = password.trim();

    if (!cleanId || !cleanSecret) {
      setError(
        mode === "super_admin"
          ? "Password is mandatory: please enter both the authorised Super Admin Email and Password."
          : "Password is mandatory: please enter both your Fee Admin Email / Admin ID and Password."
      );
      return;
    }

    const expectedRole = mode === "super_admin" ? "SUPER_ADMIN" : "ADMIN";

    setIsSubmitting(true);
    try {
      const user = await login({
        identifier: cleanId,
        password: cleanSecret,
        expected_role: expectedRole,
      });

      if (user.role === "SUPER_ADMIN") {
        router.push("/admin");
        return;
      }

      if (user.role === "ADMIN") {
        router.push("/fee-admin");
        return;
      }

      router.push("/student");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Invalid administrator credentials. Please verify your ID/Email and password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Two Distinct Admin Mode Buttons: Fee Admin vs. Super Admin */}
      <div className="space-y-2">
        <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#C9A227]">
          SELECT ADMINISTRATOR PORTAL
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => switchAdminMode("fee_admin")}
            className={`flex flex-col items-start gap-1.5 rounded-2xl p-4 text-left transition-all cursor-pointer border ${
              mode === "fee_admin"
                ? "bg-[#0A1F44] text-white border-[#C9A227] shadow-md"
                : "bg-white text-[#0A1F44] border-[#0A1F44]/15 hover:border-[#1D4ED8]"
            }`}
          >
            <div className="flex items-center gap-2">
              <KeyRound
                className={`h-4 w-4 ${
                  mode === "fee_admin" ? "text-[#E8CF7A]" : "text-[#1D4ED8]"
                }`}
              />
              <span className="text-xs font-extrabold">Fee Admin Login</span>
            </div>
            <span
              className={`text-[10.5px] ${
                mode === "fee_admin" ? "text-[#E6EEFB]/80" : "text-[#0A1F44]/60"
              }`}
            >
              Billing &amp; Invoice Desk (/fee-admin)
            </span>
          </button>

          <button
            type="button"
            onClick={() => switchAdminMode("super_admin")}
            className={`flex flex-col items-start gap-1.5 rounded-2xl p-4 text-left transition-all cursor-pointer border ${
              mode === "super_admin"
                ? "bg-[#0A1F44] text-white border-[#C9A227] shadow-md"
                : "bg-white text-[#0A1F44] border-[#0A1F44]/15 hover:border-[#1D4ED8]"
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={`h-4 w-4 ${
                  mode === "super_admin" ? "text-[#E8CF7A]" : "text-[#C9A227]"
                }`}
              />
              <span className="text-xs font-extrabold">Super Admin Login</span>
            </div>
            <span
              className={`text-[10.5px] ${
                mode === "super_admin" ? "text-[#E6EEFB]/80" : "text-[#0A1F44]/60"
              }`}
            >
              Full Governance &amp; Cash Flow (/admin)
            </span>
          </button>
        </div>
      </div>

      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF7EA] border border-[#C9A227]/40 px-3 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0A1F44]">
          <Lock className="h-3 w-3 text-[#C9A227]" />
          Mandatory Password Verification
        </span>
        <h1 className="font-cormorant text-3xl font-semibold tracking-tight text-[#0A1F44] mt-2">
          {mode === "fee_admin"
            ? "Fee Admin Workspace Sign In"
            : "Super Admin Portal Sign In"}
        </h1>
        <p className="mt-1 text-xs text-[#0A1F44]/70 leading-relaxed">
          {mode === "fee_admin"
            ? "Enter your assigned Fee Admin Email or Admin ID (e.g. ADM001) and password to open the restricted Fee Admin Workspace (/fee-admin)."
            : "Restricted strictly to the authorised Super Admin email (rgycsm.kolkata@gmail.com). Password authentication is mandatory on every sign-in."}
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        autoComplete="off"
        noValidate
      >
        <div>
          <label
            htmlFor="admin-identifier"
            className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
          >
            {mode === "fee_admin"
              ? "Fee Admin Email or Admin ID *"
              : "Authorised Super Admin Email *"}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#0A1F44]/45">
              {mode === "super_admin" ? (
                <Mail className="h-4 w-4" />
              ) : (
                <IdCard className="h-4 w-4" />
              )}
            </div>
            <input
              id="admin-identifier"
              type={mode === "super_admin" ? "email" : "text"}
              required
              autoComplete="off"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                mode === "fee_admin"
                  ? "e.g. feeadmin@brightway.edu.in or ADM001"
                  : "rgycsm.kolkata@gmail.com"
              }
              disabled={isSubmitting}
              className="w-full rounded-2xl soft-inset pl-10 pr-4 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
          >
            {mode === "fee_admin"
              ? "Fee Admin Password (Mandatory) *"
              : "Super Admin Password (Mandatory) *"}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#0A1F44]/45">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "fee_admin"
                  ? "Enter your Fee Admin password"
                  : "Enter your Super Admin password"
              }
              disabled={isSubmitting}
              className="w-full rounded-2xl soft-inset pl-10 pr-10 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#0A1F44]/50 hover:text-[#0A1F44] cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full btn-primary-gold-shimmer disabled:opacity-60 px-5 py-3.5 text-sm font-semibold cursor-pointer"
        >
          {mode === "super_admin" ? (
            <ShieldCheck className="h-4 w-4 text-[#E8CF7A]" />
          ) : (
            <KeyRound className="h-4 w-4 text-[#E8CF7A]" />
          )}
          <span>
            {isSubmitting
              ? "Verifying Administrator Password..."
              : mode === "fee_admin"
              ? "Verify Password & Open Fee Admin Desk (/fee-admin)"
              : "Verify Password & Open Super Admin Portal (/admin)"}
          </span>
        </button>
      </form>

      <div className="pt-4 border-t border-[#0A1F44]/10 flex items-center justify-between text-xs">
        <span className="text-[#0A1F44]/65">Looking for Student Login?</span>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline"
        >
          <GraduationCap className="h-3.5 w-3.5 text-[#C9A227]" />
          <span>Go to Student Portal Login &rarr;</span>
        </Link>
      </div>
    </div>
  );
}

export default function AdminPortalLoginPage() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-gradient-to-br from-[#F4F7FC] via-[#F7F9FD] to-[#EBF2FF]">
      {/* Left Brand Column (Gradient Navy & Royal Blue Glass) */}
      <div className="relative hidden lg:flex lg:w-[46%] flex-col justify-between bg-gradient-to-br from-[#050F24] via-[#0B2358] to-[#1D4ED8] p-12 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 22% 22%, rgba(96, 165, 250, 0.45), transparent 52%), radial-gradient(circle at 80% 78%, rgba(232, 207, 122, 0.3), transparent 52%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-block">
            <BrightwayCrestWordmark dark />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#E8CF7A]/40 backdrop-blur-md text-[#E8CF7A] px-3.5 py-1 font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.2em]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Restricted Administrator Gateway
          </span>
          <h2 className="font-cormorant text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.08]">
            Role-Protected Portals for Fee Admin &amp; Super Admin.
          </h2>
          <p className="text-blue-100/80 text-sm leading-relaxed">
            Password authentication is mandatory on every sign-in. Fee Admins
            access billing and receipts at{" "}
            <code className="font-mono-tech text-[#E8CF7A]">/fee-admin</code>,
            while Super Admin manages full governance and cash flow at{" "}
            <code className="font-mono-tech text-[#E8CF7A]">/admin</code>.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-3.5">
              <p className="text-xs font-bold text-white">Fee Admin Desk</p>
              <p className="text-[11px] text-blue-100/75 mt-0.5">
                Invoices, receipts &amp; dues
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-3.5">
              <p className="text-xs font-bold text-white">Super Admin</p>
              <p className="text-[11px] text-blue-100/75 mt-0.5">
                Cash flow, staff &amp; audit
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-blue-100/65 flex items-center justify-between font-mono-tech border-t border-white/10 pt-5">
          <span>&copy; {new Date().getFullYear()} BRIGHTWAY</span>
          <span>ASC WB-631 · KOLKATA 700107</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex flex-1 flex-col justify-center items-center p-5 sm:p-10">
        <div className="w-full max-w-md mb-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1F44]/75 hover:text-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/login"
            className="text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            Student Login &rarr;
          </Link>
        </div>

        <div className="w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl border border-[#C9A227]/30 shadow-[0_24px_60px_rgba(10,31,68,0.1)] p-7 sm:p-9">
          <Suspense
            fallback={
              <div className="text-sm text-[#0A1F44]/60">
                Loading Admin Portal...
              </div>
            }
          >
            <AdminLoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
