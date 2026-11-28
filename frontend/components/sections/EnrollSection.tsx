"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Sparkles,
  FileCheck2,
  Phone,
  MapPin,
} from "lucide-react";
import { ACADEMY_COURSES, SITE_CONTENT } from "@/content/site";
import { useToast } from "@/components/ui/toast";
import { usePointerGlow } from "@/hooks/usePointerGlow";

/**
 * Section 9.10: Enroll & Book a Free Demo Class Glass Slab.
 * Wired directly to the real backend `/api/backend/v1/admissions/submit` endpoint
 * so inquiries appear immediately in the Super Admin Online Admissions desk.
 * Zero backend changes, full inline validation with helpful fix messages.
 */
export function EnrollSection({
  isNight,
  preselectedCourse,
}: {
  isNight: boolean;
  preselectedCourse?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [courseCode, setCourseCode] = useState(
    preselectedCourse || ACADEMY_COURSES[0].code
  );
  const [preferredBatch, setPreferredBatch] = useState("Morning Batch");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceNo, setReferenceNo] = useState<string | null>(null);

  const glowRef = usePointerGlow<HTMLDivElement>();
  const { toast } = useToast();

  useEffect(() => {
    if (preselectedCourse) {
      setCourseCode(preselectedCourse);
    }
  }, [preselectedCourse]);

  const validate = () => {
    const errs: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) {
      errs.name = "Enter your full name (at least 2 characters)";
    }
    const cleanDigits = phone.replace(/\D/g, "");
    if (cleanDigits.length !== 10) {
      errs.phone = "Phone number needs 10 digits";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCourseObj =
      ACADEMY_COURSES.find((c) => c.code === courseCode) || ACADEMY_COURSES[0];

    setIsSubmitting(true);
    try {
      const cleanPhone = phone.replace(/\D/g, "").slice(-10);
      const res = await fetch("/api/backend/v1/admissions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form_type: selectedCourseObj.formType,
          student_name: name.trim().toUpperCase(),
          parent_name: "DEMO / WEB INQUIRY",
          contact_number: cleanPhone,
          whatsapp_number: cleanPhone,
          address: "RAJDANGA GOLD PARK / WEB DEMO REQUEST",
          pin_code: "700107",
          course: selectedCourseObj.formType,
          course_name: selectedCourseObj.code,
          course_code: selectedCourseObj.code,
          asc_centre_name: "BRIGHTWAY COMPUTER EDU",
          asc_centre_code: "WB-631",
          class_timing: preferredBatch,
          reference_from: "Website Demo Class Booking",
          admission_date: new Date().toISOString().slice(0, 10),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          json?.error?.message || "Could not submit demo class booking."
        );
      }

      setReferenceNo(json?.data?.application_number || "BW-DEMO");
      toast({
        type: "success",
        title: "Demo class booked. We'll text you the details.",
        description: `Reference: ${
          json?.data?.application_number || "Logged"
        } · ${selectedCourseObj.code} (${preferredBatch})`,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Could not book demo class",
        description:
          err instanceof Error
            ? err.message
            : "Please call 8013554924 or use the Online Admission Form.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="book-demo"
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <div
        ref={glowRef}
        className={`glass ${
          isNight ? "text-white" : "glass-day text-[#0B0C1F]"
        } rounded-[28px] p-1.5 shadow-2xl`}
      >
        <div
          className={`rounded-[23px] p-6 sm:p-10 ${
            isNight
              ? "bg-[#0B0C1F]/78 text-white"
              : "bg-white/92 text-[#0B0C1F]"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Info */}
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8E6]/20 border border-[#14B8E6]/40 text-[#14B8E6] px-3 py-1 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Try a real lab session first</span>
              </span>
              <h2 className="font-bricolage text-3xl sm:text-4xl font-bold tracking-tight">
                Book a free demo class
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed opacity-80">
                Sit at a 1:1 terminal at our Rajdanga Gold Park lab, meet your
                instructor, and review the full RGYCSM course syllabus before
                you enroll.
              </p>

              <div className="space-y-2.5 pt-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#7BE05A]" />
                  <span>
                    Call or WhatsApp:{" "}
                    <strong className="font-mono">
                      {SITE_CONTENT.contact.phone}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#FF4F7B]" />
                  <span>{SITE_CONTENT.contact.address}</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14B8E6] hover:underline"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Need the full printable A4 Admission Form? Open here</span>
                </Link>
              </div>
            </div>

            {/* Right Form */}
            <div className="lg:col-span-7">
              {referenceNo ? (
                <div className="rounded-[20px] border border-[#7BE05A]/40 bg-[#7BE05A]/12 p-6 text-center space-y-3">
                  <CheckCircle2 className="h-10 w-10 text-[#7BE05A] mx-auto" />
                  <h3 className="font-bricolage text-xl font-bold">
                    Demo class booked. We&apos;ll text you the details.
                  </h3>
                  <p className="text-xs opacity-85">
                    Your inquiry reference is{" "}
                    <strong className="font-mono text-[#14B8E6]">
                      {referenceNo}
                    </strong>
                    . You can also visit {SITE_CONTENT.contact.address} during
                    morning or evening batch hours.
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setReferenceNo(null);
                        setName("");
                        setPhone("");
                      }}
                      className="pressable rounded-full border border-current/20 px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      Book for another student
                    </button>
                    <Link
                      href={`/admissions?course=${encodeURIComponent(
                        courseCode
                      )}`}
                      className="pressable rounded-full bg-[#14B8E6] px-4 py-2 text-xs font-extrabold text-[#0B0C1F]"
                    >
                      Complete full Admission Form
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="demo-name"
                        className="block text-xs font-bold mb-1.5"
                      >
                        Your full name
                      </label>
                      <input
                        id="demo-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name)
                            setFieldErrors({ ...fieldErrors, name: undefined });
                        }}
                        placeholder="e.g. Subham Chatterjee"
                        className={`w-full rounded-[14px] border px-3.5 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6D4AFF] ${
                          isNight
                            ? "border-white/20 bg-white/8 text-white placeholder:text-white/40"
                            : "border-slate-300 bg-white text-[#0B0C1F] placeholder:text-slate-400"
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs font-semibold text-[#FF4F7B]">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="demo-phone"
                        className="block text-xs font-bold mb-1.5"
                      >
                        10-digit mobile / WhatsApp number
                      </label>
                      <input
                        id="demo-phone"
                        type="tel"
                        required
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone)
                            setFieldErrors({
                              ...fieldErrors,
                              phone: undefined,
                            });
                        }}
                        placeholder="10-digit mobile number"
                        className={`w-full rounded-[14px] border px-3.5 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6D4AFF] ${
                          isNight
                            ? "border-white/20 bg-white/8 text-white placeholder:text-white/40"
                            : "border-slate-300 bg-white text-[#0B0C1F] placeholder:text-slate-400"
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-xs font-semibold text-[#FF4F7B]">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="demo-course"
                        className="block text-xs font-bold mb-1.5"
                      >
                        Course of interest
                      </label>
                      <select
                        id="demo-course"
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value)}
                        className={`w-full rounded-[14px] border px-3.5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#6D4AFF] ${
                          isNight
                            ? "border-white/20 bg-[#0B0C1F] text-white"
                            : "border-slate-300 bg-white text-[#0B0C1F]"
                        }`}
                      >
                        {ACADEMY_COURSES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} — {c.shortName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="demo-batch"
                        className="block text-xs font-bold mb-1.5"
                      >
                        Preferred batch timing
                      </label>
                      <select
                        id="demo-batch"
                        value={preferredBatch}
                        onChange={(e) => setPreferredBatch(e.target.value)}
                        className={`w-full rounded-[14px] border px-3.5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#6D4AFF] ${
                          isNight
                            ? "border-white/20 bg-[#0B0C1F] text-white"
                            : "border-slate-300 bg-white text-[#0B0C1F]"
                        }`}
                      >
                        <option value="Morning Batch">
                          Morning Lab Batch (Mon – Sat)
                        </option>
                        <option value="Evening Batch">
                          Evening Lab Batch (Mon – Sat)
                        </option>
                        <option value="Weekend / School Slot">
                          Saturday / School CS Slot
                        </option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="pressable flex w-full items-center justify-center gap-2 rounded-full bg-[#14B8E6] hover:bg-[#38BDF8] disabled:opacity-60 px-6 py-4 text-sm font-extrabold text-[#0B0C1F] shadow-[0_14px_34px_-8px_rgba(20,184,230,0.6)] cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Booking your demo class...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Book a free demo class</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
