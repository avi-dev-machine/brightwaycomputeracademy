"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap,
  Lock,
  IdCard,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  Mail,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api/client";

function LoginForm() {
  const [mode, setMode] = useState<"student" | "fee_admin" | "super_admin">(
    "student"
  );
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
    const studentIdParam = searchParams.get("student_id");
    const redirectParam = searchParams.get("redirect");

    if (modeParam === "super_admin") {
      setMode("super_admin");
      setIdentifier("rgycsm.kolkata@gmail.com");
      setPassword("");
    } else if (
      modeParam === "fee_admin" ||
      modeParam === "admin" ||
      (redirectParam && redirectParam.startsWith("/fee-admin"))
    ) {
      setMode("fee_admin");
      setIdentifier("");
      setPassword("");
    } else if (redirectParam && redirectParam.startsWith("/admin")) {
      setMode("super_admin");
      setIdentifier("rgycsm.kolkata@gmail.com");
      setPassword("");
    } else if (studentIdParam) {
      setMode("student");
      setIdentifier(studentIdParam.toUpperCase());
      setPassword("");
    }
  }, [searchParams]);

  const switchMode = (newMode: "student" | "fee_admin" | "super_admin") => {
    setMode(newMode);
    setError(null);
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
        mode === "student"
          ? "Please enter both your Student ID and Passcode / Contact Number."
          : mode === "super_admin"
          ? "Please enter both the authorised Super Admin Email and Password."
          : "Please enter both your Fee Admin Email / Admin ID and Password."
      );
      return;
    }

    const expectedRole =
      mode === "super_admin"
        ? "SUPER_ADMIN"
        : mode === "fee_admin"
        ? "ADMIN"
        : "STUDENT";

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
        setError("Invalid credentials. Please verify your ID/Email and password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Three-Mode Switcher Tabs: Student | Fee Admin | Super Admin */}
      <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1 border border-slate-200 gap-1">
        <button
          type="button"
          onClick={() => switchMode("student")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-[11px] font-extrabold transition-all cursor-pointer ${
            mode === "student"
              ? "bg-[#1E3A8A] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5 text-[#FBBF24]" />
          <span>Student</span>
        </button>

        <button
          type="button"
          onClick={() => switchMode("fee_admin")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-[11px] font-extrabold transition-all cursor-pointer ${
            mode === "fee_admin"
              ? "bg-[#1E3A8A] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <KeyRound className="h-3.5 w-3.5 text-[#FBBF24]" />
          <span>Fee Admin</span>
        </button>

        <button
          type="button"
          onClick={() => switchMode("super_admin")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-[11px] font-extrabold transition-all cursor-pointer ${
            mode === "super_admin"
              ? "bg-[#1E3A8A] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#FBBF24]" />
          <span>Super Admin</span>
        </button>
      </div>

      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1E3A8A]">
          {mode === "student"
            ? "Student Portal Sign In"
            : mode === "fee_admin"
            ? "Fee Admin Workspace Sign In"
            : "Super Admin Portal Sign In"}
        </h1>
        <p className="mt-1.5 text-xs text-slate-600">
          {mode === "student"
            ? "Sign in with your unique Student ID and Passcode (or registered Contact Number)."
            : mode === "fee_admin"
            ? "Sign in with your assigned Fee Admin Email or Admin ID (e.g. ADM001) and password to open the restricted Fee Admin Workspace (/fee-admin)."
            : "Restricted strictly to the authorised Super Admin email (rgycsm.kolkata@gmail.com) and password."}
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="identifier"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
          >
            {mode === "student"
              ? "Student ID *"
              : mode === "fee_admin"
              ? "Fee Admin Email or Admin ID *"
              : "Authorised Super Admin Email *"}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              {mode === "super_admin" ? (
                <Mail className="h-4 w-4" />
              ) : (
                <IdCard className="h-4 w-4" />
              )}
            </div>
            <input
              id="identifier"
              type={mode === "super_admin" ? "email" : "text"}
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                mode === "student"
                  ? "e.g. RG240017 or BW240038"
                  : mode === "fee_admin"
                  ? "e.g. feeadmin@brightway.edu.in or ADM001"
                  : "rgycsm.kolkata@gmail.com"
              }
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
          >
            {mode === "student"
              ? "Passcode or Contact Number *"
              : mode === "fee_admin"
              ? "Fee Admin Password *"
              : "Super Admin Password *"}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "student"
                  ? "e.g. AGN0017 or 10-digit mobile number"
                  : mode === "fee_admin"
                  ? "Enter your Fee Admin password"
                  : "Enter your Super Admin password"
              }
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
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
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] disabled:opacity-60 px-5 py-3.5 text-sm font-extrabold text-white shadow-md shadow-blue-900/20 transition-colors cursor-pointer"
        >
          {mode === "super_admin" ? (
            <ShieldCheck className="h-4 w-4 text-[#FBBF24]" />
          ) : (
            <KeyRound className="h-4 w-4 text-[#FBBF24]" />
          )}
          <span>
            {isSubmitting
              ? "Verifying Credentials..."
              : mode === "student"
              ? "Sign In to Student Dashboard"
              : mode === "fee_admin"
              ? "Sign In to Fee Admin Workspace (/fee-admin)"
              : "Sign In to Super Admin Dashboard (/admin)"}
          </span>
        </button>

        {mode === "student" ? (
          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-700 space-y-2">
            <p className="font-bold text-[#1E3A8A]">Student Login Format:</p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              <li>
                <span className="font-semibold text-slate-800">
                  Student ID:
                </span>{" "}
                Your registration code (e.g.{" "}
                <code className="font-mono font-bold text-[#1E3A8A]">
                  RG240017
                </code>
                ).
              </li>
              <li>
                <span className="font-semibold text-slate-800">Passcode:</span>{" "}
                First 3 letters of your Name + Last 4 digits of your Student ID
                (e.g.{" "}
                <code className="font-mono font-bold text-[#1E3A8A]">
                  AGN0017
                </code>
                ) or your registered 10-digit Contact Number.
              </li>
            </ul>
          </div>
        ) : mode === "fee_admin" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-slate-700 space-y-1.5">
            <p className="font-bold text-amber-950">
              Restricted Fee Admin Workspace (/fee-admin)
            </p>
            <p className="text-slate-600">
              Sign in with your assigned Fee Admin Email (e.g.{" "}
              <code className="font-mono font-bold text-slate-900">
                feeadmin@brightway.edu.in
              </code>
              ) or Admin ID (<code className="font-mono font-bold text-slate-900">ADM001</code>) and password. Opens the dedicated Fee Admin Workspace exclusively for student fee collection, invoices, and reminders.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700 space-y-1">
            <p className="font-bold text-[#1E3A8A]">
              Super Admin Password &amp; Email Allowlist Protection
            </p>
            <p className="text-slate-600">
              Only the authorised Super Admin email configured in{" "}
              <code className="font-mono font-bold text-[#1E3A8A]">
                SUPER_ADMIN_EMAIL
              </code>{" "}
              (<code className="font-mono font-bold">rgycsm.kolkata@gmail.com</code>) with the verified Super Admin password can access the Super Admin Dashboard (<code className="font-mono">/admin</code>).
            </p>
          </div>
        )}
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-white">
      {/* Left Brand Column (#1E3A8A Deep Trust Blue + Official Brightway Logo) */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-[#1E3A8A] via-[#1E3A8A] to-[#2563EB] p-12 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#FBBF24_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-14 w-auto rounded-xl bg-white p-1.5 shadow-lg object-contain"
            />
            <img
              src="/rgycsm-logo.png"
              alt="RGYCSM Official Seal"
              className="h-14 w-auto rounded-xl bg-white p-1 shadow-lg object-contain"
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <span className="inline-block rounded-full bg-[#F59E0B] text-slate-950 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider">
            Affiliated to RGYCSM (rgycsm.org) • ISO 9001:2015 Certified
          </span>
          <h2 className="font-display text-4xl font-extrabold tracking-tight leading-tight">
            BRIGHTWAY COMPUTER EDUCATION — Digital Student &amp; Fee Portal.
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            Role-separated Super Admin Dashboard (<code className="font-mono text-white">/admin</code>) &amp; Restricted Fee Admin Workspace (<code className="font-mono text-white">/fee-admin</code>), Generalized Bill Generation (A00001–A99999 &amp; B0001+), Automated WhatsApp Receipts, and Student Self-Service Portal.
          </p>
        </div>

        <div className="relative z-10 text-xs text-blue-200 flex items-center justify-between">
          <span>&copy; 2026 BRIGHTWAY COMPUTER EDUCATION</span>
          <span>18, Rajdanga Gold Park, Kolkata - 700 107 • WB-631</span>
        </div>
      </div>

      {/* Right Login Form Column */}
      <div className="flex flex-1 flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#1E3A8A] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Brightway Home
          </Link>
          <Link
            href="/admissions"
            className="text-xs font-extrabold text-[#2563EB] hover:underline"
          >
            Online Admission Forms &rarr;
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="text-sm text-slate-500">Loading login portal...</div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
