"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  Trash2,
  Calendar,
  Loader2,
  Banknote,
  CreditCard,
  Lock,
  Unlock,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/components/ui/toast";
import { CardSkeleton } from "@/components/ui/skeleton";

interface MonthlyBreakdownRow {
  month_year: string;
  month_label: string;
  payment_month: string;
  payment_month_num: string;
  payment_year: number;
  opening_balance: number;
  fee_collection: number;
  other_income: number;
  total_income: number;
  income: number;
  cash_income: number;
  online_income: number;
  total_expenses: number;
  expenses: number;
  net_cash_flow: number;
  closing_balance: number;
  balance: number;
  transaction_count: number;
}

interface YearlySummaryRow {
  year: number;
  label: string;
  opening_balance: number;
  fee_collection: number;
  other_income: number;
  total_income: number;
  cash_income: number;
  online_income: number;
  total_expenses: number;
  net_cash_flow: number;
  closing_balance: number;
  transaction_count: number;
}

interface CashFlowTransactionRow {
  serial_no: number;
  id: string;
  transaction_date: string;
  transaction_type: "FEE_COLLECTION" | "OTHER_INCOME" | "EXPENSE";
  description: string;
  student_name: string;
  student_id: string;
  course: string;
  payment_month: string;
  payment_month_num: string;
  payment_year: number;
  month_year: string;
  month_label: string;
  payment_mode: string;
  reference: string;
  invoice_number?: string | null;
  income_amount: number;
  expense_amount: number;
  net_cash_flow: number;
  running_balance: number;
  recorded_by: string;
}

interface CashFlowDashboard {
  cashflow_start_month: string;
  cashflow_start_label: string;
  view_mode: "LIFETIME" | "YEAR" | "MONTH";
  year: number;
  available_years: number[];
  active_month: string;
  active_month_label: string;
  target_date: string;
  opening_balance_dec_2026: number;
  computed_pre_dec_2026_balance: number;
  pre_dec_2026_fee_income: number;
  pre_dec_2026_other_income: number;
  pre_dec_2026_expenses: number;
  has_custom_opening_balance: boolean;
  opening_balance_notes: string;
  lifetime_fee_collection: number;
  lifetime_other_income: number;
  lifetime_total_income: number;
  lifetime_cash_income: number;
  lifetime_online_income: number;
  lifetime_total_expenses: number;
  lifetime_net_cash_flow: number;
  current_available_balance: number;
  total_income: number;
  total_expenses: number;
  total_balance: number;
  total_cash_received: number;
  total_online_received: number;
  daily: {
    date: string;
    income: number;
    expenses: number;
    balance: number;
  };
  monthly: {
    month_year: string;
    month_label: string;
    opening_balance: number;
    fee_collection: number;
    other_income: number;
    income: number;
    total_income: number;
    cash_received: number;
    online_received: number;
    expenses: number;
    total_expenses: number;
    net_cash_flow: number;
    closing_balance: number;
    balance: number;
  };
  yearly: {
    year: number;
    label: string;
    opening_balance: number;
    fee_collection: number;
    other_income: number;
    income: number;
    total_income: number;
    expenses: number;
    total_expenses: number;
    net_cash_flow: number;
    closing_balance: number;
    balance: number;
  };
  yearly_summaries: YearlySummaryRow[];
  monthly_breakdown: MonthlyBreakdownRow[];
  lifetime_monthly_breakdown: MonthlyBreakdownRow[];
  transactions: CashFlowTransactionRow[];
  total_transaction_count: number;
  filtered_transaction_count: number;
  expenses: Array<{
    id: string;
    description: string;
    category: string;
    amount: number;
    payment_mode: string;
    expense_date: string;
    recorded_by: string;
  }>;
  other_incomes: Array<{
    id: string;
    description: string;
    category: string;
    amount: number;
    payment_mode: string;
    income_date: string;
    month_year: string;
    reference: string;
    student_id?: string | null;
    recorded_by: string;
  }>;
}

const MONTHS_LIST = [
  { num: "01", name: "January" },
  { num: "02", name: "February" },
  { num: "03", name: "March" },
  { num: "04", name: "April" },
  { num: "05", name: "May" },
  { num: "06", name: "June" },
  { num: "07", name: "July" },
  { num: "08", name: "August" },
  { num: "09", name: "September" },
  { num: "10", name: "October" },
  { num: "11", name: "November" },
  { num: "12", name: "December" },
];

function formatINR(amount: number): string {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNeg ? "-₹" : "₹"}${formatted}`;
}

export default function CashFlowManagementPage() {
  const { user, role } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Super Admin password lock state
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [unlockPassword, setUnlockPassword] = useState<string>("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);

  // Lifetime Cash Flow filters (Starts December 2026 -> Lifetime)
  const [viewMode, setViewMode] = useState<"LIFETIME" | "YEAR" | "MONTH">("LIFETIME");
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonthNum, setSelectedMonthNum] = useState<string>("12");
  const [transactionType, setTransactionType] = useState<string>("ALL");
  const [paymentMode, setPaymentMode] = useState<string>("ALL");
  const [studentSearch, setStudentSearch] = useState<string>("");

  // Opening Balance Editor Modal State
  const [showOpeningModal, setShowOpeningModal] = useState<boolean>(false);
  const [customOpeningInput, setCustomOpeningInput] = useState<string>("");
  const [customOpeningNotes, setCustomOpeningNotes] = useState<string>("");
  const [isSavingOpening, setIsSavingOpening] = useState<boolean>(false);

  // Entry Form Tab: EXPENSE vs OTHER_INCOME
  const [entryFormTab, setEntryFormTab] = useState<"EXPENSE" | "OTHER_INCOME">("EXPENSE");

  // New Expense Form state (defaults to Dec 2026+)
  const [expDesc, setExpDesc] = useState("");
  const [expCategory, setExpCategory] = useState("INSTITUTE_EXPENSE");
  const [expAmount, setExpAmount] = useState("");
  const [expMode, setExpMode] = useState("CASH");
  const [expDate, setExpDate] = useState("2026-12-01");
  const [isAddingExpense, setIsAddingExpense] = useState(false);

  // New Other Income Form state
  const [incDesc, setIncDesc] = useState("");
  const [incCategory, setIncCategory] = useState("OTHER_INCOME");
  const [incAmount, setIncAmount] = useState("");
  const [incMode, setIncMode] = useState("CASH");
  const [incDate, setIncDate] = useState("2026-12-01");
  const [incReference, setIncReference] = useState("");
  const [incStudentId, setIncStudentId] = useState("");
  const [isAddingIncome, setIsAddingIncome] = useState(false);

  const effectiveMonthNum =
    selectedYear === 2026 ? "12" : selectedMonthNum === "ALL" ? "12" : selectedMonthNum;
  const activeMonth = `${selectedYear}-${effectiveMonthNum}`;

  const { data: cashflow, isLoading, refetch } = useQuery<CashFlowDashboard>({
    queryKey: [
      "admin",
      "cash-flow",
      viewMode,
      selectedYear,
      activeMonth,
      transactionType,
      paymentMode,
      studentSearch,
    ],
    queryFn: () =>
      api.get<CashFlowDashboard>("/v1/admin/cash-flow", {
        view_mode: viewMode,
        year: selectedYear,
        month: viewMode === "MONTH" ? activeMonth : undefined,
        transaction_type: transactionType,
        payment_mode: paymentMode,
        student_search: studentSearch.trim() || undefined,
      }),
    enabled: role === "SUPER_ADMIN" && isUnlocked,
  });

  if (role && role !== "SUPER_ADMIN") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-2">
        <p className="text-base font-extrabold text-red-800">
          403 Forbidden — Super Admin Access Only
        </p>
        <p className="text-xs text-red-600">
          The Institute Cash Flow &amp; Lifetime Financial Statement is strictly restricted to the Super Admin.
        </p>
      </div>
    );
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!unlockPassword.trim()) {
      setUnlockError("Please enter your Super Admin password to unlock the Cash Flow statement.");
      return;
    }
    setIsUnlocking(true);
    try {
      await api.post("/v1/admin/cash-flow/unlock", {
        password: unlockPassword.trim(),
      });
      setIsUnlocked(true);
      setUnlockPassword("");
      toast({
        type: "success",
        title: "Cash Flow Statement Unlocked",
        description: "Verified Super Admin credentials for Lifetime Cash Flow access.",
      });
    } catch (err) {
      setUnlockError(
        err instanceof Error
          ? err.message
          : "Invalid Super Admin password. Access denied."
      );
    } finally {
      setIsUnlocking(false);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1E3A8A] text-[#FBBF24] shadow-md">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                Super Admin Verification Required
              </span>
              <h1 className="font-display text-xl font-extrabold text-[#1E3A8A] mt-0.5">
                Lifetime Cash Flow Statement
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            This financial ledger starts from{" "}
            <strong className="text-slate-900">December 2026</strong> with the
            verified November 2026 closing balance and tracks all institute cash
            flows across 2027, 2028, and the lifetime of the institute. Enter
            your Super Admin password to continue.
          </p>

          {unlockError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {unlockError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                Super Admin Account
              </label>
              <input
                type="text"
                disabled
                value={user?.email || "rgycsm.kolkata@gmail.com"}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-600"
              />
            </div>

            <div>
              <label
                htmlFor="cashflow-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1"
              >
                Super Admin Password *
              </label>
              <input
                id="cashflow-password"
                type="password"
                required
                value={unlockPassword}
                onChange={(e) => setUnlockPassword(e.target.value)}
                placeholder="Enter Super Admin password"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#2563EB] focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={isUnlocking}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] disabled:opacity-60 px-5 py-3 text-xs font-extrabold text-white shadow-md cursor-pointer"
            >
              {isUnlocking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Unlock className="h-4 w-4 text-[#FBBF24]" />
              )}
              <span>
                {isUnlocking
                  ? "Verifying Super Admin Password..."
                  : "Unlock Lifetime Cash Flow Ledger"}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleSaveOpeningBalance = async (resetToAuto = false) => {
    setIsSavingOpening(true);
    try {
      const payload = resetToAuto
        ? { opening_balance: null, notes: "" }
        : {
            opening_balance: Number(customOpeningInput),
            notes: customOpeningNotes.trim(),
          };
      await api.put("/v1/admin/cash-flow/opening-balance", payload);
      toast({
        type: "success",
        title: resetToAuto
          ? "Opening Balance Reset to Verified Historical Balance"
          : "December 2026 Opening Balance Updated",
        description: resetToAuto
          ? "Using verified cumulative balance as of 30 November 2026."
          : `December 2026 Opening Balance set to ₹${Number(customOpeningInput).toLocaleString("en-IN")}.`,
      });
      setShowOpeningModal(false);
      queryClient.invalidateQueries({ queryKey: ["admin", "cash-flow"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Failed to Update Opening Balance",
        description:
          err instanceof Error ? err.message : "Could not update opening balance.",
      });
    } finally {
      setIsSavingOpening(false);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expDate < "2026-12-01") {
      toast({
        type: "error",
        title: "Invalid Expense Date",
        description: "Cash Flow statement starts from December 2026 (2026-12-01 onward).",
      });
      return;
    }
    setIsAddingExpense(true);
    try {
      await api.post("/v1/admin/cash-flow/expenses", {
        description: expDesc.trim(),
        category: expCategory,
        amount: Number(expAmount),
        payment_mode: expMode,
        expense_date: expDate,
      });
      toast({
        type: "success",
        title: "Expense Recorded",
        description: `Recorded ₹${expAmount} (${expDesc}) in Cash Flow ledger.`,
      });
      setExpDesc("");
      setExpAmount("");
      queryClient.invalidateQueries({ queryKey: ["admin", "cash-flow"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Could Not Add Expense",
        description:
          err instanceof Error ? err.message : "Failed to record expense.",
      });
    } finally {
      setIsAddingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      await api.delete(`/v1/admin/cash-flow/expenses/${expenseId}`);
      toast({
        type: "success",
        title: "Expense Removed",
        description: "Removed expense and recalculated running balance.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "cash-flow"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Delete Failed",
        description:
          err instanceof Error ? err.message : "Could not delete expense.",
      });
    }
  };

  const handleAddOtherIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (incDate < "2026-12-01") {
      toast({
        type: "error",
        title: "Invalid Income Date",
        description: "Cash Flow statement starts from December 2026 (2026-12-01 onward).",
      });
      return;
    }
    setIsAddingIncome(true);
    try {
      await api.post("/v1/admin/cash-flow/other-income", {
        description: incDesc.trim(),
        category: incCategory,
        amount: Number(incAmount),
        payment_mode: incMode,
        income_date: incDate,
        month_year: incDate.slice(0, 7),
        reference: incReference.trim() || undefined,
        student_id: incStudentId.trim() || undefined,
      });
      toast({
        type: "success",
        title: "Other Income Recorded",
        description: `Added ₹${incAmount} (${incDesc}) to Cash Flow statement.`,
      });
      setIncDesc("");
      setIncAmount("");
      setIncReference("");
      setIncStudentId("");
      queryClient.invalidateQueries({ queryKey: ["admin", "cash-flow"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Could Not Add Other Income",
        description:
          err instanceof Error ? err.message : "Failed to record other income.",
      });
    } finally {
      setIsAddingIncome(false);
    }
  };

  const handleDeleteOtherIncome = async (incomeId: string) => {
    try {
      await api.delete(`/v1/admin/cash-flow/other-income/${incomeId}`);
      toast({
        type: "success",
        title: "Other Income Removed",
        description: "Removed income entry and recalculated running balance.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "cash-flow"] });
    } catch (err) {
      toast({
        type: "error",
        title: "Delete Failed",
        description:
          err instanceof Error ? err.message : "Could not delete income record.",
      });
    }
  };

  const availableYears = cashflow?.available_years || [2026, 2027, 2028, 2029, 2030];
  if (!availableYears.includes(selectedYear)) {
    availableYears.push(selectedYear);
    availableYears.sort((a, b) => a - b);
  }

  return (
    <div className="space-y-6">
      {/* Top Banner: Lifetime Cash Flow Statement (From December 2026 Onward) */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-lg flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] text-slate-950 px-3 py-0.5 text-xs font-extrabold uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Super Admin Exclusive • Password Verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold text-blue-100">
              <Calendar className="h-3.5 w-3.5 text-[#FBBF24]" />
              Starts December 2026 → Lifetime of Institute
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            Institute Lifetime Cash Flow &amp; Running Balance Statement
          </h1>
          <p className="text-xs text-blue-100 max-w-3xl">
            Begins with the verified{" "}
            <strong className="text-white">December 2026 Opening Balance</strong>{" "}
            (available balance at the end of November 2026) and chains every
            verified fee collection, other income, and expense across December
            2026, 2027, 2028, and all future years.
          </p>
        </div>

        {/* Scope & Period Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Toggle: LIFETIME | YEAR | MONTH */}
          <div className="inline-flex rounded-xl bg-slate-950/40 p-1 border border-white/15">
            {(
              [
                { id: "LIFETIME", label: "Lifetime (Since Dec 2026)" },
                { id: "YEAR", label: "By Year" },
                { id: "MONTH", label: "By Month" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setViewMode(tab.id);
                  if (tab.id === "MONTH" && selectedYear === 2026) {
                    setSelectedMonthNum("12");
                  }
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  viewMode === tab.id
                    ? "bg-[#F59E0B] text-slate-950"
                    : "text-blue-100 hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dynamic Lifetime Year Selector (2026, 2027, 2028, 2029, ... + Future Year Stepper) */}
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
            <span className="text-xs font-bold text-[#FBBF24]">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => {
                const yr = Number(e.target.value);
                setSelectedYear(yr);
                if (yr === 2026) {
                  setSelectedMonthNum("12");
                }
              }}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr} className="text-slate-900">
                  {yr === 2026 ? "2026 (From Dec)" : yr}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSelectedYear((prev) => prev + 1)}
              title="Advance to next future year"
              className="rounded bg-white/15 hover:bg-white/25 px-1.5 py-0.5 text-[10px] font-extrabold text-[#FBBF24] cursor-pointer"
            >
              +Yr
            </button>
          </div>

          {/* Month Selector (For 2026 only December is in scope; for 2027+ all 12 months) */}
          <div className="flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3 py-1.5">
            <span className="text-xs font-bold text-[#FBBF24]">Month:</span>
            <select
              value={effectiveMonthNum}
              onChange={(e) => {
                setSelectedMonthNum(e.target.value);
                setViewMode("MONTH");
              }}
              className="bg-transparent text-xs font-extrabold text-white focus:outline-hidden cursor-pointer"
            >
              {(selectedYear === 2026
                ? MONTHS_LIST.filter((m) => m.num === "12")
                : MONTHS_LIST
              ).map((m) => (
                <option key={m.num} value={m.num} className="text-slate-900">
                  {m.name} {selectedYear}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIsUnlocked(false)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-red-500/80 border border-white/20 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {isLoading || !cashflow ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <>
          {/* =================================================================
              1. LIFETIME FINANCIAL SUMMARY CARDS (SINCE DECEMBER 2026)
             ================================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Card 1: Opening Balance for December 2026 */}
            <div className="rounded-2xl border border-amber-300 bg-amber-50/40 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                    Dec 2026 Opening Balance
                  </span>
                  <Wallet className="h-4 w-4 text-amber-700 shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-slate-900 tabular-nums">
                  {formatINR(cashflow.opening_balance_dec_2026)}
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Verified balance at end of Nov 2026
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-amber-200/80 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-amber-900">
                  {cashflow.has_custom_opening_balance
                    ? "Custom Verified Balance"
                    : "Auto-Verified (≤ Nov 2026)"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCustomOpeningInput(
                      String(cashflow.opening_balance_dec_2026)
                    );
                    setCustomOpeningNotes(cashflow.opening_balance_notes || "");
                    setShowOpeningModal(true);
                  }}
                  className="text-[11px] font-extrabold text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  Configure
                </button>
              </div>
            </div>

            {/* Card 2: Total Income Since December 2026 */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Total Income (Since Dec 2026)
                  </span>
                  <TrendingUp className="h-4 w-4 text-emerald-600 shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-emerald-700 tabular-nums">
                  {formatINR(cashflow.lifetime_total_income)}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Fees: {formatINR(cashflow.lifetime_fee_collection)} • Other:{" "}
                  {formatINR(cashflow.lifetime_other_income)}
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Banknote className="h-3 w-3 text-emerald-600" />
                  Cash: {formatINR(cashflow.lifetime_cash_income)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="h-3 w-3 text-[#2563EB]" />
                  Online: {formatINR(cashflow.lifetime_online_income)}
                </span>
              </div>
            </div>

            {/* Card 3: Total Expenses Since December 2026 */}
            <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                    Total Expenses (Since Dec 2026)
                  </span>
                  <TrendingDown className="h-4 w-4 text-rose-600 shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-rose-700 tabular-nums">
                  {formatINR(cashflow.lifetime_total_expenses)}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {cashflow.expenses.length} recorded expense entries
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-rose-700 font-semibold">
                Deducted from running balance
              </div>
            </div>

            {/* Card 4: Total Net Cash Flow Since December 2026 */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/30 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    Net Cash Flow (Since Dec 2026)
                  </span>
                  {cashflow.lifetime_net_cash_flow >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-rose-600 shrink-0" />
                  )}
                </div>
                <p
                  className={`mt-2 text-2xl font-black tabular-nums ${
                    cashflow.lifetime_net_cash_flow >= 0
                      ? "text-[#1E3A8A]"
                      : "text-rose-700"
                  }`}
                >
                  {formatINR(cashflow.lifetime_net_cash_flow)}
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Total Income − Total Expenses (≥ Dec 2026)
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-blue-200/60 text-[11px] text-slate-600">
                {cashflow.total_transaction_count} verified transactions
              </div>
            </div>

            {/* Card 5: Current Available Balance */}
            <div className="rounded-2xl bg-[#1E3A8A] p-5 text-white shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FBBF24]">
                    Current Available Balance
                  </span>
                  <Wallet className="h-4 w-4 text-[#FBBF24] shrink-0" />
                </div>
                <p className="mt-2 text-2xl font-black text-white tabular-nums">
                  {formatINR(cashflow.current_available_balance)}
                </p>
                <p className="mt-1 text-[11px] text-blue-200">
                  Dec 2026 Opening + Lifetime Net Cash Flow
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-white/15 text-[11px] text-[#FBBF24] font-bold">
                Live Institute Treasury Balance
              </div>
            </div>
          </div>

          {/* Opening Balance Configuration Modal */}
          {showOpeningModal && (
            <div className="rounded-2xl border-2 border-[#1E3A8A] bg-white p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-[#1E3A8A]">
                    Configure December 2026 Opening Balance (End of November 2026)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Auto-computed pre-December 2026 historical balance (up to 30 Nov 2026):{" "}
                    <strong className="text-slate-900">
                      {formatINR(cashflow.computed_pre_dec_2026_balance)}
                    </strong>{" "}
                    (Historical Fee Collections:{" "}
                    {formatINR(cashflow.pre_dec_2026_fee_income)} − Historical
                    Expenses: {formatINR(cashflow.pre_dec_2026_expenses)}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOpeningModal(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Verified December 2026 Opening Balance (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={customOpeningInput}
                    onChange={(e) => setCustomOpeningInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Verification / Audit Note
                  </label>
                  <input
                    type="text"
                    value={customOpeningNotes}
                    onChange={(e) => setCustomOpeningNotes(e.target.value)}
                    placeholder="e.g. Verified closing balance as of 30 Nov 2026"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isSavingOpening}
                  onClick={() => handleSaveOpeningBalance(false)}
                  className="rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                >
                  Save Opening Balance
                </button>
                <button
                  type="button"
                  disabled={isSavingOpening}
                  onClick={() => handleSaveOpeningBalance(true)}
                  className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Reset to Auto-Computed Nov 2026 Balance (
                  {formatINR(cashflow.computed_pre_dec_2026_balance)})
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              2. SELECTED MONTH CASH FLOW SUMMARY STRIP (SECTION 3.5)
             ================================================================= */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Selected Month Breakdown ({cashflow.monthly.month_label})
                </span>
                <h2 className="text-base font-extrabold text-slate-900">
                  {cashflow.monthly.month_label} — Opening to Closing Balance
                  Reconciliation
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Closing Balance = Opening Balance + (Fee Collection + Other Income − Total Expenses)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase">
                  1. Opening Balance
                </p>
                <p className="mt-1 text-base font-black text-slate-900 tabular-nums">
                  {formatINR(cashflow.monthly.opening_balance)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <p className="text-[11px] font-bold text-emerald-800 uppercase">
                  2. Total Fee Collection
                </p>
                <p className="mt-1 text-base font-black text-emerald-700 tabular-nums">
                  +{formatINR(cashflow.monthly.fee_collection)}
                </p>
              </div>

              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
                <p className="text-[11px] font-bold text-teal-800 uppercase">
                  3. Total Other Income
                </p>
                <p className="mt-1 text-base font-black text-teal-700 tabular-nums">
                  +{formatINR(cashflow.monthly.other_income)}
                </p>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
                <p className="text-[11px] font-bold text-rose-800 uppercase">
                  4. Total Expenses
                </p>
                <p className="mt-1 text-base font-black text-rose-700 tabular-nums">
                  -{formatINR(cashflow.monthly.total_expenses)}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
                <p className="text-[11px] font-bold text-[#1E3A8A] uppercase">
                  5. Net Monthly Cash Flow
                </p>
                <p
                  className={`mt-1 text-base font-black tabular-nums ${
                    cashflow.monthly.net_cash_flow >= 0
                      ? "text-[#1E3A8A]"
                      : "text-rose-700"
                  }`}
                >
                  {formatINR(cashflow.monthly.net_cash_flow)}
                </p>
              </div>

              <div className="rounded-xl bg-[#1E3A8A] p-3.5 text-white">
                <p className="text-[11px] font-bold text-[#FBBF24] uppercase">
                  6. Closing Balance
                </p>
                <p className="mt-1 text-base font-black text-white tabular-nums">
                  {formatINR(cashflow.monthly.closing_balance)}
                </p>
              </div>
            </div>
          </div>

          {/* =================================================================
              3. YEAR-WISE FINANCIAL SUMMARY (DEC 2026 -> 2027 -> 2028 -> LIFETIME)
             ================================================================= */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Year-Wise Lifetime Financial Summary (Starting December 2026)
                </h2>
                <p className="text-xs text-slate-500">
                  Click any year row to inspect its monthly breakdown and transactions. Continues indefinitely across future years.
                </p>
              </div>
              <span className="text-xs font-bold text-[#1E3A8A]">
                {cashflow.yearly_summaries.length} Active / Projected Years
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-600">
                    <th className="py-3 px-4">Year / Period</th>
                    <th className="py-3 px-4 text-right">Opening Balance</th>
                    <th className="py-3 px-4 text-right">Fee Collection</th>
                    <th className="py-3 px-4 text-right">Other Income</th>
                    <th className="py-3 px-4 text-right">Total Income</th>
                    <th className="py-3 px-4 text-right">Total Expenses</th>
                    <th className="py-3 px-4 text-right">Net Cash Flow</th>
                    <th className="py-3 px-4 text-right">Closing Balance</th>
                    <th className="py-3 px-4 text-center">Transactions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {cashflow.yearly_summaries.map((yr) => {
                    const isSelected = yr.year === selectedYear && viewMode === "YEAR";
                    return (
                      <tr
                        key={yr.year}
                        onClick={() => {
                          setSelectedYear(yr.year);
                          setViewMode("YEAR");
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-blue-50/80 font-bold"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-3 px-4 font-extrabold text-[#1E3A8A]">
                          {yr.label}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-700">
                          {formatINR(yr.opening_balance)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                          {formatINR(yr.fee_collection)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-teal-700">
                          {formatINR(yr.other_income)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                          {formatINR(yr.total_income)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-rose-700">
                          {formatINR(yr.total_expenses)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono font-extrabold ${
                            yr.net_cash_flow >= 0
                              ? "text-[#1E3A8A]"
                              : "text-rose-700"
                          }`}
                        >
                          {formatINR(yr.net_cash_flow)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-slate-900">
                          {formatINR(yr.closing_balance)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                            {yr.transaction_count}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* =================================================================
              4. MONTHLY CASH FLOW BREAKDOWN + RECORD EXPENSE / OTHER INCOME
             ================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Monthly Cash Flow Breakdown Table (Starting Dec 2026) */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Monthly Cash Flow Breakdown{" "}
                    {viewMode === "LIFETIME"
                      ? "(From December 2026 Onward)"
                      : viewMode === "YEAR"
                      ? `(${selectedYear === 2026 ? "December 2026" : selectedYear})`
                      : `(${cashflow.monthly.month_label})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each month’s Closing Balance automatically becomes the next month’s Opening Balance.
                  </p>
                </div>
                {viewMode !== "LIFETIME" && (
                  <button
                    type="button"
                    onClick={() => setViewMode("LIFETIME")}
                    className="text-xs font-extrabold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Show All Lifetime Months
                  </button>
                )}
              </div>

              <div className="overflow-x-auto max-h-[520px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-600">
                      <th className="py-3 px-3.5">Month &amp; Year</th>
                      <th className="py-3 px-3.5 text-right">Opening Balance</th>
                      <th className="py-3 px-3.5 text-right">Fee Collection</th>
                      <th className="py-3 px-3.5 text-right">Other Income</th>
                      <th className="py-3 px-3.5 text-right">Total Expenses</th>
                      <th className="py-3 px-3.5 text-right">Net Cash Flow</th>
                      <th className="py-3 px-3.5 text-right">Closing Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {cashflow.monthly_breakdown.map((m) => {
                      const isCurrent = m.month_year === cashflow.active_month;
                      return (
                        <tr
                          key={m.month_year}
                          onClick={() => {
                            const [yrStr, mnStr] = m.month_year.split("-");
                            setSelectedYear(Number(yrStr));
                            setSelectedMonthNum(mnStr);
                            setViewMode("MONTH");
                          }}
                          className={`cursor-pointer transition-colors ${
                            isCurrent
                              ? "bg-blue-50/70 font-bold"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="py-3 px-3.5 font-bold text-slate-900 whitespace-nowrap">
                            {m.month_label}
                            {m.month_year === "2026-12" && (
                              <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                                START
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono text-slate-600 whitespace-nowrap">
                            {formatINR(m.opening_balance)}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {formatINR(m.fee_collection)}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono text-teal-700 whitespace-nowrap">
                            {formatINR(m.other_income)}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                            {formatINR(m.total_expenses)}
                          </td>
                          <td
                            className={`py-3 px-3.5 text-right font-mono font-extrabold whitespace-nowrap ${
                              m.net_cash_flow >= 0
                                ? "text-[#1E3A8A]"
                                : "text-rose-700"
                            }`}
                          >
                            {formatINR(m.net_cash_flow)}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                            {formatINR(m.closing_balance)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Record Institute Expense OR Record Other Income */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 border border-slate-200 gap-1">
                <button
                  type="button"
                  onClick={() => setEntryFormTab("EXPENSE")}
                  className={`rounded-lg py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    entryFormTab === "EXPENSE"
                      ? "bg-rose-600 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Record Expense
                </button>
                <button
                  type="button"
                  onClick={() => setEntryFormTab("OTHER_INCOME")}
                  className={`rounded-lg py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    entryFormTab === "OTHER_INCOME"
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Record Other Income
                </button>
              </div>

              {entryFormTab === "EXPENSE" ? (
                <>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Record Institute Expense
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Log electricity, lab maintenance, faculty remuneration, or supplies (≥ Dec 2026).
                    </p>
                  </div>

                  <form onSubmit={handleAddExpense} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Expense Description *
                      </label>
                      <input
                        type="text"
                        required
                        value={expDesc}
                        onChange={(e) => setExpDesc(e.target.value)}
                        placeholder="e.g. Computer Lab UPS & Electricity Bill"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Amount (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          step="0.01"
                          value={expAmount}
                          onChange={(e) => setExpAmount(e.target.value)}
                          placeholder="e.g. 2500"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Expense Date *
                        </label>
                        <input
                          type="date"
                          required
                          min="2026-12-01"
                          value={expDate}
                          onChange={(e) => setExpDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Category
                        </label>
                        <select
                          value={expCategory}
                          onChange={(e) => setExpCategory(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                        >
                          <option value="INSTITUTE_EXPENSE">General Expense</option>
                          <option value="ELECTRICITY_INTERNET">Electricity &amp; Internet</option>
                          <option value="LAB_MAINTENANCE">Computer Lab Maintenance</option>
                          <option value="STAFF_SALARY">Faculty / Staff Salary</option>
                          <option value="RGYCSM_EXAM_FEES">RGYCSM Registration / Exam</option>
                          <option value="STATIONERY_PRINTING">Stationery &amp; Printing</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Payment Method
                        </label>
                        <select
                          value={expMode}
                          onChange={(e) => setExpMode(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                        >
                          <option value="CASH">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="BANK_TRANSFER">Bank Transfer</option>
                          <option value="ONLINE">Online</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isAddingExpense}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm cursor-pointer"
                    >
                      {isAddingExpense ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      <span>Record Expense in Cash Flow</span>
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Record Other Institutional Income
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Log prospectus fees, certificate verification fees, or workshop income (≥ Dec 2026).
                    </p>
                  </div>

                  <form onSubmit={handleAddOtherIncome} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Income Description *
                      </label>
                      <input
                        type="text"
                        required
                        value={incDesc}
                        onChange={(e) => setIncDesc(e.target.value)}
                        placeholder="e.g. Prospectus & Examination Form Fee"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Amount (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          step="0.01"
                          value={incAmount}
                          onChange={(e) => setIncAmount(e.target.value)}
                          placeholder="e.g. 500"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Transaction Date *
                        </label>
                        <input
                          type="date"
                          required
                          min="2026-12-01"
                          value={incDate}
                          onChange={(e) => setIncDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Payment Method
                        </label>
                        <select
                          value={incMode}
                          onChange={(e) => setIncMode(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                        >
                          <option value="CASH">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="RAZORPAY">Online / Razorpay</option>
                          <option value="BANK_TRANSFER">Bank Transfer</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Reference / Receipt #
                        </label>
                        <input
                          type="text"
                          value={incReference}
                          onChange={(e) => setIncReference(e.target.value)}
                          placeholder="Optional receipt ID"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isAddingIncome}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm cursor-pointer"
                    >
                      {isAddingIncome ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      <span>Record Other Income in Cash Flow</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* =================================================================
              5. COMPLETE LIFETIME TRANSACTION HISTORY STATEMENT WITH RUNNING BALANCE
             ================================================================= */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Complete Cash Flow Statement &amp; Running Balance Ledger (Since December 2026)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showing {cashflow.transactions.length} of{" "}
                    {cashflow.filtered_transaction_count} matching transactions
                    (Total since Dec 2026: {cashflow.total_transaction_count}).
                    Running balance starts from Dec 2026 Opening Balance (
                    {formatINR(cashflow.opening_balance_dec_2026)}).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("LIFETIME");
                    setTransactionType("ALL");
                    setPaymentMode("ALL");
                    setStudentSearch("");
                    refetch();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer self-start"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>

              {/* Filter Bar: Student/ID Search, Transaction Type, Payment Method, Scope */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Filter by Student Name, ID, or Receipt..."
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs font-medium text-slate-900"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="ALL">All Transaction Types</option>
                    <option value="FEE_COLLECTION">Student Fee Collections</option>
                    <option value="OTHER_INCOME">Other Institutional Income</option>
                    <option value="EXPENSE">Institute Expenses</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="ALL">All Payment Methods</option>
                    <option value="CASH">Cash Payments</option>
                    <option value="ONLINE">All Online / Digital (Razorpay/UPI/Bank)</option>
                    <option value="RAZORPAY">Razorpay Online</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <select
                    value={viewMode}
                    onChange={(e) =>
                      setViewMode(
                        e.target.value as "LIFETIME" | "YEAR" | "MONTH"
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="LIFETIME">
                      All Periods Since December 2026 (Lifetime)
                    </option>
                    <option value="YEAR">
                      Selected Year ({selectedYear === 2026 ? "Dec 2026" : selectedYear})
                    </option>
                    <option value="MONTH">
                      Selected Month ({cashflow.monthly.month_label})
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {cashflow.transactions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No transactions match the selected filters from December 2026 onward.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[640px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-600">
                      <th className="py-3 px-3.5">Date</th>
                      <th className="py-3 px-3.5">
                        Student Name / Transaction Description
                      </th>
                      <th className="py-3 px-3.5">Student ID</th>
                      <th className="py-3 px-3.5">Payment Month</th>
                      <th className="py-3 px-3.5">Year</th>
                      <th className="py-3 px-3.5">Method</th>
                      <th className="py-3 px-3.5">Reference / Receipt</th>
                      <th className="py-3 px-3.5 text-right">Income</th>
                      <th className="py-3 px-3.5 text-right">Expense</th>
                      <th className="py-3 px-3.5 text-right">Net Effect</th>
                      <th className="py-3 px-3.5 text-right">Running Balance</th>
                      <th className="py-3 px-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {cashflow.transactions.map((tx) => {
                      const isExpense = tx.transaction_type === "EXPENSE";
                      const isOtherInc = tx.transaction_type === "OTHER_INCOME";
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3.5 font-mono text-slate-600 whitespace-nowrap">
                            {tx.transaction_date}
                          </td>
                          <td className="py-3 px-3.5">
                            <p className="font-bold text-slate-900">
                              {tx.student_name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {tx.description}
                            </p>
                          </td>
                          <td className="py-3 px-3.5 font-mono font-bold text-[#1E3A8A] whitespace-nowrap">
                            {tx.student_id || "—"}
                          </td>
                          <td className="py-3 px-3.5 text-slate-700 whitespace-nowrap">
                            {tx.payment_month}
                          </td>
                          <td className="py-3 px-3.5 font-mono font-bold text-slate-700 whitespace-nowrap">
                            {tx.payment_year}
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                tx.payment_mode === "CASH"
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-blue-100 text-blue-900"
                              }`}
                            >
                              {tx.payment_mode}
                            </span>
                          </td>
                          <td className="py-3 px-3.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                            {tx.reference}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                            {tx.income_amount > 0
                              ? `+${formatINR(tx.income_amount)}`
                              : "—"}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                            {tx.expense_amount > 0
                              ? `-${formatINR(tx.expense_amount)}`
                              : "—"}
                          </td>
                          <td
                            className={`py-3 px-3.5 text-right font-mono font-extrabold whitespace-nowrap ${
                              tx.net_cash_flow >= 0
                                ? "text-emerald-700"
                                : "text-rose-700"
                            }`}
                          >
                            {tx.net_cash_flow >= 0
                              ? `+${formatINR(tx.net_cash_flow)}`
                              : formatINR(tx.net_cash_flow)}
                          </td>
                          <td className="py-3 px-3.5 text-right font-mono font-black text-slate-900 whitespace-nowrap">
                            {formatINR(tx.running_balance)}
                          </td>
                          <td className="py-3 px-3.5 text-right whitespace-nowrap">
                            {isExpense ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteExpense(tx.id)}
                                title="Delete expense entry"
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            ) : isOtherInc ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteOtherIncome(tx.id)}
                                title="Delete other income entry"
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            ) : (
                              <span className="text-[10px] font-semibold text-slate-400">
                                Verified Fee
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Base Row: Opening Balance for December 2026 */}
                    <tr className="bg-amber-50/70 font-bold">
                      <td className="py-3 px-3.5 font-mono text-amber-950 whitespace-nowrap">
                        2026-12-01
                      </td>
                      <td className="py-3 px-3.5 text-amber-950" colSpan={5}>
                        Opening Balance for December 2026 (Verified Balance at End of November 2026)
                      </td>
                      <td className="py-3 px-3.5 font-mono text-[11px] text-amber-900">
                        OPENING-DEC-2026
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono text-amber-900">
                        —
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono text-amber-900">
                        —
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono text-amber-900">
                        —
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono font-black text-amber-950 whitespace-nowrap">
                        {formatINR(cashflow.opening_balance_dec_2026)}
                      </td>
                      <td className="py-3 px-3.5 text-right text-[10px] text-amber-800">
                        Baseline
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
