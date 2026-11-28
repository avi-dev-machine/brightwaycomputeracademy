"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreditCard,
  Search,
  Printer,
  Download,
  MessageSquare,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Save,
  Smartphone,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { TableSkeleton } from "@/components/ui/skeleton";

interface PaymentTransactionItem {
  id: string;
  invoice_number?: string | null;
  invoice_date?: string | null;
  payment_date?: string | null;
  student_key?: string | null;
  student_id: string;
  student_name: string;
  course: string;
  month_year: string;
  month_label: string;
  amount: number;
  fee_amount?: number;
  discount?: number;
  remaining_balance?: number;
  payment_mode: string;
  status: string;
  received_by?: string;
  generated_by_name?: string;
  generated_by_admin_id?: string;
  generated_by_role?: string;
  whatsapp_delivery_status?: string;
  whatsapp_url?: string | null;
}

interface PaginatedPaymentsResponse {
  items: PaymentTransactionItem[];
  meta: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

export default function FeeAdminPaymentHistoryPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PAID");
  const [monthFilter, setMonthFilter] = useState("");
  const [page, setPage] = useState(1);

  const [editingDateItem, setEditingDateItem] =
    useState<PaymentTransactionItem | null>(null);
  const [newPaymentDate, setNewPaymentDate] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");
  const [isSavingDate, setIsSavingDate] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: invCounter } = useQuery<{
    series: string;
    sequence: number;
    next_preview: string;
  }>({
    queryKey: ["fee-admin", "invoice-counter"],
    queryFn: () =>
      api.get<{ series: string; sequence: number; next_preview: string }>(
        "/v1/payments/invoice-counter"
      ),
  });

  const { data: paymentsPage, isLoading } = useQuery<PaginatedPaymentsResponse>(
    {
      queryKey: ["fee-admin", "payments", statusFilter, monthFilter, page],
      queryFn: () =>
        api.get<PaginatedPaymentsResponse>("/v1/payments", {
          page,
          page_size: 50,
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
          ...(monthFilter ? { month_year: monthFilter } : {}),
        }),
    }
  );

  const rawItems = paymentsPage?.items || [];
  const filteredItems = search.trim()
    ? rawItems.filter((item) => {
        const q = search.trim().toLowerCase();
        return (
          item.student_name.toLowerCase().includes(q) ||
          (item.student_id || "").toLowerCase().includes(q) ||
          (item.invoice_number || "").toLowerCase().includes(q)
        );
      })
    : rawItems;

  const meta = paymentsPage?.meta || {
    page: 1,
    page_size: 50,
    total: 0,
    total_pages: 1,
  };

  const handleRetryWhatsApp = async (paymentId: string) => {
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
            ? "Official PDF receipt sent via WhatsApp API."
            : "Opening WhatsApp with official receipt link.",
      });
      if (res.whatsapp_delivery_status !== "SENT" && res.whatsapp_url) {
        window.open(res.whatsapp_url, "_blank", "noopener,noreferrer");
      }
      queryClient.invalidateQueries({ queryKey: ["fee-admin", "payments"] });
    } catch (err) {
      toast({
        type: "error",
        title: "WhatsApp Send Failed",
        description:
          err instanceof Error ? err.message : "Could not send WhatsApp receipt.",
      });
    }
  };

  const handleSendSms = async (paymentId: string) => {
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
      queryClient.invalidateQueries({ queryKey: ["fee-admin", "payments"] });
    } catch (err) {
      toast({
        type: "error",
        title: "SMS Send Failed",
        description:
          err instanceof Error ? err.message : "Could not send SMS receipt.",
      });
    }
  };

  const handleSavePaymentDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDateItem) return;
    if (correctionReason.trim().length < 3) {
      toast({
        type: "error",
        title: "Reason Required",
        description: "Please enter a reason for correcting the payment date.",
      });
      return;
    }
    setIsSavingDate(true);
    try {
      await api.patch(
        `/v1/payments/${encodeURIComponent(editingDateItem.id)}/payment-date`,
        {
          payment_date: newPaymentDate,
          reason: correctionReason.trim(),
        }
      );
      toast({
        type: "success",
        title: "Payment Date Corrected",
        description: `Updated payment date for Invoice ${
          editingDateItem.invoice_number || ""
        }. Original invoice date preserved & audit log saved.`,
      });
      setEditingDateItem(null);
      queryClient.invalidateQueries({ queryKey: ["fee-admin", "payments"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Update Failed",
        description:
          err instanceof Error ? err.message : "Could not update payment date.",
      });
    } finally {
      setIsSavingDate(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#1E3A8A]" />
              <h1 className="font-display text-xl font-extrabold text-slate-900">
                Payment History &amp; Generated Invoices
              </h1>
              {invCounter && (
                <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 font-mono text-xs font-extrabold text-[#1E3A8A]">
                  Next Invoice: {invCounter.next_preview}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Unified global invoice sequence (A69001 → A99999 → B0001+)
              shared across Online Razorpay payments and Admin-recorded fee
              collections.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by Student Name, Student ID, or Invoice Number (e.g. A00001)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-hidden"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-900"
            >
              <option value="PAID">Status: PAID</option>
              <option value="PARTIALLY PAID">Status: PARTIALLY PAID</option>
              <option value="PENDING CONFIRMATION">
                Status: PENDING CONFIRMATION
              </option>
              <option value="ALL">All Recorded Statuses</option>
            </select>
          </div>

          <div>
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Payment Transactions Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={8} />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold text-slate-700">
                No payment records match your current filter.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Open a student from the Student Directory to record a new fee
                payment and generate an invoice.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                  <th className="py-3.5 px-4">Invoice No.</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Billing Month</th>
                  <th className="py-3.5 px-4">Payment Date</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Recorded By</th>
                  <th className="py-3.5 px-4">WhatsApp</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.map((tx) => {
                  const profileKey = tx.student_key || tx.student_id;
                  return (
                    <tr key={tx.id} className="hover:bg-blue-50/30">
                      <td className="py-3 px-4 font-mono font-extrabold text-[#1E3A8A]">
                        {tx.invoice_number || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/fee-admin/students/${encodeURIComponent(
                            profileKey
                          )}`}
                          className="font-extrabold text-[#1E3A8A] hover:underline"
                        >
                          {tx.student_name}
                        </Link>
                        <p className="font-mono text-[11px] text-slate-500">
                          {tx.student_id || "UNASSIGNED"} • {tx.course}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">
                        {tx.month_label || tx.month_year}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {tx.payment_date
                              ? String(tx.payment_date).slice(0, 10)
                              : "—"}
                          </span>
                          <button
                            type="button"
                            title="Correct Payment Date (with audit log)"
                            onClick={() => {
                              setEditingDateItem(tx);
                              setNewPaymentDate(
                                tx.payment_date
                                  ? String(tx.payment_date).slice(0, 10)
                                  : new Date().toISOString().slice(0, 10)
                              );
                              setCorrectionReason("");
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-[#1E3A8A] cursor-pointer"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700">
                        ₹{Number(tx.amount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">
                        {tx.payment_mode}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">
                          {tx.generated_by_name || tx.received_by || "Admin"}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {tx.generated_by_admin_id || "ADM001"} •{" "}
                          {tx.generated_by_role || "FEE ADMIN"}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                            tx.whatsapp_delivery_status === "SENT"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {tx.whatsapp_delivery_status || "READY"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <a
                          href={`/api/backend/v1/payments/${encodeURIComponent(
                            tx.id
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
                            tx.id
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
                          onClick={() => handleRetryWhatsApp(tx.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                        >
                          <MessageSquare className="h-3 w-3 text-emerald-600" />
                          <span>WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSms(tx.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 px-2 py-1 text-[11px] font-bold text-[#1E3A8A] cursor-pointer"
                        >
                          <Smartphone className="h-3 w-3 text-[#2563EB]" />
                          <span>SMS</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-5 py-3 text-xs">
          <span className="text-slate-600">
            Page <strong>{meta.page}</strong> of{" "}
            <strong>{Math.max(1, meta.total_pages)}</strong> ({meta.total}{" "}
            records)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= meta.total_pages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Payment Date Correction Modal */}
      {editingDateItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSavePaymentDate}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Audit-Logged Payment Date Correction
                </span>
                <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                  Invoice {editingDateItem.invoice_number || "—"} •{" "}
                  {editingDateItem.student_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingDateItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <p>
                <span className="text-slate-500">
                  Immutable Invoice Generation Date:
                </span>{" "}
                <strong className="font-mono text-slate-900">
                  {editingDateItem.invoice_date
                    ? String(editingDateItem.invoice_date).slice(0, 10)
                    : "Preserved"}
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Original Payment Date:</span>{" "}
                <strong className="font-mono text-slate-900">
                  {editingDateItem.payment_date
                    ? String(editingDateItem.payment_date).slice(0, 10)
                    : "—"}
                </strong>
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Updated Payment Date *
                </label>
                <input
                  type="date"
                  required
                  value={newPaymentDate}
                  onChange={(e) => setNewPaymentDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Correction (Mandatory for Audit Trail) *
                </label>
                <input
                  type="text"
                  required
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="e.g. Paid in cash on Saturday, entered on Monday"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDateItem(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingDate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2 text-xs font-extrabold cursor-pointer"
              >
                {isSavingDate ? (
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
    </div>
  );
}
