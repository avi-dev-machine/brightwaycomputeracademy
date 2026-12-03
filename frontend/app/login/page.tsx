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
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api/client";
import { BrightwayCrestWordmark } from "@/components/ui/academy-primitives";

function StudentLoginForm() {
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

    // If someone navigated to /login with admin mode or admin redirect, send them to the dedicated /admin-login route
    if (
      modeParam === "super_admin" ||
      (redirectParam &&
        redirectParam.startsWith("/admin") &&
        !redirectParam.startsWith("/admin/fees"))
    ) {
      router.replace("/admin-login?mode=super_admin");
      return;
    }
    if (
      modeParam === "fee_admin" ||
      modeParam === "admin" ||
      (redirectParam &&
        (redirectParam.startsWith("/fee-admin") ||
          redirectParam.startsWith("/admin/fees")))
    ) {
      router.replace("/admin-login?mode=fee_admin");
      return;
    }

    if (studentIdParam) {
      setIdentifier(studentIdParam.toUpperCase());
      setPassword("");
    }
  }, [searchParams, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanId = identifier.trim();
    const cleanSecret = password.trim();

    if (!cleanId || !cleanSecret) {
      setError(
        "Please enter both your Student ID and Passcode / Contact Number."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({
        identifier: cleanId,
        password: cleanSecret,
        expected_role: "STUDENT",
      });

      router.refresh();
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
        setError(
          "Invalid Student ID or Passcode. Please check your credentials and try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6EEFB] px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">
          <GraduationCap className="h-3.5 w-3.5" />
          Enrolled Student Self-Service Portal
        </span>
        <h1 className="font-cormorant text-3xl font-semibold tracking-tight text-[#0A1F44] mt-2">
          Student Portal Sign In
        </h1>
        <p className="mt-1 text-xs text-[#0A1F44]/70 leading-relaxed">
          Sign in with your unique Student ID and Passcode (or registered
          10-digit Contact Number) to view your 12-month fee ledger, pay via
          Razorpay, and download receipts or your digital ID card.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 font-medium">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="student-identifier"
            className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
          >
            Student ID *
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#0A1F44]/45">
              <IdCard className="h-4 w-4" />
            </div>
            <input
              id="student-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. RG24XXXX or BW24XXXX"
              disabled={isSubmitting}
              className="w-full rounded-2xl soft-inset pl-10 pr-4 py-3 text-sm font-medium text-[#0A1F44] placeholder:text-[#0A1F44]/40 focus:outline-2 focus:outline-[#1D4ED8]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="student-password"
            className="block font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0A1F44]/80 mb-1.5"
          >
            Passcode or Registered Contact Number *
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#0A1F44]/45">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="student-password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. XXX0000 or 10-digit mobile number"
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
          <KeyRound className="h-4 w-4 text-[#E8CF7A]" />
          <span>
            {isSubmitting
              ? "Verifying Student Credentials..."
              : "Sign In to Student Dashboard"}
          </span>
        </button>

        <div className="rounded-2xl soft-inset p-4 text-xs text-[#0A1F44]/75 space-y-1.5">
          <p className="font-bold text-[#0A1F44]">Student Login Format:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              <span className="font-semibold text-[#0A1F44]">Student ID:</span>{" "}
              Your registration code (e.g.{" "}
              <code className="font-mono-tech font-bold text-[#1D4ED8]">
                RG24XXXX
              </code>
              ).
            </li>
            <li>
              <span className="font-semibold text-[#0A1F44]">Passcode:</span>{" "}
              First 3 letters of your Name + Last 4 digits of your Student ID
              (e.g.{" "}
              <code className="font-mono-tech font-bold text-[#1D4ED8]">
                XXX0000
              </code>
              ) or your registered 10-digit Contact Number.
            </li>
          </ul>
        </div>
      </form>

      <div className="pt-4 border-t border-[#0A1F44]/10 flex items-center justify-between text-xs">
        <span className="text-[#0A1F44]/65">Staff or Administrator?</span>
        <Link
          href="/admin-login"
          className="inline-flex items-center gap-1.5 font-semibold text-[#0A1F44] hover:text-[#1D4ED8] hover:underline"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#C9A227]" />
          <span>Open Admin Portal Login &rarr;</span>
        </Link>
      </div>
    </div>
  );
}

export default function StudentLoginPage() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-gradient-to-br from-[#F4F7FC] via-[#F7F9FD] to-[#EBF2FF]">
      {/* Left Brand Column */}
      <div className="relative hidden lg:flex lg:w-[46%] flex-col justify-between bg-gradient-to-br from-[#071633] via-[#0F2C6B] to-[#1D4ED8] p-12 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-35 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 18% 20%, rgba(96, 165, 250, 0.45), transparent 50%), radial-gradient(circle at 82% 80%, rgba(232, 207, 122, 0.28), transparent 52%)",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <BrightwayCrestWordmark dark />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[#E8CF7A] px-3.5 py-1 font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.2em]">
            Affiliated to RGYCSM · ISO 9001:2015
          </span>
          <h2 className="font-cormorant text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.08]">
            Student Self-Service &amp; Fee Ledger Portal.
          </h2>
          <p className="text-blue-100/85 text-sm leading-relaxed">
            View your monthly tuition ledger, pay fees securely via Razorpay,
            download verified PDF receipts, and access your digital Student ID
            card from anywhere.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-3.5">
              <p className="text-xs font-bold text-white">12-Month Ledger</p>
              <p className="text-[11px] text-blue-100/75 mt-0.5">
                Instant status &amp; PDF receipts
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-3.5">
              <p className="text-xs font-bold text-white">Digital ID Card</p>
              <p className="text-[11px] text-blue-100/75 mt-0.5">
                Download CR80 PNG &amp; PDF
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-blue-100/65 flex items-center justify-between font-mono-tech border-t border-white/10 pt-5">
          <span>&copy; {new Date().getFullYear()} BRIGHTWAY</span>
          <span>18, Rajdanga Gold Park, Kolkata - 700 107</span>
        </div>
      </div>

      {/* Right Student Login Form Column */}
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
            href="/admissions"
            className="text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            Online Admission Form &rarr;
          </Link>
        </div>

        <div className="w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl border border-[#0A1F44]/10 shadow-[0_24px_60px_rgba(10,31,68,0.09)] p-7 sm:p-9">
          <Suspense
            fallback={
              <div className="text-sm text-[#0A1F44]/60">
                Loading Student Login...
              </div>
            }
          >
            <StudentLoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
