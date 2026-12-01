import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats integer paise into INR currency string: e.g. 150000 -> ₹1,500.00 */
export function formatCurrency(paise: number | null | undefined): string {
  if (paise === null || paise === undefined || isNaN(paise)) return "₹0.00";
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

/** Formats an ISO date string (YYYY-MM-DD or full timestamp) to local readable date */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
}

/** Formats an ISO timestamp to local readable date and time */
export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return dateStr;
  }
}

/** Capitalise words or clean enum keys: e.g. "PARTIALLY_PAID" -> "Partially Paid" */
export function formatStatus(status: string | null | undefined): string {
  if (!status) return "—";
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Returns the active billing period in Asia/Kolkata starting from December 2026 ("2026-12").
 * Automatically advances month-by-month as real calendar time progresses into 2027 and beyond.
 */
export function getDefaultActiveBillingPeriod(): {
  year: number;
  yearStr: string;
  monthNum: string;
  monthYear: string;
  monthLabel: string;
  todayIso: string;
  availableYears: number[];
  availableYearStrings: string[];
} {
  let y = 2026;
  let m = 12;
  let d = 1;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const yPart = Number(parts.find((p) => p.type === "year")?.value ?? "2026");
    const mPart = Number(parts.find((p) => p.type === "month")?.value ?? "12");
    const dPart = Number(parts.find((p) => p.type === "day")?.value ?? "1");
    if (yPart > 2026 || (yPart === 2026 && mPart >= 12)) {
      y = yPart;
      m = mPart;
      d = dPart;
    }
  } catch {
    // Fallback to Dec 2026 baseline
  }
  const monthNum = String(m).padStart(2, "0");
  const dayNum = String(d).padStart(2, "0");
  const yearStr = String(y);
  const monthYear = `${yearStr}-${monthNum}`;
  const monthLabel = `${MONTH_NAMES[m - 1] ?? "December"} ${yearStr}`;
  const todayIso = `${yearStr}-${monthNum}-${dayNum}`;

  const endYear = Math.max(y + 1, 2028);
  const availableYears: number[] = [];
  for (let yr = 2026; yr <= endYear; yr += 1) {
    availableYears.push(yr);
  }

  return {
    year: y,
    yearStr,
    monthNum,
    monthYear,
    monthLabel,
    todayIso,
    availableYears,
    availableYearStrings: availableYears.map(String),
  };
}
