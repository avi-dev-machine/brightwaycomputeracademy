"""Admin Master Analytics Dashboard & 12-Month Fee Status Ledger Matrix Service.

Implements Section 4 & Section 9 of `edit.md`:
- Supports all 5 monthly fee statuses:
  `PAID`, `UNPAID`, `ABSENT FOR MONTH`, `PARTIALLY PAID`, `PENDING CONFIRMATION`
- Treats `ABSENT FOR MONTH` as a fee exemption (excluded from UNPAID fee tracking and excluded from PAID revenue).
- Returns central dashboard KPIs:
  Total enrolled students, Total fees collected, Total unpaid fees, Total paid invoices,
  Total outstanding balance, Total monthly absences, Monthly collection statistics, Recent payment activity.
"""

import re
from datetime import UTC, datetime, timedelta, timezone
from decimal import Decimal
from typing import Any

from pymongo import ASCENDING

from app.core.constants import MONTH_NAMES, format_month_label, get_active_month
from app.core.passwords import generate_student_passcode

IST_TZ = timezone(timedelta(hours=5, minutes=30))


def _normalize_payment_mode_bucket(raw_mode: Any) -> str:
    m_up = str(raw_mode or "CASH").strip().upper()
    if "RAZORPAY" in m_up or m_up == "ONLINE":
        return "RAZORPAY"
    if any(
        tok in m_up
        for tok in ("UPI", "GPAY", "PHONEPE", "PAYTM", "QR", "BANK", "NEFT", "IMPS")
    ):
        return "UPI"
    return "CASH"


def _to_ist_date_str(raw_dt: Any) -> str:
    if isinstance(raw_dt, datetime):
        dt = raw_dt if raw_dt.tzinfo is not None else raw_dt.replace(tzinfo=UTC)
        return dt.astimezone(IST_TZ).strftime("%Y-%m-%d")
    s = str(raw_dt or "").strip()
    if not s:
        return ""
    if len(s) == 10 and s[4] == "-" and s[7] == "-":
        return s
    try:
        parsed = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=UTC)
        return parsed.astimezone(IST_TZ).strftime("%Y-%m-%d")
    except ValueError:
        return s[:10]


def _format_ist_date_label(date_str: str) -> str:
    try:
        dt = datetime.strptime(date_str[:10], "%Y-%m-%d")
        return dt.strftime("%d %b %Y")
    except ValueError:
        return date_str


class ReportService:
    def __init__(self, conn: Any) -> None:
        self._db = conn

    def get_daily_summary(self, *, include_history: bool = False) -> dict[str, Any]:
        """Compute strict IST (Asia/Kolkata) daily collection breakdown (Cash, UPI, Razorpay)
        with automatic midnight reset (never deletes historical records) and persist
        date-wise summaries into `daily_collection_logs`.
        """
        now_ist = datetime.now(tz=IST_TZ)
        today_ist = now_ist.strftime("%Y-%m-%d")

        by_date: dict[str, dict[str, Any]] = {}
        seen_ids: set[str] = set()

        for fp_doc in self._db["fee_payments"].find(
            {"status": {"$in": ["PAID", "PARTIALLY PAID"]}},
            {
                "id": 1,
                "student_id": 1,
                "student_name": 1,
                "course": 1,
                "month_year": 1,
                "invoice_number": 1,
                "status": 1,
                "amount": 1,
                "payment_mode": 1,
                "payment_date": 1,
                "invoice_date": 1,
                "generated_by_name": 1,
                "_id": 0,
            },
        ):
            fp_id = str(fp_doc.get("id") or "")
            if fp_id and fp_id in seen_ids:
                continue
            if fp_id:
                seen_ids.add(fp_id)

            amt_dec = Decimal(str(fp_doc.get("amount", 0))).quantize(Decimal("0.01"))
            if amt_dec <= Decimal("0.00"):
                continue

            mode_bucket = _normalize_payment_mode_bucket(fp_doc.get("payment_mode"))
            if mode_bucket == "RAZORPAY" and str(fp_doc.get("status", "")).upper() != "PAID":
                continue

            date_key = _to_ist_date_str(
                fp_doc.get("payment_date") or fp_doc.get("invoice_date")
            )
            if not date_key:
                continue

            bucket = by_date.setdefault(
                date_key,
                {
                    "date": date_key,
                    "date_label": _format_ist_date_label(date_key),
                    "total_amount": Decimal("0.00"),
                    "cash_amount": Decimal("0.00"),
                    "cash_count": 0,
                    "upi_amount": Decimal("0.00"),
                    "upi_count": 0,
                    "razorpay_amount": Decimal("0.00"),
                    "razorpay_count": 0,
                    "total_count": 0,
                    "transactions": [],
                },
            )
            bucket["total_amount"] += amt_dec
            bucket["total_count"] += 1
            if mode_bucket == "CASH":
                bucket["cash_amount"] += amt_dec
                bucket["cash_count"] += 1
            elif mode_bucket == "UPI":
                bucket["upi_amount"] += amt_dec
                bucket["upi_count"] += 1
            else:
                bucket["razorpay_amount"] += amt_dec
                bucket["razorpay_count"] += 1

            bucket["transactions"].append(
                {
                    "id": fp_id,
                    "student_id": fp_doc.get("student_id") or "",
                    "student_name": fp_doc.get("student_name") or "Student",
                    "course": fp_doc.get("course") or "",
                    "month_year": fp_doc.get("month_year") or "",
                    "invoice_number": fp_doc.get("invoice_number") or "",
                    "amount": float(amt_dec),
                    "payment_mode": str(fp_doc.get("payment_mode") or "CASH").upper(),
                    "mode_bucket": mode_bucket,
                    "generated_by_name": fp_doc.get("generated_by_name") or "Admin",
                    "payment_date": str(fp_doc.get("payment_date") or ""),
                }
            )

        # Persist/upsert daily totals into `daily_collection_logs` table/collection
        now_iso = datetime.now(tz=UTC).isoformat()
        formatted_history: list[dict[str, Any]] = []
        for date_key in sorted(by_date.keys(), reverse=True):
            row = by_date[date_key]
            summary_doc = {
                "id": date_key,
                "date": date_key,
                "date_label": row["date_label"],
                "total_amount": float(row["total_amount"]),
                "cash_amount": float(row["cash_amount"]),
                "cash_count": row["cash_count"],
                "upi_amount": float(row["upi_amount"]),
                "upi_count": row["upi_count"],
                "razorpay_amount": float(row["razorpay_amount"]),
                "razorpay_count": row["razorpay_count"],
                "total_count": row["total_count"],
                "updated_at": now_iso,
            }
            try:
                self._db["daily_collection_logs"].update_one(
                    {"id": date_key},
                    {"$set": summary_doc},
                    upsert=True,
                )
            except Exception:
                pass

            formatted_history.append(
                {
                    **summary_doc,
                    "transactions": row["transactions"],
                }
            )

        today_bucket = by_date.get(today_ist)
        today_payload = {
            "date": today_ist,
            "date_label": _format_ist_date_label(today_ist),
            "timezone": "Asia/Kolkata",
            "total_today": float(today_bucket["total_amount"]) if today_bucket else 0.0,
            "cash_today": float(today_bucket["cash_amount"]) if today_bucket else 0.0,
            "cash_today_count": today_bucket["cash_count"] if today_bucket else 0,
            "upi_today": float(today_bucket["upi_amount"]) if today_bucket else 0.0,
            "upi_today_count": today_bucket["upi_count"] if today_bucket else 0,
            "razorpay_today": float(today_bucket["razorpay_amount"]) if today_bucket else 0.0,
            "razorpay_today_count": today_bucket["razorpay_count"] if today_bucket else 0,
            "total_today_count": today_bucket["total_count"] if today_bucket else 0,
            "today_transactions": today_bucket["transactions"] if today_bucket else [],
        }

        result: dict[str, Any] = {"today": today_payload}
        if include_history:
            result["daily_history"] = formatted_history
        return result

    def dashboard(
        self,
        *,
        month_year: str | None = None,
        year: int | None = None,
        batch: str | None = None,
        active_status: str | None = None,
    ) -> dict[str, Any]:
        resolved_month = get_active_month(month_year)
        if year is not None and not month_year:
            m_part = resolved_month.split("-")[1] if "-" in resolved_month else "12"
            resolved_month = f"{year}-{m_part}"

        selected_course = (
            batch.strip()
            if (batch and batch.strip() and batch.strip().upper() != "ALL")
            else None
        )
        status_mode = (active_status or "ALL").strip().upper()

        all_students = list(
            self._db["students"].find(
                {},
                {
                    "id": 1,
                    "student_id": 1,
                    "course": 1,
                    "batch": 1,
                    "monthly_fee": 1,
                    "active": 1,
                    "status": 1,
                    "_id": 0,
                },
            )
        )

        active_fps_by_key: dict[str, dict[str, Any]] = {}
        active_fps_by_code: dict[str, dict[str, Any]] = {}
        for fp in self._db["fee_payments"].find(
            {"month_year": resolved_month},
            {
                "student_key": 1,
                "student_id": 1,
                "amount": 1,
                "status": 1,
                "invoice_number": 1,
                "_id": 0,
            },
        ):
            if fp.get("student_key"):
                active_fps_by_key[fp["student_key"]] = fp
            if fp.get("student_id"):
                active_fps_by_code[fp["student_id"]] = fp

        course_stats: dict[str, dict[str, Any]] = {
            "CERT": {
                "batch": "CERT",
                "course": "CERT",
                "student_count": 0,
                "paid_count": 0,
                "unpaid_count": 0,
                "absent_count": 0,
                "collected_amount": Decimal("0.00"),
                "pending_amount": Decimal("0.00"),
            },
            "NON-CERT": {
                "batch": "NON-CERT",
                "course": "NON-CERT",
                "student_count": 0,
                "paid_count": 0,
                "unpaid_count": 0,
                "absent_count": 0,
                "collected_amount": Decimal("0.00"),
                "pending_amount": Decimal("0.00"),
            },
        }
        total_students = 0
        active_students_count = 0
        inactive_students_count = 0
        assigned_id_count = 0
        missing_id_count = 0
        paid_students_count = 0
        unpaid_students_count = 0
        absent_students_count = 0
        exempted_fee_amount = Decimal("0.00")
        monthly_collected = Decimal("0.00")
        monthly_pending = Decimal("0.00")

        for s in all_students:
            s_uuid = str(s["id"])
            code = s.get("student_id") or ""
            raw_cat = (s.get("batch") or s.get("course") or "CERT").strip().upper()
            c_name = "NON-CERT" if "NON" in raw_cat else "CERT"
            is_active = (
                bool(s["active"])
                if "active" in s and s["active"] is not None
                else (str(s.get("status", "ACTIVE")).upper() != "INACTIVE")
            )
            if status_mode == "ACTIVE" and not is_active:
                continue
            if status_mode == "INACTIVE" and is_active:
                continue

            s_fee = Decimal(str(s.get("monthly_fee", 600))).quantize(Decimal("0.01"))
            fp = active_fps_by_key.get(s_uuid) or (
                active_fps_by_code.get(code) if code else None
            )
            fp_status = str(fp.get("status") or "UNPAID").upper() if fp else "UNPAID"
            is_paid = fp_status in ("PAID", "PARTIALLY PAID")
            is_absent = fp_status == "ABSENT FOR MONTH"

            paid_amt = (
                Decimal(str(fp.get("amount", s_fee))).quantize(Decimal("0.01"))
                if is_paid and fp
                else Decimal("0.00")
            )
            rem_amt = (
                max(Decimal("0.00"), s_fee - paid_amt)
                if fp_status == "PARTIALLY PAID"
                else (Decimal("0.00") if (is_paid or is_absent) else s_fee)
            )

            c_entry = course_stats[c_name]
            c_entry["student_count"] += 1
            if is_paid:
                c_entry["paid_count"] += 1
                c_entry["collected_amount"] += paid_amt
                if rem_amt > Decimal("0.00"):
                    c_entry["pending_amount"] += rem_amt
            elif is_absent:
                c_entry["absent_count"] += 1
            else:
                c_entry["unpaid_count"] += 1
                c_entry["pending_amount"] += s_fee

            if selected_course is None or c_name == selected_course:
                total_students += 1
                if is_active:
                    active_students_count += 1
                else:
                    inactive_students_count += 1

                if code:
                    assigned_id_count += 1
                else:
                    missing_id_count += 1

                if is_paid:
                    paid_students_count += 1
                    monthly_collected += paid_amt
                    monthly_pending += rem_amt
                elif is_absent:
                    absent_students_count += 1
                    exempted_fee_amount += s_fee
                else:
                    unpaid_students_count += 1
                    monthly_pending += s_fee

        batches = [
            {
                "batch": c_key,
                "course": c_key,
                "student_count": c_val["student_count"],
                "paid_count": c_val["paid_count"],
                "unpaid_count": c_val["unpaid_count"],
                "absent_count": c_val["absent_count"],
                "collected_amount": float(c_val["collected_amount"]),
                "pending_amount": float(c_val["pending_amount"]),
            }
            for c_key, c_val in sorted(course_stats.items(), key=lambda x: x[0])
        ]

        monthly_pipeline: list[dict[str, Any]] = [
            {"$match": {"status": {"$in": ["PAID", "PARTIALLY PAID"]}}},
            {
                "$group": {
                    "_id": "$month_year",
                    "paid_count": {"$sum": 1},
                    "collected_amount": {"$sum": "$amount"},
                }
            },
            {"$sort": {"_id": 1}},
        ]
        monthly_agg = list(self._db["fee_payments"].aggregate(monthly_pipeline))

        monthly_map: dict[str, dict[str, Any]] = {}
        yearly_map: dict[str, dict[str, Any]] = {}
        all_time_collected = Decimal("0.00")
        total_paid_invoices = 0
        for m_row in monthly_agg:
            m_key = str(m_row["_id"])
            amt = Decimal(str(m_row.get("collected_amount", 0))).quantize(
                Decimal("0.01")
            )
            p_cnt = int(m_row.get("paid_count", 0))
            all_time_collected += amt
            total_paid_invoices += p_cnt
            monthly_map[m_key] = {
                "month_year": m_key,
                "month_label": format_month_label(m_key),
                "paid_count": p_cnt,
                "collected_amount": float(amt),
            }
            yr_key = m_key.split("-")[0] if "-" in m_key else "2026"
            if yr_key not in yearly_map:
                yearly_map[yr_key] = {
                    "year": yr_key,
                    "paid_count": 0,
                    "collected_amount": Decimal("0.00"),
                }
            yearly_map[yr_key]["paid_count"] += p_cnt
            yearly_map[yr_key]["collected_amount"] += amt

        yearly_breakdown = [
            {
                "year": v["year"],
                "paid_count": v["paid_count"],
                "collected_amount": float(v["collected_amount"]),
            }
            for _, v in sorted(yearly_map.items(), key=lambda x: x[0], reverse=True)
        ]

        # Calculate Today's Collections & Payment Mode-wise Breakdown (Cash, UPI, Razorpay)
        # strictly from verified/successful database transactions.
        today_str = datetime.now().strftime("%Y-%m-%d")
        today_collected = Decimal("0.00")
        today_transactions_count = 0

        def _normalize_mode(raw_mode: Any) -> str:
            m_up = str(raw_mode or "CASH").strip().upper()
            if "RAZORPAY" in m_up or m_up == "ONLINE":
                return "RAZORPAY"
            if any(tok in m_up for tok in ("UPI", "GPAY", "PHONEPE", "PAYTM", "QR", "BANK", "NEFT", "IMPS")):
                return "UPI"
            return "CASH"

        def _build_mode_summary(totals: dict[str, Decimal], counts: dict[str, int]) -> dict[str, Any]:
            combined = (totals["CASH"] + totals["UPI"] + totals["RAZORPAY"]).quantize(Decimal("0.01"))
            def _pct(val: Decimal) -> float:
                if combined <= Decimal("0.00"):
                    return 0.0
                return float(((val / combined) * Decimal("100")).quantize(Decimal("0.1")))

            return {
                "cash": {
                    "label": "Cash",
                    "amount": float(totals["CASH"]),
                    "count": counts["CASH"],
                    "percentage": _pct(totals["CASH"]),
                },
                "upi": {
                    "label": "UPI",
                    "amount": float(totals["UPI"]),
                    "count": counts["UPI"],
                    "percentage": _pct(totals["UPI"]),
                },
                "razorpay": {
                    "label": "Razorpay",
                    "amount": float(totals["RAZORPAY"]),
                    "count": counts["RAZORPAY"],
                    "percentage": _pct(totals["RAZORPAY"]),
                },
                "combined_total": float(combined),
                "total_count": counts["CASH"] + counts["UPI"] + counts["RAZORPAY"],
            }

        month_mode_totals: dict[str, Decimal] = {
            "CASH": Decimal("0.00"),
            "UPI": Decimal("0.00"),
            "RAZORPAY": Decimal("0.00"),
        }
        month_mode_counts: dict[str, int] = {"CASH": 0, "UPI": 0, "RAZORPAY": 0}
        all_mode_totals: dict[str, Decimal] = {
            "CASH": Decimal("0.00"),
            "UPI": Decimal("0.00"),
            "RAZORPAY": Decimal("0.00"),
        }
        all_mode_counts: dict[str, int] = {"CASH": 0, "UPI": 0, "RAZORPAY": 0}
        seen_fp_ids: set[str] = set()

        for fp_doc in self._db["fee_payments"].find(
            {"status": {"$in": ["PAID", "PARTIALLY PAID"]}},
            {
                "id": 1,
                "status": 1,
                "amount": 1,
                "payment_mode": 1,
                "payment_date": 1,
                "month_year": 1,
                "razorpay_payment_id": 1,
                "_id": 0,
            },
        ):
            fp_id = str(fp_doc.get("id") or "")
            if fp_id and fp_id in seen_fp_ids:
                continue
            if fp_id:
                seen_fp_ids.add(fp_id)

            amt_dec = Decimal(str(fp_doc.get("amount", 0))).quantize(Decimal("0.01"))
            if amt_dec <= Decimal("0.00"):
                continue

            mode_bucket = _normalize_mode(fp_doc.get("payment_mode"))
            # Count Razorpay payments only after verified PAID status
            if mode_bucket == "RAZORPAY" and str(fp_doc.get("status", "")).upper() != "PAID":
                continue

            all_mode_totals[mode_bucket] += amt_dec
            all_mode_counts[mode_bucket] += 1

            if str(fp_doc.get("month_year") or "") == resolved_month:
                month_mode_totals[mode_bucket] += amt_dec
                month_mode_counts[mode_bucket] += 1

            p_dt = fp_doc.get("payment_date")
            p_dt_str = (
                p_dt.strftime("%Y-%m-%d")
                if isinstance(p_dt, datetime)
                else str(p_dt or "")[:10]
            )
            if p_dt_str == today_str:
                today_collected += amt_dec
                today_transactions_count += 1

        payment_mode_breakdown = _build_mode_summary(month_mode_totals, month_mode_counts)
        all_time_payment_mode_breakdown = _build_mode_summary(all_mode_totals, all_mode_counts)
        # Reconcile overall collected totals with payment-mode sums
        all_time_collected = Decimal(str(all_time_payment_mode_breakdown["combined_total"])).quantize(Decimal("0.01"))
        if selected_course is None:
            monthly_collected = Decimal(str(payment_mode_breakdown["combined_total"])).quantize(Decimal("0.01"))

        # Count Fee Admins from `admins` collection
        all_admins = list(
            self._db["admins"].find({}, {"role": 1, "active": 1, "_id": 0})
        )
        fee_admins = [
            a for a in all_admins if str(a.get("role", "ADMIN")).upper() == "ADMIN"
        ]
        total_fee_admins = len(fee_admins)
        active_fee_admins = sum(
            1 for a in fee_admins if a.get("active") is not False
        )

        pending_admissions_count = self._db["admissions"].count_documents(
            {"status": "PENDING"}
        )
        total_monthly_absences = self._db["monthly_absences"].count_documents(
            {"status": "ABSENT FOR MONTH"}
        )

        recent_payments_raw = list(
            self._db["fee_payments"]
            .find(
                {"status": {"$in": ["PAID", "PARTIALLY PAID"]}},
                {"_id": 0, "receipt_pdf_base64": 0},
            )
            .sort([("payment_date", -1)])
            .limit(10)
        )

        recent_activity_raw = list(
            self._db["activity_logs"]
            .find({}, {"_id": 0})
            .sort([("created_at", -1)])
            .limit(10)
        )

        year_str = resolved_month.split("-")[0] if "-" in resolved_month else "2026"
        twelve_months = [f"{year_str}-{m:02d}" for m in range(1, 13)]

        daily_summary_bundle = self.get_daily_summary(include_history=True)
        today_ist_info = daily_summary_bundle["today"]
        daily_history_rows = daily_summary_bundle.get("daily_history", [])

        return {
            "active_month": resolved_month,
            "active_month_label": format_month_label(resolved_month),
            "year": int(year_str),
            "available_months": [
                {"month_year": m, "month_label": format_month_label(m)}
                for m in twelve_months
            ],
            "selected_batch": selected_course or "ALL",
            "selected_course": selected_course or "ALL",
            "total_students": total_students,
            "active_students": active_students_count,
            "inactive_students": inactive_students_count,
            "total_fee_admins": total_fee_admins,
            "active_fee_admins": active_fee_admins,
            "total_admins": len(all_admins),
            "assigned_id_count": assigned_id_count,
            "missing_id_count": missing_id_count,
            "paid_students_count": paid_students_count,
            "unpaid_students_count": unpaid_students_count,
            "absent_students_count": absent_students_count,
            "exempted_fee_amount": float(exempted_fee_amount),
            "total_monthly_absences": total_monthly_absences,
            "total_paid_invoices": total_paid_invoices,
            "overdue_students_count": unpaid_students_count,
            "pending_admissions_count": pending_admissions_count,
            "today_revenue_collected": float(today_ist_info["total_today"]),
            "today_transactions_count": int(today_ist_info["total_today_count"]),
            "today_ist_breakdown": today_ist_info,
            "daily_collection_history": daily_history_rows,
            "monthly_revenue_collected": float(monthly_collected),
            "monthly_pending_dues": float(monthly_pending),
            "expected_monthly_revenue": float(monthly_collected + monthly_pending),
            "all_time_revenue_collected": float(all_time_collected),
            "collected_this_month_paise": int(monthly_collected * 100),
            "total_outstanding_paise": int(monthly_pending * 100),
            "total_collected_paise": int(all_time_collected * 100),
            "total_billed_paise": int((all_time_collected + monthly_pending) * 100),
            "active_courses": len(batches),
            "active_batches": len(batches),
            "active_teachers": 1,
            "overdue_fee_count": unpaid_students_count,
            "batches": batches,
            "courses": batches,
            "monthly_breakdown": monthly_map,
            "yearly_breakdown": yearly_breakdown,
            "payment_mode_breakdown": payment_mode_breakdown,
            "all_time_payment_mode_breakdown": all_time_payment_mode_breakdown,
            "recent_payment_activity": recent_payments_raw,
            "recent_activity_logs": recent_activity_raw,
        }

    def fee_ledger_matrix(
        self,
        *,
        year: int = 2026,
        active_month: str | None = None,
        batch: str | None = None,
        search: str | None = None,
        status_filter: str | None = None,
        active_status: str | None = None,
        page: int = 1,
        page_size: int = 100,
    ) -> dict[str, Any]:
        resolved_month = get_active_month(active_month)
        and_conds: list[dict[str, Any]] = []

        if batch and batch.strip() and batch.strip().upper() != "ALL":
            b_val = batch.strip()
            and_conds.append({"$or": [{"course": b_val}, {"batch": b_val}]})

        if active_status and active_status.strip().upper() == "ACTIVE":
            and_conds.append({"active": {"$ne": False}})
        elif active_status and active_status.strip().upper() == "INACTIVE":
            and_conds.append({"active": False})

        if search and search.strip():
            rx = {"$regex": re.escape(search.strip()), "$options": "i"}
            and_conds.append(
                {
                    "$or": [
                        {"name": rx},
                        {"student_id": rx},
                        {"contact_number": rx},
                        {"course": rx},
                        {"batch": rx},
                        {"password": rx},
                    ]
                }
            )

        if status_filter and status_filter.strip().upper() not in ("", "ALL"):
            sf_up = status_filter.strip().upper()
            if sf_up in ("ABSENT", "ABSENT FOR MONTH"):
                abs_docs = list(
                    self._db["fee_payments"].find(
                        {
                            "month_year": resolved_month,
                            "status": "ABSENT FOR MONTH",
                        },
                        {"student_key": 1, "student_id": 1, "_id": 0},
                    )
                )
                abs_keys = [d["student_key"] for d in abs_docs if d.get("student_key")]
                abs_codes = [d["student_id"] for d in abs_docs if d.get("student_id")]
                and_conds.append(
                    {
                        "$or": [
                            {"id": {"$in": abs_keys}},
                            *(
                                [{"student_id": {"$in": abs_codes}}]
                                if abs_codes
                                else []
                            ),
                        ]
                    }
                )
            elif sf_up in ("PAID", "PARTIALLY PAID", "PENDING CONFIRMATION"):
                p_docs = list(
                    self._db["fee_payments"].find(
                        {"month_year": resolved_month, "status": sf_up},
                        {"student_key": 1, "student_id": 1, "_id": 0},
                    )
                )
                p_keys = [d["student_key"] for d in p_docs if d.get("student_key")]
                p_codes = [d["student_id"] for d in p_docs if d.get("student_id")]
                and_conds.append(
                    {
                        "$or": [
                            {"id": {"$in": p_keys}},
                            *(
                                [{"student_id": {"$in": p_codes}}]
                                if p_codes
                                else []
                            ),
                        ]
                    }
                )
            elif sf_up in ("UNPAID", "PENDING", "DUE"):
                non_unpaid_docs = list(
                    self._db["fee_payments"].find(
                        {
                            "month_year": resolved_month,
                            "status": {
                                "$in": [
                                    "PAID",
                                    "PARTIALLY PAID",
                                    "ABSENT FOR MONTH",
                                ]
                            },
                        },
                        {"student_key": 1, "student_id": 1, "_id": 0},
                    )
                )
                ex_keys = [
                    d["student_key"]
                    for d in non_unpaid_docs
                    if d.get("student_key")
                ]
                ex_codes = [
                    d["student_id"]
                    for d in non_unpaid_docs
                    if d.get("student_id")
                ]
                unpaid_cond: dict[str, Any] = {"id": {"$nin": ex_keys}}
                if ex_codes:
                    unpaid_cond["student_id"] = {"$nin": ex_codes}
                and_conds.append(unpaid_cond)

        mongo_filter: dict[str, Any] = (
            {"$and": and_conds}
            if len(and_conds) > 1
            else (and_conds[0] if and_conds else {})
        )

        total = self._db["students"].count_documents(mongo_filter)
        limit = max(1, min(page_size, 500))
        offset = (max(1, page) - 1) * limit

        student_rows = list(
            self._db["students"]
            .find(mongo_filter)
            .sort([("name", ASCENDING)])
            .skip(offset)
            .limit(limit)
        )

        student_keys = [str(r["id"]) for r in student_rows]
        student_codes = [r["student_id"] for r in student_rows if r.get("student_id")]

        months_header = [f"{year}-{m:02d}" for m in range(1, 13)]
        target_months_set = set(months_header) | {resolved_month}

        fps_by_student_key: dict[str, dict[str, dict[str, Any]]] = {
            k: {} for k in student_keys
        }
        fps_by_student_code: dict[str, dict[str, dict[str, Any]]] = {
            c: {} for c in student_codes
        }

        if student_keys or student_codes:
            or_q: list[dict[str, Any]] = [{"student_key": {"$in": student_keys}}]
            if student_codes:
                or_q.append({"student_id": {"$in": student_codes}})
            for fp in self._db["fee_payments"].find(
                {"month_year": {"$in": list(target_months_set)}, "$or": or_q}
            ):
                m_yr = fp["month_year"]
                if fp.get("student_key") in fps_by_student_key:
                    fps_by_student_key[fp["student_key"]][m_yr] = fp
                if fp.get("student_id") in fps_by_student_code:
                    fps_by_student_code[fp["student_id"]][m_yr] = fp

        matrix_items: list[dict[str, Any]] = []
        for s in student_rows:
            s_uuid = str(s["id"])
            code = s.get("student_id") or ""
            contact = s.get("contact_number") or ""
            course_val = s.get("course") or s.get("batch") or "CERT"
            monthly_fee_float = float(Decimal(str(s.get("monthly_fee", 600))))
            pwd = s.get("password") or generate_student_passcode(
                s["name"], code, contact
            )
            is_active = (
                bool(s["active"])
                if "active" in s and s["active"] is not None
                else (str(s.get("status", "ACTIVE")).upper() != "INACTIVE")
            )

            months_dict: dict[str, dict[str, Any]] = {}
            total_paid = 0.0
            unpaid_months_count = 0
            absent_months_count = 0

            for m_key in months_header:
                fp = fps_by_student_key.get(s_uuid, {}).get(m_key) or (
                    fps_by_student_code.get(code, {}).get(m_key) if code else None
                )
                is_before_system_start = (m_key < "2026-12") and (fp is None)
                status_str = (
                    str(fp.get("status") or "UNPAID").upper()
                    if fp
                    else ("BEFORE_ADMISSION" if is_before_system_start else "UNPAID")
                )
                is_paid = status_str in ("PAID", "PARTIALLY PAID")
                is_absent = status_str == "ABSENT FOR MONTH"

                p_date = fp.get("payment_date") if fp else None
                inv_date = fp.get("invoice_date") if fp else None
                amt = (
                    0.0
                    if (is_absent or is_before_system_start)
                    else (
                        float(Decimal(str(fp.get("amount", monthly_fee_float))))
                        if fp
                        else monthly_fee_float
                    )
                )
                p_mode = (
                    fp.get("payment_mode")
                    or (
                        "RAZORPAY"
                        if str(fp.get("razorpay_payment_id") or "").startswith("pay_")
                        else "CASH"
                    )
                    if fp
                    else None
                )
                if is_paid:
                    total_paid += amt
                elif is_absent:
                    absent_months_count += 1
                elif not is_before_system_start:
                    unpaid_months_count += 1

                months_dict[m_key] = {
                    "id": str(fp["id"]) if fp else None,
                    "invoice_number": fp.get("invoice_number") if fp else None,
                    "status": status_str,
                    "amount": amt,
                    "fee_amount": float(fp.get("fee_amount", monthly_fee_float))
                    if fp
                    else monthly_fee_float,
                    "discount": float(fp.get("discount", 0)) if fp else 0.0,
                    "remaining_balance": float(fp.get("remaining_balance", 0))
                    if fp
                    else (0.0 if (is_paid or is_absent) else monthly_fee_float),
                    "payment_mode": p_mode,
                    "received_by": fp.get("received_by") if fp else None,
                    "generated_by_name": fp.get("generated_by_name") if fp else None,
                    "generated_by_admin_id": fp.get("generated_by_admin_id")
                    if fp
                    else None,
                    "generated_by_role": fp.get("generated_by_role") if fp else None,
                    "reported_by_teacher": fp.get("reported_by_teacher")
                    if fp
                    else None,
                    "whatsapp_delivery_status": fp.get("whatsapp_delivery_status")
                    if fp
                    else None,
                    "whatsapp_url": fp.get("whatsapp_url") if fp else None,
                    "razorpay_order_id": fp.get("razorpay_order_id") if fp else None,
                    "razorpay_payment_id": fp.get("razorpay_payment_id")
                    if fp
                    else None,
                    "invoice_date": (
                        inv_date.isoformat()
                        if isinstance(inv_date, datetime)
                        else inv_date
                    ),
                    "payment_date": (
                        p_date.isoformat()
                        if isinstance(p_date, datetime)
                        else p_date
                    ),
                }

            active_cell = months_dict.get(resolved_month)
            if active_cell is None:
                fp_act = fps_by_student_key.get(s_uuid, {}).get(resolved_month) or (
                    fps_by_student_code.get(code, {}).get(resolved_month)
                    if code
                    else None
                )
                act_status = (
                    str(fp_act.get("status") or "UNPAID").upper()
                    if fp_act
                    else "UNPAID"
                )
                p_act_date = fp_act.get("payment_date") if fp_act else None
                active_cell = {
                    "id": str(fp_act["id"]) if fp_act else None,
                    "invoice_number": fp_act.get("invoice_number") if fp_act else None,
                    "status": act_status,
                    "amount": (
                        float(Decimal(str(fp_act.get("amount", monthly_fee_float))))
                        if fp_act
                        else monthly_fee_float
                    ),
                    "payment_mode": fp_act.get("payment_mode") if fp_act else None,
                    "received_by": fp_act.get("received_by") if fp_act else None,
                    "generated_by_name": fp_act.get("generated_by_name")
                    if fp_act
                    else None,
                    "generated_by_admin_id": fp_act.get("generated_by_admin_id")
                    if fp_act
                    else None,
                    "generated_by_role": fp_act.get("generated_by_role")
                    if fp_act
                    else None,
                    "whatsapp_delivery_status": fp_act.get("whatsapp_delivery_status")
                    if fp_act
                    else None,
                    "whatsapp_url": fp_act.get("whatsapp_url") if fp_act else None,
                    "payment_date": (
                        p_act_date.isoformat()
                        if isinstance(p_act_date, datetime)
                        else p_act_date
                    ),
                }
                months_dict[resolved_month] = active_cell

            matrix_items.append(
                {
                    "id": s_uuid,
                    "name": s["name"],
                    "student_id": code,
                    "has_student_id": bool(code),
                    "password": pwd,
                    "passcode": pwd,
                    "parent_name": s.get("parent_name") or "",
                    "contact_number": contact,
                    "address": s.get("address") or "",
                    "course": course_val,
                    "batch": course_val,
                    "admission_date": str(s.get("admission_date") or "2026-01-10")[:10],
                    "monthly_fee": monthly_fee_float,
                    "fee_status": active_cell["status"],
                    "month": resolved_month,
                    "month_label": format_month_label(resolved_month),
                    "photo_url": s.get("photo_url"),
                    "active": is_active,
                    "status": "ACTIVE" if is_active else "INACTIVE",
                    "active_month": resolved_month,
                    "active_month_status": active_cell["status"],
                    "active_payment_date": active_cell.get("payment_date"),
                    "active_payment_mode": active_cell.get("payment_mode"),
                    "active_received_by": active_cell.get("received_by"),
                    "active_invoice_number": active_cell.get("invoice_number"),
                    "active_generated_by_name": active_cell.get("generated_by_name"),
                    "active_generated_by_admin_id": active_cell.get(
                        "generated_by_admin_id"
                    ),
                    "active_generated_by_role": active_cell.get("generated_by_role"),
                    "active_whatsapp_status": active_cell.get(
                        "whatsapp_delivery_status"
                    ),
                    "active_whatsapp_url": active_cell.get("whatsapp_url"),
                    "months": months_dict,
                    "total_paid": round(total_paid, 2),
                    "unpaid_months_count": unpaid_months_count,
                    "absent_months_count": absent_months_count,
                }
            )

        return {
            "year": year,
            "active_month": resolved_month,
            "active_month_label": format_month_label(resolved_month),
            "months_header": months_header,
            "month_labels": {
                f"{year}-{m:02d}": MONTH_NAMES[f"{m:02d}"][:3] for m in range(1, 13)
            },
            "items": matrix_items,
            "total": total,
            "page": page,
            "page_size": limit,
        }
