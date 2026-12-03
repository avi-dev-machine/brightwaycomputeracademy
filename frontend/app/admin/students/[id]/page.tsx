"use client";

import { useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  User,
  GraduationCap,
  Wallet,
  Calendar,
  FileText,
  Bell,
  CalendarOff,
  AlertCircle,
  Download,
  Printer,
  Edit,
  Trash2,
  MessageSquare,
  Send,
  CalendarClock,
  Loader2,
  X,
  Save,
  ShieldCheck,
  IdCard,
  Smartphone,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";
import { CardSkeleton } from "@/components/ui/skeleton";
import { CameraPhotoCapture } from "@/components/ui/camera-photo-capture";
import { StudentIdCardGenerator } from "@/components/id-card/student-id-card-generator";

interface MonthlyLedgerEntry {
  month_year: string;
  month_label: string;
  month_short: string;
  month_name?: string;
  year?: number;
  amount: number;
  fee_amount?: number;
  discount?: number;
  remaining_balance?: number;
  tuition_fees?: number;
  admission_fees?: number;
  exam_fees?: number;
  prospectus_fees?: number;
  status: string;
  is_before_admission?: boolean;
  is_current_month?: boolean;
  payment_id?: string | null;
  invoice_number?: string | null;
  invoice_date?: string | null;
  payment_mode?: string | null;
  received_by?: string | null;
  generated_by_name?: string | null;
  generated_by_admin_id?: string | null;
  generated_by_role?: string | null;
  whatsapp_delivery_status?: string | null;
  whatsapp_url?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  payment_date?: string | null;
  reference?: string | null;
  remarks?: string | null;
  absence_id?: string | null;
  reported_by_teacher?: string | null;
  teacher_contact?: string | null;
  absence_reason?: string | null;
}

interface PaymentRecordItem {
  id: string;
  student_id: string;
  student_name: string;
  course: string;
  amount: number;
  fee_amount?: number;
  discount?: number;
  remaining_balance?: number;
  tuition_fees?: number;
  admission_fees?: number;
  exam_fees?: number;
  prospectus_fees?: number;
  month_year: string;
  month_label: string;
  payment_mode: string;
  invoice_number?: string | null;
  invoice_date?: string | null;
  received_by?: string | null;
  generated_by_name?: string | null;
  generated_by_admin_id?: string | null;
  generated_by_role?: string | null;
  whatsapp_delivery_status?: string | null;
  whatsapp_url?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  reference?: string | null;
  remarks?: string | null;
  status: string;
  payment_date?: string | null;
}

interface AbsenceRecordItem {
  id: string;
  student_id: string;
  student_name: string;
  month_year: string;
  month_label: string;
  status: string;
  reported_by_teacher: string;
  teacher_contact?: string;
  reason: string;
  remarks?: string;
  recorded_by_admin_name: string;
  recorded_by_admin_id: string;
  recorded_by_role: string;
  teacher_notification_status?: string;
  teacher_whatsapp_url?: string;
  created_at: string;
}

interface ReminderRecordItem {
  id: string;
  month_year: string;
  month_label: string;
  amount: number;
  recipient_number: string;
  sent_by_name: string;
  sent_by_admin_id: string;
  sent_by_role: string;
  delivery_status: string;
  whatsapp_url?: string | null;
  message: string;
  created_at: string;
}

interface CompleteStudentProfile {
  id: string;
  name: string;
  full_name: string;
  student_id: string;
  has_student_id: boolean;
  password: string;
  initial_passcode: string;
  parent_name?: string;
  mother_name?: string;
  guardian_contact?: string;
  guardian_occupation?: string;
  dob?: string;
  gender?: string;
  contact_number: string;
  whatsapp_number?: string;
  email?: string;
  address?: string;
  pin_code?: string;
  qualification?: string;
  medium?: string;
  religion?: string;
  asc_centre_name?: string;
  asc_centre_code?: string;
  class_timing?: string;
  reference_from?: string;
  course: string;
  course_name?: string;
  batch: string;
  admission_date?: string;
  effective_admission_month?: string;
  selected_year?: number;
  available_years?: number[];
  monthly_fee: number;
  total_collected?: number;
  total_outstanding?: number;
  paid_months_count?: number;
  unpaid_months_count?: number;
  absent_months_count?: number;
  last_payment_date?: string | null;
  last_invoice_number?: string | null;
  last_payment_mode?: string | null;
  fee_status: string;
  current_month_status: string;
  month: string;
  current_month: string;
  month_label: string;
  photo_url?: string | null;
  active: boolean;
  status: "ACTIVE" | "INACTIVE";
  created_at?: string;
  fee_payments: PaymentRecordItem[];
  monthly_ledger: MonthlyLedgerEntry[];
  absence_records?: AbsenceRecordItem[];
  reminder_history?: ReminderRecordItem[];
}

function getStatusBadgeStyle(status: string) {
  const s = (status || "UNPAID").toUpperCase();
  if (s === "PAID") {
    return {
      bg: "bg-emerald-100 text-emerald-900 border-emerald-300",
      card: "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/60",
      dot: "bg-emerald-600",
      label: "PAID",
    };
  }
  if (s === "PARTIALLY PAID") {
    return {
      bg: "bg-amber-100 text-amber-900 border-amber-300",
      card: "border-amber-300 bg-amber-50/70 hover:bg-amber-100/60",
      dot: "bg-amber-500",
      label: "PARTIALLY PAID",
    };
  }
  if (s === "ABSENT FOR MONTH" || s === "ABSENT") {
    return {
      bg: "bg-slate-200 text-slate-800 border-slate-300",
      card: "border-slate-300 bg-slate-100 hover:bg-slate-200/70",
      dot: "bg-slate-500",
      label: "ABSENT FOR MONTH",
    };
  }
  if (s === "PENDING CONFIRMATION") {
    return {
      bg: "bg-blue-100 text-blue-900 border-blue-300",
      card: "border-blue-300 bg-blue-50/70 hover:bg-blue-100/60",
      dot: "bg-blue-600",
      label: "PENDING CONFIRMATION",
    };
  }
  return {
    bg: "bg-red-100 text-red-900 border-red-300",
    card: "border-red-200 bg-red-50/50 hover:bg-red-100/50",
    dot: "bg-red-600",
    label: "UNPAID",
  };
}

export default function SharedStudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const studentIdentifier = decodeURIComponent(String(params?.id || ""));
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const directoryHref = isSuperAdmin ? "/admin/students" : "/fee-admin/students";

  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [showPreAdmissionMonths, setShowPreAdmissionMonths] = useState(false);

  // Section Refs for Quick Action scrolling
  const calendarRef = useRef<HTMLDivElement>(null);
  const paymentsRef = useRef<HTMLDivElement>(null);
  const absencesRef = useRef<HTMLDivElement>(null);
  const remindersRef = useRef<HTMLDivElement>(null);

  // 1. Selected Month Detail / Billing Modal
  const [selectedMonthEntry, setSelectedMonthEntry] =
    useState<MonthlyLedgerEntry | null>(null);

  // 2. Record Payment / Generate Bill Modal State (Section 9 & 11)
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [billMonthYear, setBillMonthYear] = useState("2026-06");
  const [billStatus, setBillStatus] = useState<
    "PAID" | "PARTIALLY PAID" | "PENDING CONFIRMATION" | "UNPAID"
  >("PAID");
  const [billTuition, setBillTuition] = useState("600");
  const [billAdmission, setBillAdmission] = useState("0");
  const [billExam, setBillExam] = useState("0");
  const [billProspectus, setBillProspectus] = useState("0");
  const [billDiscount, setBillDiscount] = useState("0");
  const [billPaymentMode, setBillPaymentMode] = useState("CASH");
  const [billPaymentDate, setBillPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [billReference, setBillReference] = useState("");
  const [billRemarks, setBillRemarks] = useState("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [recordedBillResult, setRecordedBillResult] = useState<{
    id: string;
    invoice_number?: string;
    status: string;
    amount: number;
    month_year: string;
    payment_mode: string;
    whatsapp_url?: string;
    whatsapp_delivery_status?: string;
    sms_url?: string;
    sms_delivery_status?: string;
  } | null>(null);

  // 3. Send WhatsApp / SMS Fee Reminder Modal State (Section 10)
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderMonthYear, setReminderMonthYear] = useState("2026-06");
  const [reminderPendingAmount, setReminderPendingAmount] = useState("600");
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  // 4. Correct Payment Date Modal State (Section 12)
  const [editingPaymentDateItem, setEditingPaymentDateItem] = useState<{
    paymentId: string;
    invoiceNumber: string;
    monthLabel: string;
    originalPaymentDate: string;
    invoiceDate: string;
  } | null>(null);
  const [newPaymentDateVal, setNewPaymentDateVal] = useState("");
  const [dateCorrectionReason, setDateCorrectionReason] = useState("");
  const [isSavingPaymentDate, setIsSavingPaymentDate] = useState(false);

  // 5. Record Monthly Absence Modal State (Section 13)
  const [showAbsenceModal, setShowAbsenceModal] = useState(false);
  const [absenceMonthYear, setAbsenceMonthYear] = useState("2026-06");
  const [absenceTeacherName, setAbsenceTeacherName] =
    useState("Course Faculty");
  const [absenceTeacherContact, setAbsenceTeacherContact] = useState("");
  const [absenceReason, setAbsenceReason] = useState(
    "Reported absent by teacher for the entire billing month"
  );
  const [absenceRemarks, setAbsenceRemarks] = useState("");
  const [isSubmittingAbsence, setIsSubmittingAbsence] = useState(false);

  // 6. Super Admin Edit Student Registration Modal State (Section 8)
  const [showEditStudentModal, setShowEditStudentModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editStudentId, setEditStudentId] = useState("");
  const [editDob, setEditDob] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editContact, setEditContact] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editParentName, setEditParentName] = useState("");
  const [editGuardianContact, setEditGuardianContact] = useState("");
  const [editCourse, setEditCourse] = useState("CERT");
  const [editCourseName, setEditCourseName] = useState("");
  const [editAdmissionDate, setEditAdmissionDate] = useState("");
  const [editMonthlyFee, setEditMonthlyFee] = useState("600");
  const [editActive, setEditActive] = useState(true);
  const [editQualification, setEditQualification] = useState("");
  const [editPhotoDataUrl, setEditPhotoDataUrl] = useState<string | null>(null);
  const [isSavingStudent, setIsSavingStudent] = useState(false);
  const [photoVersion, setPhotoVersion] = useState<number>(() => Date.now());
  const [showIdCardModal, setShowIdCardModal] = useState(false);

  const {
    data: student,
    isLoading,
    refetch,
  } = useQuery<CompleteStudentProfile>({
    queryKey: ["admin", "student-profile", studentIdentifier, selectedYear],
    queryFn: () =>
      api.get<CompleteStudentProfile>(
        `/v1/admin/students/${encodeURIComponent(studentIdentifier)}`,
        { year: selectedYear }
      ),
    enabled: Boolean(studentIdentifier),
  });

  const refreshProfile = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["admin"] });
  };

  const openPaymentModalForMonth = (entry?: MonthlyLedgerEntry) => {
    if (!student) return;
    const targetMonth = entry?.month_year || student.current_month || "2026-06";
    setBillMonthYear(targetMonth);
    setBillStatus("PAID");
    setBillTuition(
      String(entry?.tuition_fees ?? student.monthly_fee ?? 600)
    );
    setBillAdmission(String(entry?.admission_fees ?? 0));
    setBillExam(String(entry?.exam_fees ?? 0));
    setBillProspectus(String(entry?.prospectus_fees ?? 0));
    setBillDiscount(String(entry?.discount ?? 0));
    setBillPaymentMode(entry?.payment_mode || "CASH");
    setBillPaymentDate(
      entry?.payment_date
        ? String(entry.payment_date).slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setBillReference(entry?.reference || "");
    setBillRemarks(entry?.remarks || "");
    setRecordedBillResult(null);
    setShowPaymentModal(true);
  };

  const openReminderModalForMonth = (entry?: MonthlyLedgerEntry) => {
    if (!student) return;
    const targetMonth = entry?.month_year || student.current_month || "2026-06";
    const pendingAmt =
      entry && entry.status === "PARTIALLY PAID"
        ? entry.remaining_balance || student.monthly_fee
        : student.monthly_fee || 600;
    setReminderMonthYear(targetMonth);
    setReminderPendingAmount(String(pendingAmt));
    setShowReminderModal(true);
  };

  const openAbsenceModalForMonth = (entry?: MonthlyLedgerEntry) => {
    if (!student) return;
    setAbsenceMonthYear(
      entry?.month_year || student.current_month || "2026-06"
    );
    setAbsenceTeacherName(entry?.reported_by_teacher || "Course Faculty");
    setAbsenceTeacherContact(entry?.teacher_contact || "");
    setAbsenceReason(
      entry?.absence_reason ||
        "Reported absent by teacher for the entire billing month"
    );
    setAbsenceRemarks(entry?.remarks || "");
    setShowAbsenceModal(true);
  };

  const openEditStudentModal = () => {
    if (!student) return;
    setEditName(student.name || "");
    setEditStudentId(student.student_id || "");
    setEditDob(student.dob || "");
    setEditGender(student.gender || "");
    setEditContact(student.contact_number || "");
    setEditWhatsapp(student.whatsapp_number || student.contact_number || "");
    setEditEmail(student.email || "");
    setEditAddress(student.address || "");
    setEditParentName(student.parent_name || "");
    setEditGuardianContact(student.guardian_contact || "");
    setEditCourse(student.course || "CERT");
    setEditCourseName(
      student.course_name &&
        student.course_name !== "CERT" &&
        student.course_name !== "NON-CERT"
        ? student.course_name
        : ""
    );
    setEditAdmissionDate(student.admission_date || "2026-01-01");
    setEditMonthlyFee(String(student.monthly_fee || 600));
    setEditActive(student.active);
    setEditQualification(student.qualification || "");
    setEditPhotoDataUrl(null);
    setShowEditStudentModal(true);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Submit Payment & Generate Official Bill (Section 9 & 11)
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;

    const tuition = Number(billTuition) || 0;
    const adm = Number(billAdmission) || 0;
    const exam = Number(billExam) || 0;
    const prosp = Number(billProspectus) || 0;
    const disc = Number(billDiscount) || 0;
    const totalPaid = Math.max(0, tuition + adm + exam + prosp - disc);

    if (billStatus === "PAID" && totalPaid <= 0) {
      toast({
        type: "error",
        title: "Invalid Payment Amount",
        description: "Payment amount must be greater than ₹0.",
      });
      return;
    }

    setIsSubmittingPayment(true);
    try {
      const res = await api.post<{
        id: string;
        invoice_number?: string;
        status: string;
        whatsapp_url?: string;
        whatsapp_delivery_status?: string;
        sms_url?: string;
        sms_delivery_status?: string;
        whatsapp_dispatch?: {
          whatsapp_url?: string;
          whatsapp_delivery_status?: string;
          sms_url?: string;
          sms_delivery_status?: string;
        };
      }>(`/v1/admin/students/${encodeURIComponent(student.id)}/fee-status`, {
        status: billStatus,
        month: billMonthYear,
        amount: totalPaid,
        discount: disc,
        admission_fees: adm,
        tuition_fees: tuition,
        exam_fees: exam,
        prospectus_fees: prosp,
        payment_date: billPaymentDate,
        payment_mode: billPaymentMode,
        reference: billReference.trim() || undefined,
        remarks: billRemarks.trim() || undefined,
      });

      const waStatus =
        res.whatsapp_delivery_status ||
        res.whatsapp_dispatch?.whatsapp_delivery_status ||
        "READY";
      const waUrl = res.whatsapp_url || res.whatsapp_dispatch?.whatsapp_url;
      const smsUrl = res.sms_url || res.whatsapp_dispatch?.sms_url;
      const smsStatus =
        res.sms_delivery_status ||
        res.whatsapp_dispatch?.sms_delivery_status ||
        "READY";

      toast({
        type: "success",
        title:
          billStatus === "PAID" || billStatus === "PARTIALLY PAID"
            ? `Invoice ${res.invoice_number || ""} Generated & Saved`
            : `Fee Status Updated to ${billStatus}`,
        description: `${student.name} (${billMonthYear}) — ₹${totalPaid} via ${billPaymentMode}. Use the buttons below to send the bill via SMS or WhatsApp.`,
      });

      setRecordedBillResult({
        id: res.id,
        invoice_number: res.invoice_number,
        status: res.status || billStatus,
        amount: totalPaid,
        month_year: billMonthYear,
        payment_mode: billPaymentMode,
        whatsapp_url: waUrl,
        whatsapp_delivery_status: waStatus,
        sms_url: smsUrl,
        sms_delivery_status: smsStatus,
      });
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "Payment Recording Failed",
        description:
          err instanceof Error ? err.message : "Could not record payment.",
      });
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // Send Fee Reminder via WhatsApp or SMS (Section 10)
  const handleSendReminderViaChannel = async (
    channel: "WHATSAPP" | "SMS"
  ) => {
    if (!student) return;
    setIsSendingReminder(true);
    try {
      const pendingAmt = Number(reminderPendingAmount) || student.monthly_fee;
      const res = await api.post<{
        id: string;
        whatsapp_url?: string | null;
        sms_url?: string | null;
        delivery_status?: string;
        channels?: Array<{
          channel: string;
          status?: string;
          error?: string | null;
        }>;
      }>("/v1/notifications/send-reminder", {
        student_id: student.student_id || student.id,
        month_year: reminderMonthYear,
        channels: [channel],
        pending_amount: pendingAmt,
      });

      const statusStr = res.delivery_status || "MANUAL_FALLBACK_READY";
      toast({
        type: "success",
        title:
          channel === "SMS"
            ? statusStr === "SENT"
              ? "SMS Reminder Sent via API"
              : "SMS Reminder Ready & Logged"
            : statusStr === "SENT"
            ? "WhatsApp Reminder Sent via API"
            : "WhatsApp Reminder Ready & Logged",
        description: `Reminder logged for ${student.name} (${reminderMonthYear} • ₹${pendingAmt}). Status: ${statusStr}.`,
      });

      if (channel === "SMS" && statusStr !== "SENT" && res.sms_url) {
        window.open(res.sms_url, "_self");
      } else if (
        channel === "WHATSAPP" &&
        statusStr !== "SENT" &&
        res.whatsapp_url
      ) {
        window.open(res.whatsapp_url, "_blank", "noopener,noreferrer");
      }

      setShowReminderModal(false);
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "Reminder Failed",
        description:
          err instanceof Error ? err.message : "Could not send fee reminder.",
      });
    } finally {
      setIsSendingReminder(false);
    }
  };

  const handleConfirmSendReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSendReminderViaChannel("WHATSAPP");
  };

  // Correct Payment Date with Audit Logging (Section 12)
  const handleSavePaymentDateCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPaymentDateItem) return;
    if (dateCorrectionReason.trim().length < 3) {
      toast({
        type: "error",
        title: "Reason Required",
        description:
          "Please enter a clear reason for correcting the payment date.",
      });
      return;
    }
    setIsSavingPaymentDate(true);
    try {
      await api.patch(
        `/v1/payments/${encodeURIComponent(
          editingPaymentDateItem.paymentId
        )}/payment-date`,
        {
          payment_date: newPaymentDateVal,
          reason: dateCorrectionReason.trim(),
        }
      );
      toast({
        type: "success",
        title: "Payment Date Corrected",
        description: `Updated payment date for Invoice ${editingPaymentDateItem.invoiceNumber}. Original invoice date preserved & audit log recorded.`,
      });
      setEditingPaymentDateItem(null);
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "Date Correction Failed",
        description:
          err instanceof Error ? err.message : "Could not update payment date.",
      });
    } finally {
      setIsSavingPaymentDate(false);
    }
  };

  // Record Monthly Absence (Section 13)
  const handleRecordMonthlyAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setIsSubmittingAbsence(true);
    try {
      const res = await api.post<{
        teacher_whatsapp_url?: string | null;
        teacher_notification_status?: string;
      }>("/v1/admin/absences", {
        student_id: student.student_id || student.id,
        month_year: absenceMonthYear,
        status: "ABSENT FOR MONTH",
        reported_by_teacher: absenceTeacherName.trim() || "Course Faculty",
        teacher_contact: absenceTeacherContact.trim(),
        reason: absenceReason.trim(),
        remarks: absenceRemarks.trim(),
      });

      toast({
        type: "success",
        title: "Marked ABSENT FOR MONTH",
        description: `${student.name} exempted from ${absenceMonthYear} fee (not UNPAID, no PAID invoice generated).`,
      });

      if (
        res.teacher_notification_status !== "SENT" &&
        res.teacher_whatsapp_url
      ) {
        window.open(res.teacher_whatsapp_url, "_blank", "noopener,noreferrer");
      }

      setShowAbsenceModal(false);
      setSelectedMonthEntry(null);
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "Could Not Record Absence",
        description:
          err instanceof Error
            ? err.message
            : "Failed to record monthly absence.",
      });
    } finally {
      setIsSubmittingAbsence(false);
    }
  };

  // Resend WhatsApp Receipt
  const handleRetryWhatsAppReceipt = async (paymentId: string) => {
    try {
      const res = await api.post<{
        whatsapp_delivery_status: string;
        whatsapp_url?: string | null;
      }>(`/v1/payments/${encodeURIComponent(paymentId)}/retry-whatsapp`);
      toast({
        type: "success",
        title: `WhatsApp Receipt: ${res.whatsapp_delivery_status}`,
        description:
          res.whatsapp_delivery_status === "SENT"
            ? "PDF receipt sent via WhatsApp API."
            : "Opening WhatsApp with official receipt link.",
      });
      if (res.whatsapp_delivery_status !== "SENT" && res.whatsapp_url) {
        window.open(res.whatsapp_url, "_blank", "noopener,noreferrer");
      }
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "WhatsApp Dispatch Failed",
        description:
          err instanceof Error ? err.message : "Could not resend receipt.",
      });
    }
  };

  // Send SMS Receipt
  const handleSendSmsReceipt = async (paymentId: string) => {
    try {
      const res = await api.post<{
        sms_delivery_status: string;
        sms_url?: string | null;
      }>(`/v1/payments/${encodeURIComponent(paymentId)}/send-sms`);
      toast({
        type: "success",
        title: `SMS Receipt: ${res.sms_delivery_status}`,
        description:
          res.sms_delivery_status === "SENT"
            ? "Official bill receipt sent via SMS API."
            : "Opening SMS with official bill receipt link.",
      });
      if (res.sms_delivery_status !== "SENT" && res.sms_url) {
        window.open(res.sms_url, "_self");
      }
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "SMS Dispatch Failed",
        description:
          err instanceof Error ? err.message : "Could not send SMS receipt.",
      });
    }
  };

  // Super Admin & Fee Admin Update Student Registration & Photo
  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setIsSavingStudent(true);
    try {
      await api.patch(
        `/v1/admin/students/${encodeURIComponent(student.id)}`,
        {
          name: editName.trim(),
          student_id: editStudentId.trim().toUpperCase(),
          dob: editDob.trim(),
          gender: editGender.trim(),
          contact_number: editContact.trim(),
          whatsapp_number: editWhatsapp.trim() || editContact.trim(),
          email: editEmail.trim(),
          address: editAddress.trim(),
          parent_name: editParentName.trim(),
          guardian_contact: editGuardianContact.trim(),
          course: editCourse.trim().toUpperCase(),
          course_name: editCourseName.trim(),
          admission_date: editAdmissionDate.trim(),
          monthly_fee: Number(editMonthlyFee) || 600,
          active: editActive,
          status: editActive ? "ACTIVE" : "INACTIVE",
          qualification: editQualification.trim(),
          ...(editPhotoDataUrl ? { photo_data_url: editPhotoDataUrl } : {}),
        }
      );
      toast({
        type: "success",
        title: "Student Registration Updated",
        description: `Saved updated profile details for ${editName}.`,
      });
      setShowEditStudentModal(false);
      setPhotoVersion(Date.now());
      refreshProfile();
    } catch (err) {
      toast({
        type: "error",
        title: "Update Failed",
        description:
          err instanceof Error ? err.message : "Could not update student.",
      });
    } finally {
      setIsSavingStudent(false);
    }
  };

  // Super Admin Delete Student (Section 8)
  const handleDeleteStudent = async () => {
    if (!student || !isSuperAdmin) return;
    if (
      !window.confirm(
        `Permanently delete student record for ${student.name} (${
          student.student_id || "No ID"
        })? This action cannot be undone.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/v1/admin/students/${encodeURIComponent(student.id)}`);
      toast({
        type: "success",
        title: "Student Deleted",
        description: `Removed ${student.name} from the academy database.`,
      });
      router.push("/admin/students");
    } catch (err) {
      toast({
        type: "error",
        title: "Delete Failed",
        description:
          err instanceof Error ? err.message : "Could not delete student.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-extrabold text-slate-900">
          Student Profile Not Found
        </h2>
        <p className="text-xs text-slate-500">
          Could not locate student record for identifier: {studentIdentifier}
        </p>
        <Link
          href={directoryHref}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] text-white px-4 py-2.5 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Student Directory</span>
        </Link>
      </div>
    );
  }

  const availableYears = student.available_years || [2025, 2026, 2027];
  const visibleCalendarMonths = (student.monthly_ledger || []).filter(
    (m) => showPreAdmissionMonths || !m.is_before_admission
  );
  const hiddenPreAdmissionCount =
    (student.monthly_ledger || []).length - visibleCalendarMonths.length;
  const currentBadge = getStatusBadgeStyle(student.current_month_status);
  const registeredWhatsapp =
    student.whatsapp_number || student.contact_number || "Not recorded";

  const billTotalCalculated = Math.max(
    0,
    (Number(billTuition) || 0) +
      (Number(billAdmission) || 0) +
      (Number(billExam) || 0) +
      (Number(billProspectus) || 0) -
      (Number(billDiscount) || 0)
  );

  return (
    <div className="space-y-6">
      {/* Top Navigation & Student Identity Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          href={directoryHref}
          className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1E3A8A] hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Student Directory</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-[#1E3A8A]" />
          <span>
            Viewing as{" "}
            <strong className="text-slate-900">
              {user?.display_name} ({user?.admin_id || "ADMIN"} •{" "}
              {isSuperAdmin ? "SUPER ADMIN" : "FEE ADMIN"})
            </strong>
          </span>
        </div>
      </div>

      {/* Main Profile Header Card + Section G: Quick Actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Student Photograph */}
            <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#1E3A8A] bg-slate-100 shadow-xs">
              <img
                src={`/api/backend/v1/students/${encodeURIComponent(
                  student.id
                )}/photo?v=${photoVersion}`}
                alt={student.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#1E3A8A] px-2.5 py-0.5 font-mono text-xs font-extrabold text-white">
                  {student.student_id || "UNASSIGNED"}
                </span>
                <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
                  Course: {student.course}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    student.active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {student.status}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${currentBadge.bg}`}
                >
                  {student.month_label}: {currentBadge.label}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {student.name}
              </h1>

              <p className="text-xs text-slate-600">
                Contact:{" "}
                <strong className="font-mono text-slate-900">
                  {student.contact_number || "—"}
                </strong>{" "}
                • Guardian:{" "}
                <strong className="text-slate-900">
                  {student.parent_name || "Not recorded"}
                </strong>{" "}
                • Admission Date:{" "}
                <strong className="font-mono text-slate-900">
                  {student.admission_date || "—"}
                </strong>
              </p>
            </div>
          </div>

          {/* Section G: Quick Actions (Role-Based) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openPaymentModalForMonth()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2.5 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              <Wallet className="h-4 w-4 text-[#FBBF24]" />
              <span>Record Payment / Generate Bill</span>
            </button>

            <button
              type="button"
              onClick={() => openReminderModalForMonth()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Send Fee Reminder</span>
            </button>

            <button
              type="button"
              onClick={() =>
                calendarRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-[#1E3A8A]" />
              <span>Fee Calendar</span>
            </button>

            <button
              type="button"
              onClick={() =>
                paymentsRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-[#1E3A8A]" />
              <span>Previous Bills ({student.fee_payments?.length || 0})</span>
            </button>

            <button
              type="button"
              onClick={() => openAbsenceModalForMonth()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-xs font-bold cursor-pointer"
            >
              <CalendarOff className="h-3.5 w-3.5 text-slate-600" />
              <span>Mark Monthly Absence</span>
            </button>

            <button
              type="button"
              onClick={openEditStudentModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] px-3.5 py-2.5 text-xs font-extrabold cursor-pointer"
            >
              <Edit className="h-3.5 w-3.5" />
              <span>Edit Student / Photo</span>
            </button>

            {/* Super Admin Only Delete Action */}
            {isSuperAdmin && (
              <button
                type="button"
                onClick={handleDeleteStudent}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-2.5 text-xs font-extrabold cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Section C: Fee Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Monthly Fee
          </p>
          <p className="mt-1 text-xl font-black text-slate-900">
            ₹{(student.monthly_fee || 0).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-emerald-800">
            Total Collected
          </p>
          <p className="mt-1 text-xl font-black text-emerald-700">
            ₹{(student.total_collected || 0).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50/40 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-red-800">
            Outstanding Balance
          </p>
          <p className="mt-1 text-xl font-black text-red-700">
            ₹{(student.total_outstanding || 0).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Current Month ({student.month})
          </p>
          <span
            className={`mt-1.5 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${currentBadge.bg}`}
          >
            {currentBadge.label}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Last Payment Date
          </p>
          <p className="mt-1 font-mono text-xs font-extrabold text-slate-900">
            {student.last_payment_date
              ? String(student.last_payment_date).slice(0, 10)
              : "No payments yet"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Last Invoice No.
          </p>
          <p className="mt-1 font-mono text-sm font-black text-[#1E3A8A]">
            {student.last_invoice_number || "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Payment Method
          </p>
          <p className="mt-1 text-xs font-extrabold text-slate-900">
            {student.last_payment_mode || "—"}
          </p>
        </div>
      </div>

      {/* Sections A & B: Personal Information & Academic Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section A: Personal Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-[#1E3A8A]" />
              <h2 className="font-display text-base font-extrabold text-slate-900">
                A. Personal Information
              </h2>
            </div>
            <button
              type="button"
              onClick={openEditStudentModal}
              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              Edit Details / Photo
            </button>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="text-slate-500 font-medium">Full Name</dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.full_name || student.name}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Student ID</dt>
              <dd className="font-mono font-extrabold text-[#1E3A8A] mt-0.5">
                {student.student_id || "UNASSIGNED"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Date of Birth</dt>
              <dd className="font-mono font-bold text-slate-900 mt-0.5">
                {student.dob || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Gender</dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.gender || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Contact Number</dt>
              <dd className="font-mono font-bold text-slate-900 mt-0.5">
                {student.contact_number || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">WhatsApp Number</dt>
              <dd className="font-mono font-bold text-emerald-700 mt-0.5">
                {registeredWhatsapp}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Email Address</dt>
              <dd className="font-mono text-slate-900 mt-0.5">
                {student.email || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Guardian / Parent Name
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.parent_name || "Not recorded"}
                {student.mother_name ? ` / ${student.mother_name}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Guardian Contact Number
              </dt>
              <dd className="font-mono text-slate-900 mt-0.5">
                {student.guardian_contact || student.contact_number || "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500 font-medium">
                Residential Address
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.address || "Not recorded"}
                {student.pin_code ? ` (PIN: ${student.pin_code})` : ""}
              </dd>
            </div>
          </dl>
        </div>

        {/* Section B: Academic Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[#1E3A8A]" />
              <h2 className="font-display text-base font-extrabold text-slate-900">
                B. Academic &amp; Enrollment Information
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowIdCardModal(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] hover:bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
              >
                <IdCard className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>ID Card &amp; Photo</span>
              </button>
              <a
                href={`/api/backend/v1/students/${encodeURIComponent(
                  student.id
                )}/id-card.pdf`}
                download={`Brightway-ID-${student.student_id || student.id}.pdf`}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-[#1E3A8A]"
              >
                <IdCard className="h-3.5 w-3.5" />
                <span>ID Card PDF</span>
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="text-slate-500 font-medium">Course Enrolled</dt>
              <dd className="font-extrabold text-[#1E3A8A] mt-0.5">
                {student.course}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                {student.course === "NON-CERT"
                  ? "Class (1–12 in Roman)"
                  : "Course Name"}
              </dt>
              <dd className="font-extrabold text-slate-900 mt-0.5">
                {student.course_name &&
                student.course_name !== "CERT" &&
                student.course_name !== "NON-CERT"
                  ? student.course === "NON-CERT"
                    ? `Class ${student.course_name}`
                    : student.course_name
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Admission Date</dt>
              <dd className="font-mono font-bold text-slate-900 mt-0.5">
                {student.admission_date || "Not recorded"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">Enrollment Status</dt>
              <dd className="mt-0.5">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    student.active
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {student.status}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Student Portal Passcode
              </dt>
              <dd className="font-mono font-bold text-slate-900 mt-0.5">
                {student.password || student.initial_passcode || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Authorized Study Centre
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.asc_centre_name || "BRIGHTWAY COMPUTER EDUCATION"} (
                {student.asc_centre_code || "WB-631"})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Academic Qualification / Medium
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.qualification || "Standard"}
                {student.medium ? ` • Medium: ${student.medium}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Effective Billing Start Month
              </dt>
              <dd className="font-mono font-bold text-slate-900 mt-0.5">
                {student.effective_admission_month || "2026-01"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 font-medium">
                Summary ({selectedYear})
              </dt>
              <dd className="font-bold text-slate-900 mt-0.5">
                {student.paid_months_count || 0} Paid •{" "}
                {student.unpaid_months_count || 0} Unpaid •{" "}
                {student.absent_months_count || 0} Absent
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Section D: Interactive Monthly Fee Calendar */}
      <div
        ref={calendarRef}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#1E3A8A]" />
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                D. Interactive Monthly Fee Calendar ({selectedYear})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any month to view full billing details, invoice, payment
              date, recording administrator, or record a payment / absence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600">
              Academic Year:
            </span>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedYear === yr
                    ? "bg-[#1E3A8A] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {yr}
              </button>
            ))}

            {hiddenPreAdmissionCount > 0 && (
              <button
                type="button"
                onClick={() => setShowPreAdmissionMonths((prev) => !prev)}
                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 cursor-pointer"
              >
                {showPreAdmissionMonths
                  ? "Hide Pre-Admission Months"
                  : `Show Pre-Admission Months (${hiddenPreAdmissionCount})`}
              </button>
            )}
          </div>
        </div>

        {/* Status Indicator Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-extrabold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-900 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            GREEN: PAID
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 text-red-900 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            RED: UNPAID
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            YELLOW: PARTIALLY PAID
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 text-slate-800 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            GREY: ABSENT FOR MONTH
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-blue-900 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            BLUE: PENDING CONFIRMATION
          </span>
        </div>

        {/* 12-Month Interactive Grid */}
        {visibleCalendarMonths.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-600">
            No active billing months in {selectedYear} (student admitted in{" "}
            {student.effective_admission_month}). Select a later academic year
            or click &ldquo;Show Pre-Admission Months&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {visibleCalendarMonths.map((m) => {
              const style = getStatusBadgeStyle(m.status);
              const isPaid =
                m.status === "PAID" || m.status === "PARTIALLY PAID";
              const isAbsent = m.status === "ABSENT FOR MONTH";
              return (
                <div
                  key={m.month_year}
                  onClick={() => setSelectedMonthEntry(m)}
                  className={`rounded-xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 ${style.card}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-extrabold text-slate-900">
                        {m.month_name || m.month_label}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {m.month_year}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${style.bg}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {m.status === "BEFORE_ADMISSION"
                        ? "PRE-ADMISSION"
                        : style.label}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Amount:</span>
                      <span className="font-extrabold text-slate-900">
                        {isAbsent ? "— (Exempted)" : `₹${m.amount}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Invoice:</span>
                      <span className="font-mono font-bold text-[#1E3A8A]">
                        {m.invoice_number || "—"}
                      </span>
                    </div>
                    {isPaid && m.payment_date && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Paid On:</span>
                        <span className="font-mono text-slate-800">
                          {String(m.payment_date).slice(0, 10)}
                        </span>
                      </div>
                    )}
                    {isPaid && m.generated_by_name && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Admin:</span>
                        <span className="truncate max-w-[130px] font-semibold text-slate-800">
                          {m.generated_by_name}
                        </span>
                      </div>
                    )}
                    {isAbsent && m.reported_by_teacher && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Teacher:</span>
                        <span className="truncate max-w-[130px] font-semibold text-slate-800">
                          {m.reported_by_teacher}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-extrabold text-[#1E3A8A]">
                    <span>Click for Details &amp; Actions</span>
                    <span>→</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Compact Monthly Fee Table View (Matches Section 3.D table example) */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 mt-4">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
              <tr>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Payment Date &amp; Mode</th>
                <th className="py-3 px-4">Recorded By</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleCalendarMonths.map((m) => {
                const style = getStatusBadgeStyle(m.status);
                const isPaid =
                  m.status === "PAID" || m.status === "PARTIALLY PAID";
                const isAbsent = m.status === "ABSENT FOR MONTH";
                return (
                  <tr
                    key={m.month_year}
                    onClick={() => setSelectedMonthEntry(m)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {m.month_name || m.month_label}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${style.bg}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                        />
                        {style.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-slate-900">
                      {isAbsent ? "—" : `₹${m.amount}`}
                    </td>
                    <td className="py-3 px-4 font-mono font-extrabold text-[#1E3A8A]">
                      {m.invoice_number || "—"}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {isPaid && m.payment_date
                        ? `${String(m.payment_date).slice(0, 10)} (${
                            m.payment_mode || "CASH"
                          })`
                        : isAbsent
                        ? `Reported by ${m.reported_by_teacher || "Teacher"}`
                        : "—"}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {m.generated_by_name
                        ? `${m.generated_by_name} (${
                            m.generated_by_admin_id || "ADMIN"
                          })`
                        : "—"}
                    </td>
                    <td
                      className="py-3 px-4 text-right space-x-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isPaid && m.payment_id ? (
                        <>
                          <a
                            href={`/api/backend/v1/payments/${encodeURIComponent(
                              m.payment_id
                            )}/invoice`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-[#1E3A8A]"
                          >
                            <Printer className="h-3 w-3" />
                            <span>Bill</span>
                          </a>
                          <a
                            href={`/api/backend/v1/payments/${encodeURIComponent(
                              m.payment_id
                            )}/receipt.pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                          >
                            <Download className="h-3 w-3" />
                            <span>PDF</span>
                          </a>
                        </>
                      ) : !isAbsent ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openPaymentModalForMonth(m)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                          >
                            <span>Collect Fee</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openReminderModalForMonth(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                          >
                            <span>Remind</span>
                          </button>
                        </>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section E: Payment & Invoice History */}
      <div
        ref={paymentsRef}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#1E3A8A]" />
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                E. Payment &amp; Invoice History (
                {student.fee_payments?.length || 0})
              </h2>
              <p className="text-xs text-slate-500">
                Every recorded fee transaction, invoice number, issuing
                administrator, and WhatsApp receipt status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openPaymentModalForMonth()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
          >
            <Wallet className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>Record New Payment</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
              <tr>
                <th className="py-3 px-4">Billing Month</th>
                <th className="py-3 px-4">Payment Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Invoice No.</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Recorded By</th>
                <th className="py-3 px-4">WhatsApp Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {!student.fee_payments || student.fee_payments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No payment transactions recorded for this student yet.
                  </td>
                </tr>
              ) : (
                student.fee_payments.map((p) => {
                  const pStyle = getStatusBadgeStyle(p.status);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {p.month_label || p.month_year}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {p.payment_date
                              ? String(p.payment_date).slice(0, 10)
                              : "—"}
                          </span>
                          <button
                            type="button"
                            title="Correct Payment Date (Audit Logged)"
                            onClick={() => {
                              setEditingPaymentDateItem({
                                paymentId: p.id,
                                invoiceNumber: p.invoice_number || "A00001",
                                monthLabel: p.month_label || p.month_year,
                                originalPaymentDate: p.payment_date
                                  ? String(p.payment_date).slice(0, 10)
                                  : "",
                                invoiceDate: p.invoice_date
                                  ? String(p.invoice_date).slice(0, 10)
                                  : "",
                              });
                              setNewPaymentDateVal(
                                p.payment_date
                                  ? String(p.payment_date).slice(0, 10)
                                  : new Date().toISOString().slice(0, 10)
                              );
                              setDateCorrectionReason("");
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-[#1E3A8A] cursor-pointer"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">
                        {p.payment_mode}
                      </td>
                      <td className="py-3 px-4 font-mono font-extrabold text-[#1E3A8A]">
                        {p.invoice_number || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${pStyle.bg}`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">
                          {p.generated_by_name || p.received_by || "Admin"}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {p.generated_by_admin_id || "ADMIN"} •{" "}
                          {p.generated_by_role || "ADMIN"}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            p.whatsapp_delivery_status === "SENT"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {p.whatsapp_delivery_status || "READY"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(
                            p.id
                          )}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-[#1E3A8A]"
                        >
                          <Printer className="h-3 w-3" />
                          <span>View Bill</span>
                        </a>
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(
                            p.id
                          )}/receipt.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                        >
                          <Download className="h-3 w-3" />
                          <span>PDF</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRetryWhatsAppReceipt(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                        >
                          <MessageSquare className="h-3 w-3 text-emerald-600" />
                          <span>WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSmsReceipt(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 px-2 py-1 text-[11px] font-bold text-[#1E3A8A] cursor-pointer"
                        >
                          <Smartphone className="h-3 w-3 text-[#2563EB]" />
                          <span>SMS</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section F & Absence History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section F: Reminder History */}
        <div
          ref={remindersRef}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#1E3A8A]" />
              <div>
                <h2 className="font-display text-base font-extrabold text-slate-900">
                  F. Fee Reminder History (
                  {student.reminder_history?.length || 0})
                </h2>
                <p className="text-xs text-slate-500">
                  All WhatsApp payment reminders sent to this student.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openReminderModalForMonth()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-extrabold cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Reminder</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Reminder Date</th>
                  <th className="py-2.5 px-3">Billing Month</th>
                  <th className="py-2.5 px-3">Recipient</th>
                  <th className="py-2.5 px-3">Sending Admin</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {!student.reminder_history ||
                student.reminder_history.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No payment reminders sent to this student yet.
                    </td>
                  </tr>
                ) : (
                  student.reminder_history.map((rem) => (
                    <tr key={rem.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                        {String(rem.created_at || "")
                          .slice(0, 16)
                          .replace("T", " ")}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {rem.month_label} (₹{rem.amount})
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-700">
                        {rem.recipient_number || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {rem.sent_by_name} ({rem.sent_by_admin_id})
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              rem.delivery_status === "SENT"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {rem.delivery_status}
                          </span>
                          {rem.whatsapp_url && (
                            <a
                              href={rem.whatsapp_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-emerald-700 hover:underline"
                            >
                              Open
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly Absence History (Section 13) */}
        <div
          ref={absencesRef}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CalendarOff className="h-5 w-5 text-slate-700" />
              <div>
                <h2 className="font-display text-base font-extrabold text-slate-900">
                  Monthly Absence History (
                  {student.absence_records?.length || 0})
                </h2>
                <p className="text-xs text-slate-500">
                  Full-month absence fee exemptions reported by faculty.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openAbsenceModalForMonth()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <CalendarOff className="h-3.5 w-3.5" />
              <span>Record Absence</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Reported By Teacher</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Recorded By Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {!student.absence_records ||
                student.absence_records.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No monthly absences recorded for this student.
                    </td>
                  </tr>
                ) : (
                  student.absence_records.map((ab) => (
                    <tr key={ab.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {ab.month_label || ab.month_year}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {ab.reported_by_teacher}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {ab.reason}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {ab.recorded_by_admin_name} ({ab.recorded_by_admin_id})
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: Clicked Month Complete Billing Details Modal (Section 3.D)   */}
      {/* ===================================================================== */}
      {selectedMonthEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Monthly Billing Record • {student.name} ({student.student_id})
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {selectedMonthEntry.month_label} (
                  {selectedMonthEntry.month_year})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMonthEntry(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">
                  Billing Status:
                </span>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${
                    getStatusBadgeStyle(selectedMonthEntry.status).bg
                  }`}
                >
                  {selectedMonthEntry.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Amount:</span>
                <span className="font-extrabold text-slate-900">
                  {selectedMonthEntry.status === "ABSENT FOR MONTH"
                    ? "₹0 (Exempted — Absent for Month)"
                    : `₹${selectedMonthEntry.amount}`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">
                  Associated Invoice:
                </span>
                <span className="font-mono font-extrabold text-[#1E3A8A]">
                  {selectedMonthEntry.invoice_number || "Not generated"}
                </span>
              </div>
              {selectedMonthEntry.payment_date && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">
                    Payment Date:
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {String(selectedMonthEntry.payment_date).slice(0, 10)} (
                    {selectedMonthEntry.payment_mode || "CASH"})
                  </span>
                </div>
              )}
              {selectedMonthEntry.generated_by_name && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">
                    Recorded By Administrator:
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedMonthEntry.generated_by_name} (
                    {selectedMonthEntry.generated_by_admin_id || "ADMIN"} •{" "}
                    {selectedMonthEntry.generated_by_role || "ADMIN"})
                  </span>
                </div>
              )}
              {selectedMonthEntry.reported_by_teacher && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">
                    Reported By Teacher:
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedMonthEntry.reported_by_teacher}
                  </span>
                </div>
              )}
              {selectedMonthEntry.absence_reason && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">
                    Absence Reason:
                  </span>
                  <span className="text-slate-800">
                    {selectedMonthEntry.absence_reason}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              {selectedMonthEntry.payment_id &&
                (selectedMonthEntry.status === "PAID" ||
                  selectedMonthEntry.status === "PARTIALLY PAID") && (
                  <>
                    <a
                      href={`/api/backend/v1/payments/${encodeURIComponent(
                        selectedMonthEntry.payment_id
                      )}/invoice`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 text-xs font-extrabold text-[#1E3A8A]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>View / Print Bill</span>
                    </a>
                    <a
                      href={`/api/backend/v1/payments/${encodeURIComponent(
                        selectedMonthEntry.payment_id
                      )}/receipt.pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-extrabold text-emerald-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handleRetryWhatsAppReceipt(selectedMonthEntry.payment_id!)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Send Bill via WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSendSmsReceipt(selectedMonthEntry.payment_id!)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Send Bill via SMS</span>
                    </button>
                  </>
                )}

              <button
                type="button"
                onClick={() => {
                  const entry = selectedMonthEntry;
                  setSelectedMonthEntry(null);
                  openPaymentModalForMonth(entry);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                <Wallet className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>
                  {selectedMonthEntry.status === "PAID"
                    ? "Update Payment / Bill"
                    : "Record Payment & Generate Bill"}
                </span>
              </button>

              {selectedMonthEntry.status !== "PAID" &&
                selectedMonthEntry.status !== "ABSENT FOR MONTH" && (
                  <button
                    type="button"
                    onClick={() => {
                      const entry = selectedMonthEntry;
                      setSelectedMonthEntry(null);
                      openReminderModalForMonth(entry);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Send Reminder</span>
                  </button>
                )}

              <button
                type="button"
                onClick={() => {
                  const entry = selectedMonthEntry;
                  setSelectedMonthEntry(null);
                  openAbsenceModalForMonth(entry);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <CalendarOff className="h-3.5 w-3.5" />
                <span>Mark Absent</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: Record Payment & Generate Official Bill (Section 9 & 11)     */}
      {/* ===================================================================== */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleRecordPayment}
            className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Official Fee Collection &amp; Generalized Bill
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  {student.name} ({student.student_id || "No ID"} •{" "}
                  {student.course})
                </h3>
                <p className="text-xs text-slate-500">
                  Issued By: <strong>{user?.display_name}</strong> (
                  {user?.admin_id || "ADMIN"} •{" "}
                  {isSuperAdmin ? "SUPER ADMIN" : "FEE ADMIN"})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Billing Month *
                </label>
                <input
                  type="month"
                  required
                  value={billMonthYear}
                  onChange={(e) => setBillMonthYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Payment Status *
                </label>
                <select
                  value={billStatus}
                  onChange={(e) =>
                    setBillStatus(
                      e.target.value as
                        | "PAID"
                        | "PARTIALLY PAID"
                        | "PENDING CONFIRMATION"
                        | "UNPAID"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-[#1E3A8A]"
                >
                  <option value="PAID">PAID (Full Bill)</option>
                  <option value="PARTIALLY PAID">PARTIALLY PAID</option>
                  <option value="PENDING CONFIRMATION">
                    PENDING CONFIRMATION
                  </option>
                  <option value="UNPAID">Revert to UNPAID</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Payment Method *
                </label>
                <select
                  value={billPaymentMode}
                  onChange={(e) => setBillPaymentMode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="RAZORPAY">Razorpay / Online</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">
                  Tuition Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={billTuition}
                  onChange={(e) => setBillTuition(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">
                  Admission (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={billAdmission}
                  onChange={(e) => setBillAdmission(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">
                  Exam Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={billExam}
                  onChange={(e) => setBillExam(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">
                  Prospectus (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={billProspectus}
                  onChange={(e) => setBillProspectus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-rose-700 mb-1">
                  Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  className="w-full rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-rose-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Payment Date *
                </label>
                <input
                  type="date"
                  required
                  value={billPaymentDate}
                  onChange={(e) => setBillPaymentDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Transaction Reference / Remarks
                </label>
                <input
                  type="text"
                  value={billReference}
                  onChange={(e) => setBillReference(e.target.value)}
                  placeholder="Optional UTR / receipt note"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-blue-50 border border-blue-200 px-4 py-3">
              <span className="text-xs font-extrabold text-[#1E3A8A]">
                Net Total Amount Paid:
              </span>
              <span className="text-xl font-black text-[#1E3A8A]">
                ₹{billTotalCalculated.toLocaleString("en-IN")}
              </span>
            </div>

            {recordedBillResult && (
              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/80 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-xs font-extrabold text-emerald-950">
                        {recordedBillResult.status === "PAID" ||
                        recordedBillResult.status === "PARTIALLY PAID"
                          ? `Bill Generated — Invoice ${
                              recordedBillResult.invoice_number || "Allocated"
                            }`
                          : `Fee Status Updated to ${recordedBillResult.status}`}
                      </p>
                      <p className="text-[11px] text-emerald-800">
                        {recordedBillResult.month_year} • ₹
                        {recordedBillResult.amount.toLocaleString("en-IN")} via{" "}
                        {recordedBillResult.payment_mode}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {recordedBillResult.id && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleRetryWhatsAppReceipt(recordedBillResult.id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold shadow-2xs cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Send Bill through WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSendSmsReceipt(recordedBillResult.id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-3.5 py-2 text-xs font-extrabold shadow-2xs cursor-pointer"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Send Bill through SMS</span>
                      </button>
                    </>
                  )}

                  {(recordedBillResult.status === "PAID" ||
                    recordedBillResult.status === "PARTIALLY PAID") &&
                    recordedBillResult.id && (
                      <>
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(
                            recordedBillResult.id
                          )}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-3 py-2 text-xs font-extrabold text-[#1E3A8A]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>View / Print Bill</span>
                        </a>
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(
                            recordedBillResult.id
                          )}/receipt.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download PDF</span>
                        </a>
                      </>
                    )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setRecordedBillResult(null);
                  setShowPaymentModal(false);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {recordedBillResult ? "Done / Close" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={isSubmittingPayment}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
              >
                {isSubmittingPayment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 text-[#FBBF24]" />
                )}
                <span>
                  {recordedBillResult
                    ? "Update Bill Again"
                    : "Confirm Payment & Generate PDF Receipt"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: Send WhatsApp Payment Reminder Confirmation (Section 10)     */}
      {/* ===================================================================== */}
      {showReminderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleConfirmSendReminder}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                  Section 10 • WhatsApp Fee Reminder Confirmation
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Send Payment Reminder to {student.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReminderModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">
                  Registered WhatsApp Number:
                </span>
                <span className="font-mono font-extrabold text-emerald-900">
                  {registeredWhatsapp}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Student ID:</span>
                <span className="font-mono font-bold text-slate-900">
                  {student.student_id || "UNASSIGNED"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Billing Month *
                </label>
                <input
                  type="month"
                  required
                  value={reminderMonthYear}
                  onChange={(e) => setReminderMonthYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Pending Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={reminderPendingAmount}
                  onChange={(e) => setReminderPendingAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                Reminder Message Preview
              </label>
              <pre className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] font-sans text-slate-800 whitespace-pre-wrap leading-relaxed">
                {`Dear Student,\n\nThis is a reminder from Brightway Computer Education regarding your pending monthly fee.\n\nStudent Name: ${student.name}\nStudent ID: ${
                  student.student_id || "Pending ID"
                }\nBilling Month: ${reminderMonthYear}\nPending Amount: ₹${
                  reminderPendingAmount || student.monthly_fee
                }\n\nKindly complete your payment at your earliest convenience.\n\nThank you,\nBrightway Computer Education.`}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowReminderModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSendingReminder}
                onClick={() => handleSendReminderViaChannel("SMS")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-4 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
              >
                {isSendingReminder ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Smartphone className="h-4 w-4" />
                )}
                <span>Send Reminder via SMS</span>
              </button>
              <button
                type="submit"
                disabled={isSendingReminder}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-extrabold shadow-xs cursor-pointer"
              >
                {isSendingReminder ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Send Reminder via WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: Payment Date Correction with Audit Log (Section 12)          */}
      {/* ===================================================================== */}
      {editingPaymentDateItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSavePaymentDateCorrection}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Section 12 • Payment Date Correction (Audit Logged)
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  Invoice {editingPaymentDateItem.invoiceNumber} •{" "}
                  {editingPaymentDateItem.monthLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPaymentDateItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">
                  Immutable Invoice Generation Date:
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {editingPaymentDateItem.invoiceDate || "Fixed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Original Payment Date:</span>
                <span className="font-mono font-bold text-slate-900">
                  {editingPaymentDateItem.originalPaymentDate || "—"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Updated Payment Date *
              </label>
              <input
                type="date"
                required
                value={newPaymentDateVal}
                onChange={(e) => setNewPaymentDateVal(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason for Correction *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={dateCorrectionReason}
                onChange={(e) => setDateCorrectionReason(e.target.value)}
                placeholder="e.g. Offline cash received on previous day"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPaymentDateItem(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPaymentDate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSavingPaymentDate ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5 text-[#FBBF24]" />
                )}
                <span>Save Correction</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: Record Monthly Absence (Section 13)                          */}
      {/* ===================================================================== */}
      {showAbsenceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleRecordMonthlyAbsence}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                  Section 13 • Full-Month Absence Exemption
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  Mark {student.name} ABSENT FOR MONTH
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAbsenceModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
              Marking a month <strong>ABSENT FOR MONTH</strong> exempts the
              student from that month&apos;s fee. It does not appear as UNPAID
              and does not generate a PAID invoice.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Absence Month *
              </label>
              <input
                type="month"
                required
                value={absenceMonthYear}
                onChange={(e) => setAbsenceMonthYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reporting Teacher Name *
                </label>
                <input
                  type="text"
                  required
                  value={absenceTeacherName}
                  onChange={(e) => setAbsenceTeacherName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Teacher WhatsApp (Optional)
                </label>
                <input
                  type="text"
                  value={absenceTeacherContact}
                  onChange={(e) => setAbsenceTeacherContact(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason / Remarks *
              </label>
              <input
                type="text"
                required
                value={absenceReason}
                onChange={(e) => setAbsenceReason(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAbsenceModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingAbsence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-950 text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSubmittingAbsence ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CalendarOff className="h-3.5 w-3.5" />
                )}
                <span>Confirm Monthly Absence</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 6: Edit Student Registration & Photo (Super Admin & Fee Admin)  */}
      {/* ===================================================================== */}
      {showEditStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveStudentEdit}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Administrator • Edit Student Details &amp; Photo
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  Update Profile for {student.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditStudentModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Student ID *
                </label>
                <input
                  type="text"
                  value={editStudentId}
                  onChange={(e) =>
                    setEditStudentId(e.target.value.toUpperCase())
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Course *
                </label>
                <select
                  value={editCourse}
                  onChange={(e) => {
                    setEditCourse(e.target.value);
                    setEditCourseName("");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="CERT">CERT</option>
                  <option value="NON-CERT">NON-CERT</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  {editCourse === "NON-CERT"
                    ? "Class (I–XII) / Professional"
                    : "Course Name (Manual Entry)"}
                </label>
                {editCourse === "NON-CERT" ? (
                  <select
                    value={editCourseName}
                    onChange={(e) => setEditCourseName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                  >
                    <option value="">-- Select Class (I – XII) / Professional --</option>
                    {[
                      "I",
                      "II",
                      "III",
                      "IV",
                      "V",
                      "VI",
                      "VII",
                      "VIII",
                      "IX",
                      "X",
                      "XI",
                      "XII",
                    ].map((rom) => (
                      <option key={rom} value={rom}>
                        Class {rom}
                      </option>
                    ))}
                    <option value="Professional">Professional</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={editCourseName}
                    onChange={(e) => setEditCourseName(e.target.value)}
                    placeholder="e.g. ADOAP, DCAE, DDTP, Python..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                  />
                )}
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Contact Number *
                </label>
                <input
                  type="text"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={editWhatsapp}
                  onChange={(e) => setEditWhatsapp(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Date of Birth
                </label>
                <input
                  type="text"
                  value={editDob}
                  onChange={(e) => setEditDob(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Gender
                </label>
                <input
                  type="text"
                  value={editGender}
                  onChange={(e) => setEditGender(e.target.value)}
                  placeholder="Male / Female"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Guardian / Parent Name
                </label>
                <input
                  type="text"
                  value={editParentName}
                  onChange={(e) => setEditParentName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Guardian Contact
                </label>
                <input
                  type="text"
                  value={editGuardianContact}
                  onChange={(e) => setEditGuardianContact(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Admission Date
                </label>
                <input
                  type="date"
                  value={editAdmissionDate}
                  onChange={(e) => setEditAdmissionDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Monthly Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editMonthlyFee}
                  onChange={(e) => setEditMonthlyFee(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Enrollment Status
                </label>
                <select
                  value={editActive ? "ACTIVE" : "INACTIVE"}
                  onChange={(e) => setEditActive(e.target.value === "ACTIVE")}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  value={editQualification}
                  onChange={(e) => setEditQualification(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Update Photo (Camera or File)
                </label>
                <div className="flex items-center gap-2.5">
                  {editPhotoDataUrl && (
                    <img
                      src={editPhotoDataUrl}
                      alt="Selected preview"
                      className="h-11 w-9 rounded-lg object-cover border border-emerald-500 shrink-0"
                    />
                  )}
                  <CameraPhotoCapture
                    compact
                    onFileSelected={(file) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          setEditPhotoDataUrl(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </div>
                {editPhotoDataUrl && (
                  <p className="mt-1 text-[10px] font-bold text-emerald-700">
                    New photo ready — click Save Registration Changes to apply.
                  </p>
                )}
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Residential Address
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowEditStudentModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingStudent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2.5 text-xs font-extrabold cursor-pointer"
              >
                {isSavingStudent ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 text-[#FBBF24]" />
                )}
                <span>Save Registration Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}
      {/* MODAL 7: Digital ID Card & Direct Photo Upload */}
      {showIdCardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowIdCardModal(false);
          }}
        >
          <div className="w-full max-w-3xl relative my-auto">
            <button
              type="button"
              onClick={() => setShowIdCardModal(false)}
              className="absolute right-4 top-4 z-10 rounded-xl bg-slate-100 hover:bg-slate-200 p-1.5 text-slate-600 cursor-pointer"
              aria-label="Close ID Card modal"
            >
              <X className="h-5 w-5" />
            </button>
            <StudentIdCardGenerator
              studentId={student.student_id || student.id}
              studentUuid={student.id}
              name={student.name}
              batch={student.course_name || student.course || student.batch}
              contactNumber={student.contact_number}
              monthlyFee={student.monthly_fee}
              admissionDate={student.admission_date || "2026-01-10"}
              photoUrl={`/api/v1/students/${encodeURIComponent(student.id)}/photo?v=${photoVersion}`}
              allowPhotoUpload={true}
              onPhotoUploaded={() => {
                setPhotoVersion(Date.now());
                refreshProfile();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
