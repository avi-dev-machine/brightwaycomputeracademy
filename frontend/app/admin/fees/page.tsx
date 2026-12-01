"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  History,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  Printer,
  MessageSquare,
  CalendarClock,
  CalendarOff,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { CardSkeleton } from "@/components/ui/skeleton";
import { getDefaultActiveBillingPeriod } from "@/lib/utils";

interface MonthCell {
  id: string | null;
  invoice_number?: string | null;
  status: string;
  amount: number;
  fee_amount?: number;
  discount?: number;
  remaining_balance?: number;
  payment_mode?: string | null;
  received_by?: string | null;
  generated_by_name?: string | null;
  generated_by_admin_id?: string | null;
  generated_by_role?: string | null;
  reported_by_teacher?: string | null;
  whatsapp_delivery_status?: string | null;
  whatsapp_url?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  invoice_date?: string | null;
  payment_date?: string | null;
}

interface MatrixStudentRow {
  id: string;
  name: string;
  student_id: string;
  has_student_id: boolean;
  password: string;
  parent_name?: string;
  contact_number: string;
  course: string;
  batch: string;
  monthly_fee: number;
  active: boolean;
  status: "ACTIVE" | "INACTIVE";
  active_month: string;
  active_month_status: string;
  active_payment_date?: string | null;
  active_payment_mode?: string | null;
  active_received_by?: string | null;
  active_invoice_number?: string | null;
  active_generated_by_name?: string | null;
  active_generated_by_admin_id?: string | null;
  active_generated_by_role?: string | null;
  active_whatsapp_status?: string | null;
  active_whatsapp_url?: string | null;
  months: Record<string, MonthCell>;
  total_paid: number;
  unpaid_months_count: number;
  absent_months_count?: number;
}

interface FeeLedgerMatrixResponse {
  year: number;
  active_month: string;
  active_month_label: string;
  months_header: string[];
  month_labels: Record<string, string>;
  items: MatrixStudentRow[];
  total: number;
  page: number;
  page_size: number;
}

interface DailyCollectionReport {
  date: string;
  total_transactions: number;
  total_collected: number;
  cash_collected: number;
  online_collected: number;
  items: Array<{
    id: string;
    invoice_number?: string;
    student_name: string;
    student_id: string;
    course: string;
    month_label: string;
    amount: number;
    payment_mode: string;
    received_by: string;
    generated_by_name?: string;
    generated_by_admin_id?: string;
    generated_by_role?: string;
    transaction_id: string;
    payment_date: string;
  }>;
}

interface PaymentCorrectionItem {
  id: string;
  student_name: string;
  student_id: string;
  month_year: string;
  month_label: string;
  previous_status: string;
  new_status: string;
  previous_amount: number;
  new_amount: number;
  previous_payment_date?: string | null;
  updated_payment_date?: string | null;
  payment_mode: string;
  received_by: string;
  remarks: string;
  updated_by: string;
  updated_by_admin_id?: string;
  updated_by_role: string;
  created_at: string;
}

interface WhatsAppLogItem {
  id: string;
  payment_id: string;
  invoice_number: string;
  student_id: string;
  student_name: string;
  recipient_phone: string;
  month_year: string;
  amount: number;
  status: string;
  whatsapp_url?: string | null;
  receipt_pdf_url?: string | null;
  triggered_by: string;
  triggered_by_admin_id: string;
  error?: string | null;
  created_at: string;
}

const MONTHS_LIST = [
  { num: "01", short: "Jan", name: "January" },
  { num: "02", short: "Feb", name: "February" },
  { num: "03", short: "Mar", name: "March" },
  { num: "04", short: "Apr", name: "April" },
  { num: "05", short: "May", name: "May" },
  { num: "06", short: "Jun", name: "June" },
  { num: "07", short: "Jul", name: "July" },
  { num: "08", short: "Aug", name: "August" },
  { num: "09", short: "Sep", name: "September" },
  { num: "10", short: "Oct", name: "October" },
  { num: "11", short: "Nov", name: "November" },
  { num: "12", short: "Dec", name: "December" },
];

export default function MonthlyFeeManagementPage() {
  const defaultPeriod = getDefaultActiveBillingPeriod();
  const [selectedYear, setSelectedYear] = useState<number>(defaultPeriod.year);
  const [selectedMonthNum, setSelectedMonthNum] = useState<string>(defaultPeriod.monthNum);
  const activeMonth = `${selectedYear}-${selectedMonthNum}`;

  const [viewTab, setViewTab] = useState<
    | "MATRIX_12M"
    | "MONTH_DETAIL"
    | "DAILY_REPORT"
    | "CORRECTION_HISTORY"
    | "WHATSAPP_LOGS"
  >("MATRIX_12M");
  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | "CERT" | "NON-CERT"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [reportDate, setReportDate] = useState<string>(defaultPeriod.todayIso);

  // Payment Record / Generalized Bill Modal state
  const [editingCell, setEditingCell] = useState<{
    student: MatrixStudentRow;
    monthYear: string;
    cell: MonthCell;
  } | null>(null);
  const [modalStatus, setModalStatus] = useState<string>("PAID");
  const [modalAmount, setModalAmount] = useState<string>("600");
  const [modalDiscount, setModalDiscount] = useState<string>("0");
  const [modalAdmissionFees, setModalAdmissionFees] = useState<string>("0");
  const [modalExamFees, setModalExamFees] = useState<string>("0");
  const [modalProspectusFees, setModalProspectusFees] = useState<string>("0");
  const [modalPaymentDate, setModalPaymentDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [modalMode, setModalMode] = useState<string>("CASH");
  const [modalRemarks, setModalRemarks] = useState<string>("");
  const [isSavingPayment, setIsSavingPayment] = useState(false);
  const [savedBillResult, setSavedBillResult] = useState<{
    id: string;
    invoice_number?: string;
    status: string;
    amount: number;
    month_year: string;
    payment_mode: string;
  } | null>(null);

  // Section 8: Edit Payment Date Modal State
  const [editingDateTarget, setEditingDateTarget] = useState<{
    paymentId: string;
    studentName: string;
    invoiceNumber: string;
    invoiceDate: string;
    currentPaymentDate: string;
  } | null>(null);
  const [newPaymentDateVal, setNewPaymentDateVal] = useState("");
  const [dateCorrectionReason, setDateCorrectionReason] = useState("");
  const [isSavingDate, setIsSavingDate] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Rolling 7-month window centered on activeMonth: 3 months before + center + 3 months after
  const centerMonthIdx = Math.max(1, Math.min(12, Number(selectedMonthNum) || 12));
  const rollingMonths = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const totalMonths = selectedYear * 12 + (centerMonthIdx - 1) + offset;
    const yr = Math.floor(totalMonths / 12);
    const mZero = ((totalMonths % 12) + 12) % 12;
    const mInfo = MONTHS_LIST[mZero] || MONTHS_LIST[0];
    const mKey = `${yr}-${mInfo.num}`;
    return {
      year: yr,
      monthNum: mInfo.num,
      monthKey: mKey,
      short: mInfo.short,
      name: mInfo.name,
      shortYear: String(yr).slice(-2),
      isCenter: offset === 0,
    };
  });

  const secondaryYear =
    rollingMonths.find((rm) => rm.year !== selectedYear)?.year ?? null;

  const shiftCenterMonth = (delta: number) => {
    const totalMonths = selectedYear * 12 + (centerMonthIdx - 1) + delta;
    const nextYr = Math.floor(totalMonths / 12);
    const nextMZero = ((totalMonths % 12) + 12) % 12;
    const nextMNum = String(nextMZero + 1).padStart(2, "0");
    setSelectedYear(nextYr);
    setSelectedMonthNum(nextMNum);
    setPage(1);
  };

  // 1. Primary Year Matrix Query
  const { data: matrix, isLoading: loadingMatrix } =
    useQuery<FeeLedgerMatrixResponse>({
      queryKey: [
        "admin",
        "fee-ledger-12m",
        selectedYear,
        activeMonth,
        categoryFilter,
        statusFilter,
        search,
        page,
      ],
      queryFn: () =>
        api.get<FeeLedgerMatrixResponse>("/v1/reports/fee-ledger", {
          year: selectedYear,
          active_month: activeMonth,
          batch: categoryFilter !== "ALL" ? categoryFilter : undefined,
          status_filter: statusFilter !== "ALL" ? statusFilter : undefined,
          search: search.trim() || undefined,
          page,
          page_size: 50,
        }),
    });

  // 1b. Cross-Year Matrix Query (when 7-month rolling window spans into adjacent year, e.g. Sep 2026 – Mar 2027)
  const { data: adjacentYearMatrix } = useQuery<FeeLedgerMatrixResponse>({
    queryKey: [
      "admin",
      "fee-ledger-12m-adjacent",
      secondaryYear,
      activeMonth,
      categoryFilter,
      statusFilter,
      search,
      page,
    ],
    queryFn: () =>
      api.get<FeeLedgerMatrixResponse>("/v1/reports/fee-ledger", {
        year: secondaryYear!,
        active_month: activeMonth,
        batch: categoryFilter !== "ALL" ? categoryFilter : undefined,
        status_filter: statusFilter !== "ALL" ? statusFilter : undefined,
        search: search.trim() || undefined,
        page,
        page_size: 50,
      }),
    enabled: secondaryYear !== null,
  });

  const adjacentMonthsByStudentId = new Map<string, Record<string, MonthCell>>();
  if (adjacentYearMatrix?.items) {
    for (const row of adjacentYearMatrix.items) {
      adjacentMonthsByStudentId.set(row.id, row.months || {});
    }
  }

  // Global Invoice Sequence Preview (A00001..A99999 -> B0001..)
  const { data: invCounter } = useQuery<{
    series: string;
    sequence: number;
    next_preview: string;
  }>({
    queryKey: ["admin", "invoice-counter"],
    queryFn: () =>
      api.get<{ series: string; sequence: number; next_preview: string }>(
        "/v1/payments/invoice-counter"
      ),
  });

  // 2. Daily Collection Report Query
  const { data: dailyReport } = useQuery<DailyCollectionReport>({
    queryKey: ["admin", "daily-collection", reportDate],
    queryFn: () =>
      api.get<DailyCollectionReport>("/v1/admin/daily-collection", {
        date: reportDate,
      }),
    enabled: viewTab === "DAILY_REPORT",
  });

  // 3. Payment Correction History Query
  const { data: rawCorrections } = useQuery<PaymentCorrectionItem[]>({
    queryKey: ["admin", "payment-corrections"],
    queryFn: () =>
      api.get<PaymentCorrectionItem[]>("/v1/admin/payment-corrections"),
    enabled: viewTab === "CORRECTION_HISTORY",
  });
  const corrections: PaymentCorrectionItem[] = Array.isArray(rawCorrections)
    ? rawCorrections
    : [];

  // 4. WhatsApp Delivery Logs Query
  const { data: rawWhatsappLogs } = useQuery<WhatsAppLogItem[]>({
    queryKey: ["admin", "whatsapp-logs"],
    queryFn: () => api.get<WhatsAppLogItem[]>("/v1/payments/whatsapp-logs"),
    enabled: viewTab === "WHATSAPP_LOGS",
  });
  const whatsappLogs: WhatsAppLogItem[] = Array.isArray(rawWhatsappLogs)
    ? rawWhatsappLogs
    : [];

  const openPaymentModal = (
    student: MatrixStudentRow,
    monthYear: string,
    cell: MonthCell
  ) => {
    setEditingCell({ student, monthYear, cell });
    setModalStatus(cell.status === "PAID" ? "PAID" : "PAID");
    setModalAmount(String(cell.amount || student.monthly_fee || 600));
    setModalDiscount(String(cell.discount || 0));
    setModalAdmissionFees("0");
    setModalExamFees("0");
    setModalProspectusFees("0");
    setModalPaymentDate(
      cell.payment_date
        ? String(cell.payment_date).slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    );
    setModalMode(cell.payment_mode || "CASH");
    setModalRemarks("");
    setSavedBillResult(null);
  };

  const handleSavePaymentRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    const tuition = Number(modalAmount) || 0;
    const adm = Number(modalAdmissionFees) || 0;
    const exam = Number(modalExamFees) || 0;
    const prosp = Number(modalProspectusFees) || 0;
    const disc = Number(modalDiscount) || 0;
    const totalPaid = Math.max(0, tuition + adm + exam + prosp - disc);

    if (
      (modalStatus === "PAID" || modalStatus === "PARTIALLY PAID") &&
      totalPaid <= 0
    ) {
      toast({
        type: "error",
        title: "Mandatory Bill Amount Required",
        description:
          "Please fill in the bill fee particulars (Tuition, Reg./Admission, Exam, or Prospectus Fees) before marking as PAID.",
      });
      return;
    }

    setIsSavingPayment(true);
    try {
      const res = await api.post<{
        id: string;
        invoice_number?: string;
        status: string;
        whatsapp_url?: string;
        whatsapp_delivery_status?: string;
      }>(`/v1/admin/students/${editingCell.student.id}/fee-status`, {
        status: modalStatus,
        month: editingCell.monthYear,
        amount:
          modalStatus === "PAID" || modalStatus === "PARTIALLY PAID"
            ? totalPaid
            : editingCell.student.monthly_fee,
        discount: disc,
        admission_fees: adm,
        tuition_fees: tuition,
        exam_fees: exam,
        prospectus_fees: prosp,
        payment_date: modalPaymentDate,
        payment_mode: modalMode,
        remarks: modalRemarks.trim(),
      });

      toast({
        type: "success",
        title:
          res.status === "PAID" || res.status === "PARTIALLY PAID"
            ? `Invoice ${res.invoice_number || ""} Generated & Saved`
            : `Updated to ${res.status}`,
        description:
          res.status === "PAID" || res.status === "PARTIALLY PAID"
            ? `${editingCell.student.name} marked ${res.status} (₹${totalPaid} • ${modalMode}). Send the bill via WhatsApp or SMS below.`
            : `${editingCell.student.name} marked ${res.status} for ${editingCell.monthYear}.`,
      });

      setSavedBillResult({
        id: res.id,
        invoice_number: res.invoice_number,
        status: res.status || modalStatus,
        amount:
          modalStatus === "PAID" || modalStatus === "PARTIALLY PAID"
            ? totalPaid
            : editingCell.student.monthly_fee,
        month_year: editingCell.monthYear,
        payment_mode: modalMode,
      });
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Payment Update Failed",
        description:
          err instanceof Error ? err.message : "Could not save fee record.",
      });
    } finally {
      setIsSavingPayment(false);
    }
  };

  const handleSavePaymentDateCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDateTarget) return;
    setIsSavingDate(true);
    try {
      await api.patch(
        `/v1/payments/${editingDateTarget.paymentId}/payment-date`,
        {
          payment_date: newPaymentDateVal,
          reason: dateCorrectionReason.trim(),
        }
      );
      toast({
        type: "success",
        title: "Payment Date Corrected",
        description: `Updated payment date for Invoice ${editingDateTarget.invoiceNumber} (Invoice Generation Date remains fixed). Audit log saved.`,
      });
      setEditingDateTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Date Correction Failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not update payment date.",
      });
    } finally {
      setIsSavingDate(false);
    }
  };

  const handleRetryWhatsApp = async (paymentId: string) => {
    try {
      const res = await api.post<{
        whatsapp_delivery_status: string;
        whatsapp_url?: string;
      }>(`/v1/payments/${paymentId}/retry-whatsapp`, {});
      toast({
        type: "success",
        title: `WhatsApp Receipt: ${res.whatsapp_delivery_status}`,
        description:
          res.whatsapp_delivery_status === "SENT"
            ? "PDF receipt sent automatically via WhatsApp Cloud API."
            : "PDF receipt generated. Opening manual WhatsApp fallback link.",
      });
      if (
        res.whatsapp_delivery_status !== "SENT" &&
        res.whatsapp_url
      ) {
        window.open(res.whatsapp_url, "_blank", "noopener,noreferrer");
      }
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "WhatsApp Dispatch Failed",
        description:
          err instanceof Error ? err.message : "Could not send WhatsApp receipt.",
      });
    }
  };

  const handleSendSms = async (paymentId: string) => {
    try {
      const res = await api.post<{
        sms_delivery_status: string;
        sms_url?: string;
      }>(`/v1/payments/${paymentId}/send-sms`, {});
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
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast({
        type: "error",
        title: "SMS Dispatch Failed",
        description:
          err instanceof Error ? err.message : "Could not send SMS receipt.",
      });
    }
  };

  const totalPages = matrix
    ? Math.max(1, Math.ceil(matrix.total / matrix.page_size))
    : 1;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-[#F59E0B] text-slate-950 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
              Generalized Bill &amp; 12-Month Fee System
            </span>
            {invCounter && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-3 py-0.5 text-xs font-mono font-extrabold text-[#FBBF24]">
                Next Global Invoice: {invCounter.next_preview} (Series{" "}
                {invCounter.series})
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold">
            Monthly Fee, Generalized Bill &amp; WhatsApp Receipt Center ({selectedYear})
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Standardized RGVCSM &amp; Brightway Invoices (A00001–A99999 &rarr; B0001+) with permanent Administrator ID/Name/Role, automated WhatsApp PDF receipts, payment date editing with audit trail, and monthly absence exemptions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Year Picker */}
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-2">
            <Calendar className="h-4 w-4 text-[#FBBF24]" />
            <span className="text-xs font-bold text-[#FBBF24]">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
                setPage(1);
              }}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {defaultPeriod.availableYears.map((yr) => (
                <option key={yr} value={yr} className="text-slate-900">
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Active Month Picker */}
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-2">
            <span className="text-xs font-bold text-[#FBBF24]">Month:</span>
            <select
              value={selectedMonthNum}
              onChange={(e) => {
                setSelectedMonthNum(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {MONTHS_LIST.map((m) => (
                <option key={m.num} value={m.num} className="text-slate-900">
                  {m.name} ({selectedYear}-{m.num})
                </option>
              ))}
            </select>
          </div>

          <a
            href={`/api/backend/v1/admin/export/monthly-fees?month=${activeMonth}&year=${selectedYear}&format=xlsx`}
            download={`Brightway-Monthly-Fees-${activeMonth}.xlsx`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 px-4 py-2.5 text-xs font-extrabold shadow-md"
          >
            <Download className="h-4 w-4" />
            <span>Export Month (.xlsx)</span>
          </a>

          <a
            href="/api/backend/v1/admin/export/payment-history?format=xlsx"
            download="Brightway-All-Payments.xlsx"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-4 py-2.5 text-xs font-extrabold shadow-md"
          >
            <Download className="h-4 w-4" />
            <span>Export All Payments (.xlsx)</span>
          </a>
        </div>
      </div>

      {/* Section 8: Edit Payment Date Modal */}
      {editingDateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSavePaymentDateCorrection}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Section 8 • Payment Date Correction (With Audit History)
                </span>
                <h3 className="text-base font-extrabold text-[#1E3A8A]">
                  {editingDateTarget.studentName} • Invoice{" "}
                  {editingDateTarget.invoiceNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingDateTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <p>
                <strong>Immutable Invoice Generation Date:</strong>{" "}
                <span className="font-mono font-bold text-[#1E3A8A]">
                  {editingDateTarget.invoiceDate?.slice(0, 10) || "Fixed"}
                </span>{" "}
                (Never overwritten)
              </p>
              <p>
                <strong>Previous Actual Payment Date:</strong>{" "}
                <span className="font-mono font-bold">
                  {editingDateTarget.currentPaymentDate?.slice(0, 10) || "—"}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Updated Actual Payment Date *
              </label>
              <input
                type="date"
                required
                value={newPaymentDateVal}
                onChange={(e) => setNewPaymentDateVal(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mandatory Reason for Payment Date Correction *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={dateCorrectionReason}
                onChange={(e) => setDateCorrectionReason(e.target.value)}
                placeholder="e.g. Correcting offline receipt date from register"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDateTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingDate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-slate-900 text-white px-5 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSavingDate ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save Date Correction</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Record / Edit Payment & Generalized Bill Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSavePaymentRecord}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Monthly Fee, Generalized Invoice &amp; WhatsApp Receipt ({editingCell.monthYear})
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  {editingCell.student.name} (
                  {editingCell.student.student_id || "No ID"} •{" "}
                  {editingCell.student.course})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCell(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Monthly Fee Status (Section 4) *
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-extrabold text-[#1E3A8A]"
                >
                  <option value="PAID">
                    PAID (Generate Official Bill &amp; Send WhatsApp PDF Receipt)
                  </option>
                  <option value="PARTIALLY PAID">
                    PARTIALLY PAID (Generate Partial Payment Bill)
                  </option>
                  <option value="ABSENT FOR MONTH">
                    ABSENT FOR MONTH (Fee Exempted • No Paid Invoice)
                  </option>
                  <option value="PENDING CONFIRMATION">
                    PENDING CONFIRMATION
                  </option>
                  <option value="UNPAID">UNPAID (Revert to Unpaid)</option>
                </select>
              </div>

              {(modalStatus === "PAID" || modalStatus === "PARTIALLY PAID") && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tuition / Amount Paid (₹) *
                    </label>
                    <input
                      type="number"
                      value={modalAmount}
                      onChange={(e) => setModalAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Discount (₹, if applicable)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={modalDiscount}
                      onChange={(e) => setModalDiscount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reg. / Admission Fees (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={modalAdmissionFees}
                      onChange={(e) => setModalAdmissionFees(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Exam / Prospectus Fees (₹)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        min="0"
                        value={modalExamFees}
                        onChange={(e) => setModalExamFees(e.target.value)}
                        placeholder="Exam"
                        className="w-1/2 rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={modalProspectusFees}
                        onChange={(e) => setModalProspectusFees(e.target.value)}
                        placeholder="Prosp."
                        className="w-1/2 rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Payment Method *
                    </label>
                    <select
                      value={modalMode}
                      onChange={(e) => setModalMode(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    >
                      <option value="CASH">CASH</option>
                      <option value="UPI">UPI</option>
                      <option value="CARD">Debit / Credit Card</option>
                      <option value="NET_BANKING">Net Banking</option>
                      <option value="CHEQUE">Cheque / DD</option>
                      <option value="RAZORPAY">Razorpay Online</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Actual Payment Date *
                    </label>
                    <input
                      type="date"
                      value={modalPaymentDate}
                      onChange={(e) => setModalPaymentDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {modalStatus === "ABSENT FOR MONTH"
                    ? "Reported By Teacher Name & Absence Reason *"
                    : "Receipt Remarks / Audit Note"}
                </label>
                <input
                  type="text"
                  value={modalRemarks}
                  onChange={(e) => setModalRemarks(e.target.value)}
                  placeholder={
                    modalStatus === "ABSENT FOR MONTH"
                      ? "e.g. Reported by Mr. S. Chatterjee — Absent entire month"
                      : "Optional receipt remark or transaction ref"
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {savedBillResult && (
              <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/80 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold text-emerald-950">
                      {savedBillResult.status === "PAID" ||
                      savedBillResult.status === "PARTIALLY PAID"
                        ? `Bill Generated — Invoice ${
                            savedBillResult.invoice_number || "Allocated"
                          }`
                        : `Fee Status Updated to ${savedBillResult.status}`}
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      {savedBillResult.month_year} • ₹
                      {savedBillResult.amount.toLocaleString("en-IN")} via{" "}
                      {savedBillResult.payment_mode}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {savedBillResult.id && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRetryWhatsApp(savedBillResult.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Send Bill through WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendSms(savedBillResult.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>Send Bill through SMS</span>
                      </button>
                    </>
                  )}
                  {(savedBillResult.status === "PAID" ||
                    savedBillResult.status === "PARTIALLY PAID") &&
                    savedBillResult.id && (
                      <>
                        <a
                          href={`/api/backend/v1/payments/${savedBillResult.id}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-3 py-2 text-xs font-extrabold text-[#1E3A8A]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Official Bill</span>
                        </a>
                        <a
                          href={`/api/backend/v1/payments/${savedBillResult.id}/receipt.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>PDF</span>
                        </a>
                      </>
                    )}
                </div>
              </div>
            )}

            {editingCell.cell.id &&
              !savedBillResult &&
              (editingCell.cell.status === "PAID" ||
                editingCell.cell.status === "PARTIALLY PAID") && (
                <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-extrabold text-[#1E3A8A]">
                      Invoice: {editingCell.cell.invoice_number || "Allocated"}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Generated By:{" "}
                      <strong>
                        {editingCell.cell.generated_by_name || "Admin"}
                      </strong>{" "}
                      ({editingCell.cell.generated_by_admin_id || "SUPERADMIN"}{" "}
                      • {editingCell.cell.generated_by_role || "SUPER ADMIN"})
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRetryWhatsApp(editingCell.cell.id!)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-extrabold cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendSms(editingCell.cell.id!)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-2.5 py-1.5 text-[11px] font-extrabold cursor-pointer"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>SMS</span>
                    </button>
                    <a
                      href={`/api/backend/v1/payments/${editingCell.cell.id}/invoice`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] text-white px-2.5 py-1.5 text-[11px] font-extrabold"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Official Bill</span>
                    </a>
                    <a
                      href={`/api/backend/v1/payments/${editingCell.cell.id}/receipt.pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1.5 text-[11px] font-extrabold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </div>
                </div>
              )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSavedBillResult(null);
                  setEditingCell(null);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {savedBillResult ? "Done / Close" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={isSavingPayment}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-slate-900 text-white px-5 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSavingPayment ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>
                  {savedBillResult
                    ? "Update Bill Again"
                    : modalStatus === "PAID"
                    ? "Save & Generate Bill"
                    : "Save Status"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                id: "MATRIX_12M",
                label: `Fee Matrix (${rollingMonths[0].short} '${rollingMonths[0].shortYear} – ${rollingMonths[6].short} '${rollingMonths[6].shortYear})`,
              },
              {
                id: "MONTH_DETAIL",
                label: `Detailed Bills & Invoices (${activeMonth})`,
              },
              {
                id: "DAILY_REPORT",
                label: "Daily Collection Report",
              },
              {
                id: "CORRECTION_HISTORY",
                label: "Payment & Date Audit History",
              },
              {
                id: "WHATSAPP_LOGS",
                label: "WhatsApp Receipt Logs",
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                viewTab === tab.id
                  ? "bg-[#1E3A8A] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(viewTab === "MATRIX_12M" || viewTab === "MONTH_DETAIL") && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Student or ID..."
                className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-1.5 text-xs font-medium"
              />
            </div>

            {/* CERT vs NON-CERT Only Category Filter */}
            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              {(["ALL", "CERT", "NON-CERT"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-600"
                  }`}
                >
                  {cat === "ALL" ? "All (CERT & NON-CERT)" : cat}
                </button>
              ))}
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              {(
                [
                  { key: "ALL", label: "ALL" },
                  { key: "PAID", label: "PAID" },
                  { key: "UNPAID", label: "UNPAID" },
                  { key: "ABSENT FOR MONTH", label: "ABSENT" },
                ] as const
              ).map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st.key);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                    statusFilter === st.key
                      ? "bg-[#1E3A8A] text-white"
                      : "text-slate-600"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: Rolling 7-Month Fee Matrix (3 Before + Active Center + 3 After) */}
      {viewTab === "MATRIX_12M" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          {/* Month Window Navigation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftCenterMonth(-1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-blue-50 hover:border-[#1E3A8A]/40 px-3 py-1.5 text-xs font-extrabold text-slate-800 shadow-2xs transition-colors cursor-pointer"
                title="Show previous month"
              >
                <ChevronLeft className="h-4 w-4 text-[#1E3A8A]" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => shiftCenterMonth(1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-blue-50 hover:border-[#1E3A8A]/40 px-3 py-1.5 text-xs font-extrabold text-slate-800 shadow-2xs transition-colors cursor-pointer"
                title="Show next month"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4 text-[#1E3A8A]" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Showing:</span>
              <span className="font-extrabold text-[#1E3A8A]">
                {rollingMonths[0].short} {rollingMonths[0].year} &ndash;{" "}
                {rollingMonths[6].short} {rollingMonths[6].year}
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full bg-amber-100 border border-amber-300/70 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                Center: {rollingMonths[3].name} {rollingMonths[3].year}
              </span>
            </div>

            {(selectedYear !== defaultPeriod.year ||
              selectedMonthNum !== defaultPeriod.monthNum) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedYear(defaultPeriod.year);
                  setSelectedMonthNum(defaultPeriod.monthNum);
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] hover:bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <Calendar className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Current Month ({defaultPeriod.monthLabel})</span>
              </button>
            )}
          </div>

          {loadingMatrix || !matrix ? (
            <CardSkeleton />
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#1E3A8A] text-white uppercase">
                    <tr>
                      <th className="py-3 px-3 font-extrabold sticky left-0 bg-[#1E3A8A] z-10 min-w-[200px]">
                        Student Name &amp; ID
                      </th>
                      <th className="py-3 px-2.5 font-extrabold min-w-[100px]">
                        Category &amp; Fee
                      </th>
                      {rollingMonths.map((rm) => (
                        <th
                          key={rm.monthKey}
                          className={`py-3 px-2 text-center font-extrabold min-w-[96px] ${
                            rm.isCenter
                              ? "bg-[#F59E0B] text-slate-950 shadow-inner"
                              : ""
                          }`}
                        >
                          <div className="leading-tight">{rm.short}</div>
                          <div
                            className={`text-[10px] font-bold mt-0.5 ${
                              rm.isCenter ? "text-slate-900/80" : "text-blue-200/80"
                            }`}
                          >
                            {rm.year}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {matrix.items.map((st) => {
                      const adjMonths = adjacentMonthsByStudentId.get(st.id) || {};
                      return (
                        <tr key={st.id} className="hover:bg-blue-50/30">
                          <td className="py-2.5 px-3 sticky left-0 bg-white z-10 border-r border-slate-100">
                            <p className="font-extrabold text-slate-900 truncate max-w-[190px]">
                              {st.name}
                            </p>
                            <p className="font-mono text-[11px] font-bold text-[#1E3A8A]">
                              {st.student_id || "Unassigned ID"}
                            </p>
                          </td>
                          <td className="py-2.5 px-2.5">
                            <span className="rounded bg-blue-50 text-[#1E3A8A] px-1.5 py-0.5 text-[10px] font-extrabold">
                              {st.course}
                            </span>
                            <p className="font-extrabold text-slate-800 mt-0.5">
                              ₹{st.monthly_fee}
                            </p>
                          </td>
                          {rollingMonths.map((rm) => {
                            const mKey = rm.monthKey;
                            const rawCell =
                              st.months[mKey] || adjMonths[mKey] || null;
                            const isBeforeDec2026 = mKey < "2026-12";
                            const cell: MonthCell = rawCell || {
                              id: null,
                              status: isBeforeDec2026
                                ? "BEFORE_ADMISSION"
                                : "UNPAID",
                              amount: isBeforeDec2026 ? 0 : st.monthly_fee,
                            };

                            const isPaid = cell.status === "PAID";
                            const isPartial = cell.status === "PARTIALLY PAID";
                            const isAbsent = cell.status === "ABSENT FOR MONTH";
                            const isPendingConf =
                              cell.status === "PENDING CONFIRMATION";
                            const isPreLaunch =
                              (isBeforeDec2026 ||
                                cell.status === "BEFORE_ADMISSION") &&
                              !isPaid &&
                              !isPartial &&
                              !isAbsent &&
                              !isPendingConf;

                            if (isPreLaunch) {
                              return (
                                <td
                                  key={mKey}
                                  className={`py-2 px-1.5 text-center ${
                                    rm.isCenter ? "bg-amber-50/60" : ""
                                  }`}
                                >
                                  <span
                                    className="inline-flex w-full items-center justify-center rounded-lg bg-slate-50 border border-slate-200/70 px-2 py-1 text-[11px] font-bold text-slate-400 select-none"
                                    title={`${st.name} (${mKey}): Fee tracking starts December 2026`}
                                  >
                                    --
                                  </span>
                                </td>
                              );
                            }

                            let badgeClass =
                              "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/60";
                            let labelText = "UNPAID";
                            if (isPaid) {
                              badgeClass =
                                "bg-emerald-100 text-emerald-800 hover:bg-emerald-200";
                              labelText = cell.invoice_number || "PAID";
                            } else if (isPartial) {
                              badgeClass =
                                "bg-amber-100 text-amber-900 hover:bg-amber-200";
                              labelText = "PARTIAL";
                            } else if (isAbsent) {
                              badgeClass =
                                "bg-indigo-100 text-indigo-900 hover:bg-indigo-200";
                              labelText = "ABSENT";
                            } else if (isPendingConf) {
                              badgeClass =
                                "bg-blue-100 text-blue-900 hover:bg-blue-200";
                              labelText = "PENDING";
                            }

                            return (
                              <td
                                key={mKey}
                                className={`py-2 px-1.5 text-center ${
                                  rm.isCenter ? "bg-amber-50/60" : ""
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => openPaymentModal(st, mKey, cell)}
                                  className={`w-full rounded-lg px-2 py-1 text-[10.5px] font-extrabold transition-all cursor-pointer ${badgeClass}`}
                                  title={`${st.name} (${mKey}): ${cell.status}`}
                                >
                                  {labelText}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                <span>
                  Total Students: <strong>{matrix.total}</strong> (Page {page}{" "}
                  of {totalPages})
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Detailed Month Ledger & Generalized Bills (Sections 5, 6, 7 & 8) */}
      {viewTab === "MONTH_DETAIL" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          {loadingMatrix || !matrix ? (
            <CardSkeleton />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1E3A8A] text-white uppercase">
                  <tr>
                    <th className="py-3 px-3 font-extrabold">Student &amp; ID</th>
                    <th className="py-3 px-3 font-extrabold">Category</th>
                    <th className="py-3 px-3 font-extrabold">
                      Invoice No.
                    </th>
                    <th className="py-3 px-3 font-extrabold">Amount</th>
                    <th className="py-3 px-3 font-extrabold">
                      Invoice / Payment Date
                    </th>
                    <th className="py-3 px-3 font-extrabold">
                      Generated By (Admin ID &amp; Role)
                    </th>
                    <th className="py-3 px-3 font-extrabold">Status</th>
                    <th className="py-3 px-3 font-extrabold text-right">
                      Generalized Bill / WhatsApp / Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {matrix.items.map((st) => {
                    const cell = st.months[activeMonth] || {
                      id: null,
                      status: "UNPAID",
                      amount: st.monthly_fee,
                    };
                    const isPaid =
                      cell.status === "PAID" || cell.status === "PARTIALLY PAID";
                    const isAbsent = cell.status === "ABSENT FOR MONTH";

                    return (
                      <tr key={st.id} className="hover:bg-blue-50/30">
                        <td className="py-3 px-3">
                          <p className="font-extrabold text-slate-900">
                            {st.name}
                          </p>
                          <p className="font-mono text-[11px] font-bold text-[#1E3A8A]">
                            {st.student_id || "Unassigned"}
                          </p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="rounded-lg bg-blue-50 text-[#1E3A8A] px-2 py-0.5 font-extrabold">
                            {st.course}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-extrabold text-[#1E3A8A]">
                          {isPaid
                            ? cell.invoice_number || "Allocated on View"
                            : "—"}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-900">
                          {isAbsent ? "₹0 (Exempt)" : `₹${cell.amount}`}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                          {isPaid ? (
                            <div>
                              <p>
                                Pay:{" "}
                                <strong>
                                  {cell.payment_date
                                    ? String(cell.payment_date).slice(0, 10)
                                    : "Verified"}
                                </strong>
                              </p>
                              {cell.invoice_date && (
                                <p className="text-[10px] text-slate-400">
                                  Inv: {String(cell.invoice_date).slice(0, 10)}
                                </p>
                              )}
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {isPaid || isAbsent ? (
                            <div>
                              <p className="font-bold text-slate-900">
                                {cell.generated_by_name ||
                                  cell.received_by ||
                                  "Abhijit Paul"}
                              </p>
                              <p className="font-mono text-[10px] font-bold text-[#1E3A8A]">
                                ID:{" "}
                                {cell.generated_by_admin_id || "SUPERADMIN"} •{" "}
                                {cell.generated_by_role || "SUPER ADMIN"}
                              </p>
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {isPaid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {cell.status}
                            </span>
                          ) : isAbsent ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 text-indigo-900 px-2.5 py-0.5 text-[11px] font-extrabold">
                              <CalendarOff className="h-3.5 w-3.5" />
                              ABSENT FOR MONTH
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                              <AlertCircle className="h-3.5 w-3.5" />
                              {cell.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                openPaymentModal(st, activeMonth, cell)
                              }
                              className="rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] text-white px-2.5 py-1 text-[11px] font-extrabold cursor-pointer"
                            >
                              {isPaid ? "Edit" : "Record Payment"}
                            </button>

                            {isPaid && cell.id && (
                              <>
                                <a
                                  href={`/api/backend/v1/payments/${cell.id}/invoice`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] hover:bg-slate-900 text-white px-2.5 py-1 text-[11px] font-extrabold"
                                  title="Open Generalized Official Bill (A4 Printable)"
                                >
                                  <Printer className="h-3 w-3 text-[#FBBF24]" />
                                  <span>Bill</span>
                                </a>

                                <a
                                  href={`/api/backend/v1/payments/${cell.id}/receipt.pdf`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 text-[11px] font-extrabold"
                                  title="Download Generalized PDF Invoice"
                                >
                                  <FileText className="h-3 w-3" />
                                  <span>PDF</span>
                                </a>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingDateTarget({
                                      paymentId: cell.id!,
                                      studentName: st.name,
                                      invoiceNumber:
                                        cell.invoice_number || "A00001",
                                      invoiceDate:
                                        cell.invoice_date ||
                                        cell.payment_date ||
                                        "",
                                      currentPaymentDate:
                                        cell.payment_date || "",
                                    });
                                    setNewPaymentDateVal(
                                      cell.payment_date
                                        ? String(cell.payment_date).slice(0, 10)
                                        : new Date().toISOString().slice(0, 10)
                                    );
                                    setDateCorrectionReason("");
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-2 py-1 text-[11px] font-bold cursor-pointer"
                                  title="Edit Actual Payment Date (with Audit Trail)"
                                >
                                  <CalendarClock className="h-3 w-3 text-[#2563EB]" />
                                  <span>Date</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleRetryWhatsApp(cell.id!)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 px-2 py-1 text-[11px] font-extrabold cursor-pointer"
                                  title="Send / Retry WhatsApp PDF Receipt"
                                >
                                  <MessageSquare className="h-3 w-3 text-emerald-700" />
                                  <span>WhatsApp</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSendSms(cell.id!)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1E3A8A] px-2 py-1 text-[11px] font-extrabold cursor-pointer"
                                  title="Send Bill via SMS"
                                >
                                  <Smartphone className="h-3 w-3 text-[#2563EB]" />
                                  <span>SMS</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Daily Collection Report */}
      {viewTab === "DAILY_REPORT" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1E3A8A]">
                Daily Fee Collection Report ({reportDate})
              </h2>
              <p className="text-xs text-slate-500">
                Complete breakdown of Cash vs. Online fee collections for the selected date.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">
                Select Date:
              </span>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold"
              />
            </div>
          </div>

          {dailyReport && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <span className="text-xs font-bold uppercase text-emerald-700">
                    Total Collected ({dailyReport.total_transactions} payments)
                  </span>
                  <p className="mt-1 text-2xl font-black text-emerald-800">
                    ₹{dailyReport.total_collected.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                  <span className="text-xs font-bold uppercase text-amber-800">
                    Cash Collected
                  </span>
                  <p className="mt-1 text-2xl font-black text-amber-900">
                    ₹{dailyReport.cash_collected.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                  <span className="text-xs font-bold uppercase text-[#1E3A8A]">
                    Online Collected
                  </span>
                  <p className="mt-1 text-2xl font-black text-[#1E3A8A]">
                    ₹{dailyReport.online_collected.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase">
                    <tr>
                      <th className="py-3 px-4 font-bold">Invoice No.</th>
                      <th className="py-3 px-4 font-bold">Student</th>
                      <th className="py-3 px-4 font-bold">Month</th>
                      <th className="py-3 px-4 font-bold">Amount</th>
                      <th className="py-3 px-4 font-bold">Mode</th>
                      <th className="py-3 px-4 font-bold">
                        Generated By (Admin ID &amp; Role)
                      </th>
                      <th className="py-3 px-4 font-bold text-right">
                        Official Bill
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dailyReport.items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-slate-500"
                        >
                          No fee payments recorded on {reportDate}.
                        </td>
                      </tr>
                    ) : (
                      dailyReport.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4 font-mono font-extrabold text-[#1E3A8A]">
                            {item.invoice_number || item.transaction_id}
                          </td>
                          <td className="py-3 px-4 font-bold">
                            {item.student_name} ({item.student_id || "No ID"})
                          </td>
                          <td className="py-3 px-4">{item.month_label}</td>
                          <td className="py-3 px-4 font-extrabold text-emerald-700">
                            ₹{item.amount}
                          </td>
                          <td className="py-3 px-4 font-bold">
                            {item.payment_mode}
                          </td>
                          <td className="py-3 px-4">
                            {item.generated_by_name || item.received_by} (
                            {item.generated_by_admin_id || "SUPERADMIN"} •{" "}
                            {item.generated_by_role || "SUPER ADMIN"})
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <a
                              href={`/api/backend/v1/payments/${item.id}/invoice`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-extrabold text-[#1E3A8A] hover:underline"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              <span>Bill</span>
                            </a>
                            <a
                              href={`/api/backend/v1/payments/${item.id}/receipt.pdf`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-extrabold text-emerald-700 hover:underline"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>PDF</span>
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 4: Payment & Date Correction Audit History */}
      {viewTab === "CORRECTION_HISTORY" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1E3A8A]">
                Payment &amp; Payment Date Correction Audit Log
              </h2>
              <p className="text-xs text-slate-500">
                Permanent audit trail of every fee status update and Section 8 payment date correction, including previous &amp; updated dates, administrator identity, and reason.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase">
                <tr>
                  <th className="py-3 px-3 font-bold">Timestamp</th>
                  <th className="py-3 px-3 font-bold">Student</th>
                  <th className="py-3 px-3 font-bold">Month</th>
                  <th className="py-3 px-3 font-bold">Status / Date Change</th>
                  <th className="py-3 px-3 font-bold">Amount</th>
                  <th className="py-3 px-3 font-bold">
                    Administrator (Name, ID &amp; Role)
                  </th>
                  <th className="py-3 px-3 font-bold">Reason / Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {corrections.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No payment corrections logged yet.
                    </td>
                  </tr>
                ) : (
                  corrections.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                        {new Date(c.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {c.student_name} ({c.student_id})
                      </td>
                      <td className="py-3 px-3 font-bold text-[#1E3A8A]">
                        {c.month_label}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-extrabold">
                          {c.previous_status} &rarr; {c.new_status}
                        </span>
                        {c.updated_payment_date && (
                          <p className="font-mono text-[10px] text-[#2563EB] font-bold">
                            Date: {c.previous_payment_date?.slice(0, 10) || "—"}{" "}
                            &rarr; {c.updated_payment_date.slice(0, 10)}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold">
                        ₹{c.previous_amount} &rarr; ₹{c.new_amount}
                      </td>
                      <td className="py-3 px-3 font-bold">
                        {c.updated_by}{" "}
                        {c.updated_by_admin_id
                          ? `(${c.updated_by_admin_id} • ${c.updated_by_role})`
                          : `(${c.updated_by_role})`}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{c.remarks}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: WhatsApp Receipt Delivery Logs (Section 7) */}
      {viewTab === "WHATSAPP_LOGS" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1E3A8A]">
                Automatic WhatsApp PDF Receipt Delivery Logs (Section 7)
              </h2>
              <p className="text-xs text-slate-500">
                Tracks automatic WhatsApp PDF receipt deliveries whenever a student is marked PAID, with retry and manual WhatsApp share support.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 uppercase">
                <tr>
                  <th className="py-3 px-3 font-bold">Time</th>
                  <th className="py-3 px-3 font-bold">Invoice No.</th>
                  <th className="py-3 px-3 font-bold">Student &amp; Phone</th>
                  <th className="py-3 px-3 font-bold">Month &amp; Amount</th>
                  <th className="py-3 px-3 font-bold">Delivery Status</th>
                  <th className="py-3 px-3 font-bold">Triggered By</th>
                  <th className="py-3 px-3 font-bold text-right">
                    Retry / Manual Share
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {whatsappLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No WhatsApp receipt dispatches logged yet. Mark any student month as PAID to trigger an automatic receipt.
                    </td>
                  </tr>
                ) : (
                  whatsappLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                        {log.created_at?.slice(0, 19).replace("T", " ")}
                      </td>
                      <td className="py-3 px-3 font-mono font-extrabold text-[#1E3A8A]">
                        {log.invoice_number}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">
                          {log.student_name} ({log.student_id})
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {log.recipient_phone || "No phone"}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-bold">
                        {log.month_year} • ₹{log.amount}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            log.status === "SENT"
                              ? "bg-emerald-100 text-emerald-800"
                              : log.status === "FAILED"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">
                        {log.triggered_by} ({log.triggered_by_admin_id})
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleRetryWhatsApp(log.payment_id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] text-white px-2.5 py-1 text-[11px] font-extrabold cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry</span>
                        </button>
                        {log.whatsapp_url && (
                          <a
                            href={log.whatsapp_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-extrabold"
                          >
                            <MessageSquare className="h-3 w-3" />
                            <span>Open WhatsApp</span>
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
