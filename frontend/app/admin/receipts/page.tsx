"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { TableSkeleton } from "@/components/ui/skeleton";

interface InvoicePaymentItem {
  id: string;
  student_id: string;
  student_name: string;
  course: string;
  month_year: string;
  month_label: string;
  invoice_number?: string;
  invoice_date?: string;
  payment_date?: string;
  amount: number;
  remaining_balance?: number;
  payment_mode: string;
  status: string;
  generated_by_name?: string;
  generated_by_admin_id?: string;
  generated_by_role?: string;
  whatsapp_delivery_status?: string;
}

interface PaginatedInvoices {
  items: InvoicePaymentItem[];
  meta: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

export default function AdminInvoicesPage() {
  const [page, setPage] = useState(1);
  const [monthFilter, setMonthFilter] = useState("");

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

  const { data, isLoading } = useQuery<PaginatedInvoices>({
    queryKey: ["admin", "invoices-list", page, monthFilter],
    queryFn: () =>
      api.get<PaginatedInvoices>("/v1/payments", {
        page,
        page_size: 25,
        status: "PAID",
        ...(monthFilter ? { month_year: monthFilter } : {}),
      }),
  });

  const items = data?.items || [];
  const meta = data?.meta || {
    page: 1,
    page_size: 25,
    total: 0,
    total_pages: 1,
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <FileText className="h-5 w-5 text-[#1E3A8A]" />
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Official Invoices &amp; Payment Receipts ({meta.total})
            </h1>
            {invCounter && (
              <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 font-mono text-xs font-extrabold text-[#1E3A8A]">
                Next Invoice: {invCounter.next_preview}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Unified global invoice sequence (starting from A69001 → A99999 →
            B0001+) automatically incremented by both Online Razorpay payments
            and Admin-recorded payments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-600">
            Filter Month:
          </label>
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => {
              setMonthFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-mono font-bold"
          />
          {monthFilter && (
            <button
              type="button"
              onClick={() => {
                setMonthFilter("");
                setPage(1);
              }}
              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={8} />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No settled invoices found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
                <tr>
                  <th className="py-3.5 px-4">Invoice No.</th>
                  <th className="py-3.5 px-4">Student Name &amp; ID</th>
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">Billing Month</th>
                  <th className="py-3.5 px-4">Amount Paid</th>
                  <th className="py-3.5 px-4">Method &amp; Date</th>
                  <th className="py-3.5 px-4">Issued By Administrator</th>
                  <th className="py-3.5 px-4 text-right">Invoice &amp; PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-extrabold text-[#1E3A8A]">
                      {inv.invoice_number || "Allocated"}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/admin/students/${encodeURIComponent(
                          inv.student_id
                        )}`}
                        className="font-bold text-slate-900 hover:text-[#2563EB] hover:underline"
                      >
                        {inv.student_name}
                      </Link>
                      <p className="font-mono text-[11px] text-slate-500">
                        {inv.student_id}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      {inv.course}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {inv.month_label || inv.month_year}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-emerald-700">
                      ₹{Number(inv.amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {inv.payment_mode} •{" "}
                      {inv.payment_date
                        ? String(inv.payment_date).slice(0, 10)
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">
                        {inv.generated_by_name || "Avijnan Purkait"}
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {inv.generated_by_admin_id || "SUPERADMIN"} •{" "}
                        {inv.generated_by_role || "SUPER ADMIN"}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <a
                        href={`/api/backend/v1/payments/${encodeURIComponent(
                          inv.id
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
                          inv.id
                        )}/receipt.pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800"
                      >
                        <Download className="h-3 w-3" />
                        <span>Download PDF</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 text-xs">
          <span className="text-slate-600">
            Page <strong>{meta.page}</strong> of{" "}
            <strong>{Math.max(1, meta.total_pages)}</strong> ({meta.total}{" "}
            invoices)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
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
    </div>
  );
}
