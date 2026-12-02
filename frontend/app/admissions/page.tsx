"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Camera,
  Loader2,
  Send,
  ArrowLeft,
  Printer,
  FileText,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { useToast } from "@/components/ui/toast";
import { CameraPhotoCapture } from "@/components/ui/camera-photo-capture";

function CharBoxesDisplay({
  value,
  count,
  color = "#222",
}: {
  value: string;
  count: number;
  color?: string;
}) {
  const chars = (value || "").toUpperCase().slice(0, count).split("");
  const boxes = Array.from({ length: count }, (_, idx) => chars[idx] || "");
  return (
    <div className="flex flex-wrap">
      {boxes.map((ch, i) => (
        <div
          key={i}
          style={{ borderColor: color }}
          className="w-6 h-6 border text-center text-xs font-extrabold flex items-center justify-center bg-white text-slate-900 select-none"
        >
          {ch}
        </div>
      ))}
    </div>
  );
}

export default function OnlineAdmissionPage() {
  // Switch between the two official supplied HTML Admission Forms:
  // 1. "CERT" -> RGVCSM Admission Form (gemini-code-1795701867330.html)
  // 2. "NON-CERT" -> Brightway Computer Education Admission Form (gemini-code-1795701982077.html)
  const [formType, setFormType] = useState<"CERT" | "NON-CERT">("CERT");

  // NON-CERT Form Course Applied For options (no Certificate; includes Professional)
  const NON_CERT_COURSE_OPTIONS = [
    "Non-Certificate",
    "School Course",
    "College Course",
    "Professional",
  ] as const;

  const [ascCentreName, setAscCentreName] = useState(
    "BRIGHTWAY COMPUTER EDU"
  );
  const [ascCentreCode, setAscCentreCode] = useState("WB-631");
  const [certCourseName, setCertCourseName] = useState<string>("");
  const [courseName, setCourseName] = useState<string>("Non-Certificate");
  const [courseCode, setCourseCode] = useState("RG-01");
  const [admissionDate, setAdmissionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [studentName, setStudentName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [guardianOccupation, setGuardianOccupation] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [gender, setGender] = useState("M");
  const [medium, setMedium] = useState("E");
  const [religion, setReligion] = useState("HINDU");
  const [dob, setDob] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [guardianContact, setGuardianContact] = useState("");
  const [qualification, setQualification] = useState("12th");
  const [board1, setBoard1] = useState("");
  const [school1, setSchool1] = useState("");
  const [yearClass1, setYearClass1] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<{
    application_number: string;
    student_name: string;
    form_type: string;
    course_name: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const handlePhotoFile = (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast({
        type: "error",
        title: "Photograph Too Large",
        description: "Please upload an image smaller than 2 MB.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handlePhotoFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !contactNumber.trim()) {
      toast({
        type: "error",
        title: "Required Fields Missing",
        description:
          "Please fill in Applicant Full Name and 10-digit Mobile Number.",
      });
      return;
    }

    if (formType === "CERT" && !certCourseName.trim()) {
      toast({
        type: "error",
        title: "Course Name Required",
        description:
          "Please enter the Course Name for your Certified Course application.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const qualSummary =
        formType === "NON-CERT" && (board1 || school1 || yearClass1)
          ? `${board1} | ${school1} | ${yearClass1}`
          : qualification;

      const resolvedCourseCategory =
        formType === "CERT" ? "Certified" : formType;
      const resolvedCourseName =
        formType === "CERT"
          ? certCourseName.trim().toUpperCase()
          : courseName.trim();

      const res = await fetch("/api/backend/v1/admissions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form_type: formType,
          student_name: studentName.trim().toUpperCase(),
          parent_name: fatherName.trim().toUpperCase(),
          mother_name: motherName.trim().toUpperCase(),
          guardian_occupation: guardianOccupation.trim().toUpperCase(),
          dob,
          gender,
          medium,
          religion: religion.trim().toUpperCase(),
          qualification: qualSummary,
          contact_number: contactNumber.trim(),
          whatsapp_number: (whatsappNumber || contactNumber).trim(),
          guardian_contact: guardianContact.trim(),
          address: address.trim().toUpperCase(),
          district: district.trim().toUpperCase(),
          pin_code: pinCode.trim(),
          course: resolvedCourseCategory,
          course_name: resolvedCourseName,
          course_code: courseCode.trim().toUpperCase(),
          asc_centre_name: ascCentreName.trim().toUpperCase(),
          asc_centre_code: ascCentreCode.trim().toUpperCase(),
          admission_date: admissionDate,
          photo_data_url: photoDataUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          json?.error?.message || "Failed to submit online admission form."
        );
      }
      setSubmittedApp({
        application_number: json.data.application_number,
        student_name: json.data.student_name,
        form_type: formType,
        course_name: resolvedCourseName,
      });
      toast({
        type: "success",
        title: "Admission Form Submitted",
        description:
          "Your application has been sent to the Super Admin dashboard for verification.",
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Submission Error",
        description:
          err instanceof Error
            ? err.message
            : "Could not submit admission form.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <div className="print:hidden">
        <PublicHeader />
      </div>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 pt-24 pb-10 sm:pt-28 sm:px-6">
        {/* Top Switcher & Print Controls */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E3A8A] hover:text-[#2563EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Brightway Homepage</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white p-1 border border-slate-300 shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  setFormType("CERT");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                  formType === "CERT"
                    ? "bg-[#b51f24] text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>1. CERT Form (RGYCSM Official)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormType("NON-CERT");
                  if (
                    !NON_CERT_COURSE_OPTIONS.includes(
                      courseName as (typeof NON_CERT_COURSE_OPTIONS)[number]
                    )
                  ) {
                    setCourseName("Non-Certificate");
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                  formType === "NON-CERT"
                    ? "bg-[#16214c] text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>2. NON-CERT Form (Brightway Official)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Print A4 Form</span>
            </button>
          </div>
        </div>

        {submittedApp ? (
          <div className="rounded-3xl border-2 border-emerald-300 bg-white p-8 shadow-lg text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-[#1E3A8A]">
              Admission Application Received!
            </h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Thank you, <strong>{submittedApp.student_name}</strong>. Your{" "}
              <strong>{submittedApp.form_type}</strong> online admission request for{" "}
              <strong>{submittedApp.course_name}</strong> has been sent to the{" "}
              <strong>Brightway Super Admin Dashboard</strong> for verification and Student ID assignment.
            </p>
            <div className="inline-block rounded-2xl bg-blue-50 border border-blue-200 px-6 py-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Application Reference Number
              </span>
              <span className="font-mono text-lg font-black text-[#1E3A8A]">
                {submittedApp.application_number}
              </span>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setSubmittedApp(null)}
                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-extrabold text-slate-700 cursor-pointer"
              >
                Submit Another Application
              </button>
              <Link
                href="/"
                className="rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white"
              >
                Return to Homepage
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handlePhotoChange}
              className="hidden"
            />

            {/* ==============================================================
                FORM 1: CERT ADMISSION FORM — RGYCSM (Official Logo)
               ============================================================== */}
            {formType === "CERT" ? (
              <div className="mx-auto max-w-[840px] bg-white p-6 sm:p-9 shadow-xl border-t-4 border-[#b51f24] text-slate-900">
                {/* Header with Official RGYCSM Seal Logo */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-3">
                  <div className="w-28 flex flex-col items-center text-center">
                    <img
                      src="/rgycsm-logo.png"
                      alt="RGYCSM Official Seal"
                      className="h-24 w-auto object-contain"
                    />
                  </div>

                  <div className="flex-1 text-center px-2">
                    <div className="text-xs font-bold text-slate-800 tracking-wide">
                      GOVT. OF INDIA APPROVED
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-[#b51f24] leading-tight">
                      RAJEEV GANDHI YOUTH COMPUTER
                      <br />
                      SAKSHARTA MISSION
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">
                      An ISO 9001:2015 Certified Organization
                    </div>
                    <div className="text-[10px] text-slate-700 leading-snug mt-1">
                      A National Programme Of Information Technology Education &amp; Development
                      <br />
                      An Autonomous Institution Register Under The Public Trust Act
                      <br />
                      Reg No. IV/01632/2014 Public Trust Act, W.B. NCT New Delhi, Govt. Of India
                    </div>
                  </div>

                  {/* Photo Upload & Direct Camera Capture Box */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-28 h-33 border-2 border-slate-800 flex flex-col items-center justify-center text-center p-1 hover:bg-red-50/40 cursor-pointer overflow-hidden"
                    >
                      {photoDataUrl ? (
                        <img
                          src={photoDataUrl}
                          alt="Applicant"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <Camera className="h-5 w-5 text-[#b51f24] mb-1" />
                          <span className="text-[10px] font-bold text-slate-700">
                            APPLICANT PHOTO
                          </span>
                        </>
                      )}
                    </button>
                    <div className="print:hidden">
                      <CameraPhotoCapture
                        compact
                        onFileSelected={handlePhotoFile}
                        cameraLabel="Camera"
                        fileLabel="File"
                      />
                    </div>
                  </div>
                </div>

                {/* Red Banner */}
                <div className="bg-[#b51f24] text-white text-center text-xl font-extrabold tracking-widest py-1 mb-2">
                  ADMISSION FORM (CERTIFICATE COURSE)
                </div>

                <div className="text-[11px] font-extrabold text-slate-900 mb-4">
                  FILL IN THE BLANKS BLOCK LETTERS (ENGLISH) BY USING BLUE / BLACK PEN
                </div>

                {/* Block-letter Interactive Form Fields */}
                <div className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="font-bold block mb-1">
                        Asc Centre Name
                      </label>
                      <input
                        type="text"
                        value={ascCentreName}
                        onChange={(e) =>
                          setAscCentreName(e.target.value.toUpperCase())
                        }
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                      />
                      <CharBoxesDisplay
                        value={ascCentreName}
                        count={22}
                        color="#222"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Asc Centre Code
                      </label>
                      <input
                        type="text"
                        value={ascCentreCode}
                        onChange={(e) =>
                          setAscCentreCode(e.target.value.toUpperCase())
                        }
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                      />
                      <CharBoxesDisplay
                        value={ascCentreCode}
                        count={7}
                        color="#222"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold block mb-1">
                        Course Category
                      </label>
                      <div className="w-full border border-slate-800 bg-red-50/70 px-2.5 py-1.5 font-mono font-extrabold text-[#b51f24] select-none">
                        Certified
                      </div>
                      <input type="hidden" name="course_category" value="Certified" />
                    </div>
                    <div>
                      <label className="font-bold block mb-1 text-[#b51f24]">
                        COURSE NAME *
                      </label>
                      <input
                        type="text"
                        required
                        value={certCourseName}
                        onChange={(e) =>
                          setCertCourseName(e.target.value.toUpperCase())
                        }
                        placeholder="Enter Course Name"
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                      />
                      <CharBoxesDisplay
                        value={certCourseName}
                        count={10}
                        color="#222"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Date of Admission
                      </label>
                      <input
                        type="date"
                        value={admissionDate}
                        onChange={(e) => setAdmissionDate(e.target.value)}
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold mb-1"
                      />
                      <CharBoxesDisplay
                        value={admissionDate.replace(/-/g, "")}
                        count={8}
                        color="#222"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold block mb-1">
                      Full name of the applicant (space should be given between First name, Surname &amp; Last name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) =>
                        setStudentName(e.target.value.toUpperCase())
                      }
                      placeholder="APPLICANT FULL NAME IN BLOCK LETTERS"
                      className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                    />
                    <CharBoxesDisplay
                      value={studentName}
                      count={28}
                      color="#222"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">
                      Father&apos;s name (space should be given between First name, Surname &amp; Last name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) =>
                        setFatherName(e.target.value.toUpperCase())
                      }
                      placeholder="FATHER'S FULL NAME"
                      className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                    />
                    <CharBoxesDisplay
                      value={fatherName}
                      count={28}
                      color="#222"
                    />
                  </div>

                  <div>
                    <label className="font-bold block mb-1">
                      Mother&apos;s name (space should be given between First name, Surname &amp; Last name)
                    </label>
                    <input
                      type="text"
                      value={motherName}
                      onChange={(e) =>
                        setMotherName(e.target.value.toUpperCase())
                      }
                      placeholder="MOTHER'S FULL NAME"
                      className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                    />
                    <CharBoxesDisplay
                      value={motherName}
                      count={28}
                      color="#222"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="font-bold block mb-1">
                        Complete Address for Correspondence (Do not repeat name) *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={address}
                        onChange={(e) =>
                          setAddress(e.target.value.toUpperCase())
                        }
                        placeholder="HOUSE / FLAT NO., STREET, LOCALITY, POST OFFICE, CITY"
                        className="w-full border border-slate-800 px-3 py-2 font-mono font-bold uppercase resize-y leading-relaxed"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold block mb-1">
                          District *
                        </label>
                        <input
                          type="text"
                          required
                          value={district}
                          onChange={(e) =>
                            setDistrict(e.target.value.toUpperCase())
                          }
                          placeholder="E.G. KOLKATA / SOUTH 24 PARGANAS"
                          className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase"
                        />
                      </div>
                      <div>
                        <label className="font-bold block mb-1 text-[#b51f24]">
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) =>
                            setPinCode(e.target.value.replace(/[^0-9]/g, ""))
                          }
                          placeholder="E.G. 700107"
                          className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    <div>
                      <label className="font-bold block mb-1">
                        Sex (M-male / F-female)
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-bold"
                      >
                        <option value="M">M - Male</option>
                        <option value="F">F - Female</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Books / Medium (E / B)
                      </label>
                      <select
                        value={medium}
                        onChange={(e) => setMedium(e.target.value)}
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-bold"
                      >
                        <option value="E">E - English</option>
                        <option value="B">B - Bengali</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold block mb-1">Religion</label>
                      <input
                        type="text"
                        value={religion}
                        onChange={(e) =>
                          setReligion(e.target.value.toUpperCase())
                        }
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold uppercase"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold block mb-1">
                        Mobile no. (10 digits) *
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="10-digit Mobile"
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold mb-1"
                      />
                      <CharBoxesDisplay
                        value={contactNumber}
                        count={10}
                        color="#222"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Whatsapp no. (10 digits)
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="10-digit WhatsApp"
                        className="w-full border border-slate-800 px-2.5 py-1.5 font-mono font-bold mb-1"
                      />
                      <CharBoxesDisplay
                        value={whatsappNumber || contactNumber}
                        count={10}
                        color="#222"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">
                        Qualification
                      </label>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(["10th", "12th", "Graduate", "Others"] as const).map(
                          (q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setQualification(q)}
                              className={`px-2.5 py-1 border text-xs font-extrabold cursor-pointer ${
                                qualification === q
                                  ? "bg-[#b51f24] text-white border-[#b51f24]"
                                  : "bg-white text-slate-800 border-slate-800"
                              }`}
                            >
                              {q} {qualification === q ? "✓" : ""}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Declaration & Signature Footer */}
                  <div className="flex flex-col sm:flex-row items-end justify-between gap-6 pt-4 border-t border-slate-300">
                    <p className="text-[10px] leading-snug text-slate-700 text-justify flex-1">
                      I hereby declare that all the particulars stated in this application are true to the best of my knowledge and belief. I have understood all the provision of the prospectus and agree to abide by them. In the event of suppression or distortion of any fact like educational qualification, study period etc. Provided by me in my application form, I shall understand that my admission will be cancelled and I will be liable for the cancellation.
                    </p>
                    <div className="w-56 flex flex-col items-center shrink-0">
                      <div className="w-full h-10 border border-slate-800 flex items-center justify-center font-serif italic text-sm text-slate-700">
                        {studentName}
                      </div>
                      <span className="text-xs font-bold mt-1">
                        Signature of The Applicant
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ==============================================================
                 FORM 2: NON-CERT ADMISSION FORM — BRIGHTWAY (gemini-code-1795701982077.html)
                 ============================================================== */
              <div className="mx-auto max-w-[840px] bg-white p-6 sm:p-9 shadow-xl border-t-4 border-[#16214c] text-[#111836]">
                {/* Header with Official Brightway Logo */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-3">
                  <div className="w-36 flex justify-center">
                    <img
                      src="/brightway-logo.png"
                      alt="Brightway Computer Education"
                      className="h-16 w-auto object-contain"
                    />
                  </div>

                  <div className="flex-1 text-center">
                    <div className="text-2xl font-black text-[#16214c] tracking-wide">
                      BRIGHTWAY COMPUTER EDUCATION
                    </div>
                    <div className="text-xs font-bold text-[#16214c] mt-0.5">
                      18, RAJDANGA GOLD PARK KOL 107
                    </div>
                    <div className="text-xs font-bold text-[#16214c] mt-0.5">
                      PH: 8013554924
                    </div>
                    <div className="text-sm font-extrabold text-[#16214c] underline underline-offset-4 mt-1.5">
                      ADMISSION FORM (NON-CERTIFICATE COURSE)
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-27 h-32 border-2 border-[#16214c] flex flex-col items-center justify-center text-center p-1 hover:bg-blue-50/40 cursor-pointer overflow-hidden"
                    >
                      {photoDataUrl ? (
                        <img
                          src={photoDataUrl}
                          alt="Applicant"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <Camera className="h-5 w-5 text-[#16214c] mb-1" />
                          <span className="text-[10px] font-bold text-[#16214c]">
                            PHOTO
                          </span>
                        </>
                      )}
                    </button>
                    <div className="print:hidden">
                      <CameraPhotoCapture
                        compact
                        onFileSelected={handlePhotoFile}
                        cameraLabel="Camera"
                        fileLabel="File"
                      />
                    </div>
                  </div>
                </div>

                {/* Thick Navy Divider */}
                <div className="h-1 bg-[#16214c] mb-3" />

                <div className="text-xs font-extrabold text-[#16214c] mb-4">
                  Fill the form in BLOCK Capital letters (English) Using Blue/Black ink only.
                </div>

                <div className="space-y-3.5 text-xs">
                  {/* 1. Full Name */}
                  <div>
                    <label className="font-bold text-[#16214c] block mb-1">
                      1. &nbsp;Full Name of the Applicant. *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) =>
                        setStudentName(e.target.value.toUpperCase())
                      }
                      placeholder="FULL NAME IN BLOCK LETTERS"
                      className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                    />
                    <CharBoxesDisplay
                      value={studentName}
                      count={28}
                      color="#2b3556"
                    />
                  </div>

                  {/* 2. Guardian's Name & Occupation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        2. &nbsp;Guardian&apos;s Name. *
                      </label>
                      <input
                        type="text"
                        required
                        value={fatherName}
                        onChange={(e) =>
                          setFatherName(e.target.value.toUpperCase())
                        }
                        placeholder="GUARDIAN'S NAME"
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                      />
                      <CharBoxesDisplay
                        value={fatherName}
                        count={16}
                        color="#2b3556"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        Guardian&apos;s Occupation
                      </label>
                      <input
                        type="text"
                        value={guardianOccupation}
                        onChange={(e) =>
                          setGuardianOccupation(e.target.value.toUpperCase())
                        }
                        placeholder="OCCUPATION"
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold uppercase mb-1"
                      />
                      <CharBoxesDisplay
                        value={guardianOccupation}
                        count={11}
                        color="#2b3556"
                      />
                    </div>
                  </div>

                  {/* 3. Complete Address, District & PIN Code */}
                  <div className="space-y-3">
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        3. &nbsp;Complete Address. *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={address}
                        onChange={(e) =>
                          setAddress(e.target.value.toUpperCase())
                        }
                        placeholder="HOUSE / FLAT NO., STREET, LOCALITY, POST OFFICE, CITY"
                        className="w-full border border-[#2b3556] px-3 py-2 font-mono font-bold uppercase resize-y leading-relaxed"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-[#16214c] block mb-1">
                          District *
                        </label>
                        <input
                          type="text"
                          required
                          value={district}
                          onChange={(e) =>
                            setDistrict(e.target.value.toUpperCase())
                          }
                          placeholder="E.G. KOLKATA / SOUTH 24 PARGANAS"
                          className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold uppercase"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-[#16214c] block mb-1">
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) =>
                            setPinCode(e.target.value.replace(/[^0-9]/g, ""))
                          }
                          placeholder="E.G. 700107"
                          className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. Student's & Guardian's Contact Number (+91) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        4. &nbsp;Student&apos;s Contact Number (+91). *
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="10-digit Student Contact"
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold mb-1"
                      />
                      <CharBoxesDisplay
                        value={`+91${contactNumber}`}
                        count={13}
                        color="#2b3556"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        Guardian&apos;s Contact Number (+91).
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={guardianContact}
                        onChange={(e) => setGuardianContact(e.target.value)}
                        placeholder="10-digit Guardian Contact"
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold mb-1"
                      />
                      <CharBoxesDisplay
                        value={`+91${guardianContact}`}
                        count={13}
                        color="#2b3556"
                      />
                    </div>
                  </div>

                  {/* 5. Date of Birth & 6. Gender */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        5. &nbsp;Date of Birth
                      </label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        6. &nbsp;Gender
                      </label>
                      <div className="inline-flex border border-[#2b3556]">
                        {(
                          [
                            { code: "M", label: "Male" },
                            { code: "F", label: "Female" },
                          ] as const
                        ).map((g) => (
                          <button
                            key={g.code}
                            type="button"
                            onClick={() => setGender(g.code)}
                            className={`px-4 py-1.5 font-bold cursor-pointer ${
                              gender === g.code
                                ? "bg-[#16214c] text-white"
                                : "bg-white text-[#16214c]"
                            }`}
                          >
                            {g.label} {gender === g.code ? "✓" : ""}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 7. Details Of Academic Qualification */}
                  <div>
                    <label className="font-bold text-[#16214c] block mb-1">
                      7. &nbsp;Details Of Academic Qualification.
                    </label>
                    <table className="w-full border-collapse border border-[#2b3556]">
                      <thead>
                        <tr className="bg-slate-50 text-[#16214c]">
                          <th className="border border-[#2b3556] py-1.5 px-2 text-center">
                            Name of Board
                          </th>
                          <th className="border border-[#2b3556] py-1.5 px-2 text-center">
                            School/College Name
                          </th>
                          <th className="border border-[#2b3556] py-1.5 px-2 text-center">
                            Academic Year/Class
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-[#2b3556] p-0">
                            <input
                              type="text"
                              value={board1}
                              onChange={(e) => setBoard1(e.target.value)}
                              placeholder="e.g. WBBSE / CBSE / ICSE"
                              className="w-full px-2 py-1.5 outline-hidden"
                            />
                          </td>
                          <td className="border border-[#2b3556] p-0">
                            <input
                              type="text"
                              value={school1}
                              onChange={(e) => setSchool1(e.target.value)}
                              placeholder="School or College Name"
                              className="w-full px-2 py-1.5 outline-hidden"
                            />
                          </td>
                          <td className="border border-[#2b3556] p-0">
                            <input
                              type="text"
                              value={yearClass1}
                              onChange={(e) => setYearClass1(e.target.value)}
                              placeholder="e.g. Class IX / 2026"
                              className="w-full px-2 py-1.5 outline-hidden"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* 8. Course Applied For & Date of Admission */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        8. &nbsp;Course Applied For. *
                      </label>
                      <select
                        required
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                        className="w-full border border-[#2b3556] bg-white px-2.5 py-1.5 font-bold text-[#16214c]"
                      >
                        {NON_CERT_COURSE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-[#16214c] block mb-1">
                        Date of Admission
                      </label>
                      <input
                        type="date"
                        value={admissionDate}
                        onChange={(e) => setAdmissionDate(e.target.value)}
                        className="w-full border border-[#2b3556] px-2.5 py-1.5 font-mono font-bold"
                      />
                    </div>
                  </div>

                  {/* Declaration */}
                  <div className="text-center pt-2">
                    <div className="font-extrabold text-[#16214c] underline">
                      DECLARATION BY THE APPLICANT
                    </div>
                    <p className="text-[11px] text-[#16214c] mt-1 leading-snug">
                      I have read all the rules and regulations of the institute and admission to the course applied for. I declare that the above information is true and correct to my knowledge and belief and I fully understand that my admission will stand cancelled if any information by me is found to be false or twisted.
                    </p>
                  </div>

                  <div className="flex justify-between items-end pt-6 pb-2">
                    <div className="w-48 text-center border-t border-dashed border-[#16214c] pt-1 font-bold text-[#16214c]">
                      Signature of the guardian
                    </div>
                    <div className="w-48 text-center border-t border-dashed border-[#16214c] pt-1 font-bold text-[#16214c]">
                      Signature of the student
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Bar */}
            <div className="mx-auto max-w-[840px] flex justify-end gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-5 py-3.5 text-xs font-extrabold shadow-xs cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#1E3A8A]" />
                <span>Print Official Form</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1E3A8A] disabled:opacity-60 text-white px-7 py-3.5 text-sm font-extrabold shadow-md cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#FBBF24]" />
                ) : (
                  <Send className="h-4 w-4 text-[#FBBF24]" />
                )}
                <span>
                  {isSubmitting
                    ? "Submitting Application..."
                    : `Submit ${formType} Admission Form Online`}
                </span>
              </button>
            </div>
          </form>
        )}
      </main>

      <div className="print:hidden">
        <PublicFooter />
      </div>
    </div>
  );
}
