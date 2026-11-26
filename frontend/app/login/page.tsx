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
  const [googleEmail, setGoogleEmail] = useState("rgvcsm.kolkata@gmail.com");
  const [googleName, setGoogleName] = useState("Avijnan Purkait");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, googleLogin } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    const studentIdParam = searchParams.get("student_id");
    const redirectParam = searchParams.get("redirect");

    if (modeParam === "super_admin") {
      setMode("super_admin");
    } else if (
      modeParam === "admin" ||
      (redirectParam && redirectParam.startsWith("/admin"))
    ) {
      setMode("fee_admin");
    } else if (studentIdParam) {
      setMode("student");
      setIdentifier(studentIdParam.toUpperCase());
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanId = identifier.trim();
    const cleanSecret = password.trim();

    if (!cleanId || !cleanSecret) {
      setError(
        mode === "student"
          ? "Please enter both your Student ID and Passcode / Contact Number."
          : "Please enter both Admin Email / Admin ID and Password."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ identifier: cleanId, password: cleanSecret });
      const redirectParam = searchParams.get("redirect");
      const isAdmin = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

      if (user.role === "ADMIN") {
        router.push("/admin/fees");
        return;
      }

      if (redirectParam && redirectParam.startsWith("/")) {
        if (redirectParam.startsWith("/admin") && isAdmin) {
          router.push(redirectParam);
          return;
        }
        if (redirectParam.startsWith("/student") && user.role === "STUDENT") {
          router.push(redirectParam);
          return;
        }
      }

      if (isAdmin) {
        router.push("/admin");
      } else {
        router.push("/student");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Invalid credentials. Please verify your ID and password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuperAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = googleEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter your Google account email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await googleLogin({
        email: cleanEmail,
        name: googleName.trim() || "Avijnan Purkait",
      });
      if (user.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else {
        router.push("/admin/fees");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "Google OAuth verification failed. Only the authorised Super Admin Google email is permitted."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Three-Mode Switcher Tabs: Student | Fee Admin | Super Admin (Google) */}
      <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1 border border-slate-200 gap-1">
        <button
          type="button"
          onClick={() => {
            setMode("student");
            setError(null);
          }}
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
          onClick={() => {
            setMode("fee_admin");
            setError(null);
          }}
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
          onClick={() => {
            setMode("super_admin");
            setError(null);
          }}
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
            ? "Fee Admin Portal Sign In"
            : "Super Admin Google Sign In"}
        </h1>
        <p className="mt-1.5 text-xs text-slate-600">
          {mode === "student"
            ? "Sign in with your unique Student ID and Passcode (or registered Contact Number)."
            : mode === "fee_admin"
            ? "Sign in with your assigned Fee Admin Email Address or Admin ID (e.g. ADM001) and password."
            : "Restricted strictly to the single authorised Super Admin Google account configured in SUPER_ADMIN_EMAIL."}
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {mode === "super_admin" ? (
        <form
          onSubmit={handleGoogleSuperAdminLogin}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="google_email"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Authorised Google Account Email *
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="google_email"
                type="email"
                required
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="rgvcsm.kolkata@gmail.com"
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm font-medium text-slate-900 focus:border-[#2563EB] focus:outline-hidden focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="google_name"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Super Admin Full Name (Printed on Invoices)
            </label>
            <input
              id="google_name"
              type="text"
              value={googleName}
              onChange={(e) => setGoogleName(e.target.value)}
              placeholder="Avijnan Purkait"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 focus:border-[#2563EB] focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-[#1E3A8A] bg-white hover:bg-blue-50 disabled:opacity-60 px-5 py-3.5 text-sm font-extrabold text-[#1E3A8A] shadow-sm transition-colors cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.74-.06-1.46-.19-2.17H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.07Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>
              {isSubmitting
                ? "Verifying Google Identity..."
                : "Continue with Google (Super Admin)"}
            </span>
          </button>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-slate-700 space-y-1">
            <p className="font-bold text-slate-900">
              Google OAuth Allowlist Protection
            </p>
            <p className="text-slate-600">
              Only the authorised Google email configured in{" "}
              <code className="font-mono font-bold text-[#1E3A8A]">
                SUPER_ADMIN_EMAIL
              </code>{" "}
              (<code className="font-mono font-bold">rgvcsm.kolkata@gmail.com</code>) is granted Super Admin access. Any other Google email is denied on the backend.
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              {mode === "student"
                ? "Student ID"
                : "Fee Admin Email or Admin ID"}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <IdCard className="h-4 w-4" />
              </div>
              <input
                id="identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  mode === "student"
                    ? "e.g. RG240017 or BW240038"
                    : "e.g. feeadmin@brightway.edu.in or ADM001"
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
                ? "Passcode or Contact Number"
                : "Administrator Password"}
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
                    : "Enter administrator password"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] disabled:opacity-60 px-5 py-3.5 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition-colors cursor-pointer"
          >
            <KeyRound className="h-4 w-4 text-[#FBBF24]" />
            <span>
              {isSubmitting
                ? "Verifying Credentials..."
                : mode === "student"
                ? "Sign In to Student Dashboard"
                : "Sign In to Fee Admin Portal"}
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
          ) : (
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-700 space-y-1.5">
              <p className="font-bold text-[#1E3A8A]">
                Fee Admin Login (Created by Super Admin)
              </p>
              <p className="text-slate-600">
                Sign in with your assigned Email (<code className="font-mono font-bold">feeadmin@brightway.edu.in</code>) or Admin ID (<code className="font-mono font-bold">ADM001</code> / <code className="font-mono font-bold">FEESADMIN</code>). You can change your initial password from the sidebar once signed in.
              </p>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-white">
      {/* Left Brand Column (#1E3A8A Deep Trust Blue + Official Brightway Logo) */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-[#1E3A8A] via-[#1E3A8A] to-[#2563EB] p-12 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#FBBF24_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <img
              src="/brightway-logo.png"
              alt="Brightway Computer Education"
              className="h-14 w-auto rounded-xl bg-white p-1.5 shadow-lg object-contain"
            />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <span className="inline-block rounded-full bg-[#F59E0B] text-slate-950 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider">
            Affiliated to RGVCSM / RGYCSM (rgycsm.org)
          </span>
          <h2 className="font-display text-4xl font-extrabold tracking-tight leading-tight">
            BRIGHTWAY COMPUTER EDUCATION — Digital Student &amp; Fee Portal.
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            Complete Admin, Generalized Bill Generation (A00001–A99999 &amp; B0001+), Automated WhatsApp Receipts, Monthly Absence Management, and Student Self-Service Portal.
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
