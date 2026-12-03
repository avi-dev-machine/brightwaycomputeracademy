"""Student profile, photo upload, active/inactive status, and 12-month fee ledger service.

Includes all Section 4 fields:
  - Student ID (`student_id`)
  - Student Name (`name`)
  - Father's/Mother's Name (`parent_name`)
  - Date of Birth (`dob`)
  - Contact Number (`contact_number`)
  - Address (`address`)
  - Course Name (`course` / `batch`)
  - Admission Date (`admission_date`)
  - Monthly Fee (`monthly_fee`)
  - Student Photograph (`photo_url`)
  - Active/Inactive Status (`active`: bool, `status`: 'ACTIVE' | 'INACTIVE')
"""

import base64
import io
import re
import time
from datetime import UTC, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID, uuid4

from PIL import Image, ImageDraw, ImageOps
from pymongo import ASCENDING, ReturnDocument
from pymongo.errors import DuplicateKeyError

from app.core.constants import MONTH_NAMES, format_month_label, get_active_month
from app.core.errors import ConflictError, NotFoundError, ValidationError
from app.core.passwords import generate_student_passcode
from app.core.permissions import assert_student_self_or_staff
from app.core.security import CurrentUser
from app.integrations.storage import StorageProvider
from app.utils.pagination import Page, PageParams

MAX_PHOTO_BYTES = 8 * 1024 * 1024  # 8 MB upload ceiling (normalized to ~60KB JPEG)
ALLOWED_IMAGE_MIMES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/bmp",
    "application/octet-stream",
}


def _try_uuid(val: str | UUID) -> UUID | None:
    if isinstance(val, UUID):
        return val
    try:
        return UUID(str(val))
    except ValueError:
        return None


def _validate_and_normalize_photo(raw: bytes, content_type: str | None) -> bytes:
    if not raw:
        raise ValidationError("Uploaded photo file is empty.")
    if len(raw) > MAX_PHOTO_BYTES:
        raise ValidationError("Photo exceeds the maximum allowed size of 8 MB.")
    if content_type:
        base_mime = content_type.split(";", 1)[0].strip().lower()
        if base_mime and not base_mime.startswith("image/") and base_mime not in ALLOWED_IMAGE_MIMES:
            raise ValidationError("Only PNG, JPEG, or WebP images are allowed.")

    try:
        with Image.open(io.BytesIO(raw)) as img:
            img_oriented = ImageOps.exif_transpose(img)
            rgb = img_oriented.convert("RGB")
            fitted = ImageOps.fit(rgb, (600, 720), method=Image.Resampling.LANCZOS)
            out = io.BytesIO()
            fitted.save(out, format="JPEG", quality=88, optimize=True)
            return out.getvalue()
    except Exception as exc:
        raise ValidationError(
            "Uploaded file could not be decoded as a valid image."
        ) from exc


def _normalize_data_url_photo(data_url: str, ref_id: str) -> tuple[str, str]:
    """Decode a data:image/... URI, normalize to compact JPEG base64, and return (photo_url, photo_b64)."""
    header, b64_part = data_url.split(",", 1)
    mime = header[5:].split(";", 1)[0] if header.startswith("data:") else "image/jpeg"
    raw = base64.b64decode(b64_part)
    normalized_jpeg = _validate_and_normalize_photo(raw, mime)
    b64_jpeg = base64.b64encode(normalized_jpeg).decode("ascii")
    return f"/api/v1/students/{ref_id}/photo?v={int(time.time())}", b64_jpeg


def _render_fallback_avatar(name: str, student_id: str) -> bytes:
    img = Image.new("RGB", (400, 480), (30, 58, 138))
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 420, 400, 480), fill=(245, 158, 11))
    initials = "".join(p[0] for p in (name or "BW").split()[:2] if p).upper() or "BW"
    draw.ellipse(
        (110, 90, 290, 270), fill=(37, 99, 235), outline=(251, 191, 36), width=5
    )
    draw.text((165, 155), initials, fill=(255, 255, 255))
    draw.text((135, 310), student_id or "UNASSIGNED", fill=(226, 232, 240))
    draw.text((105, 440), "BRIGHTWAY EDUCATION", fill=(15, 23, 42))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


class StudentService:
    def __init__(
        self,
        conn: Any,
        storage: StorageProvider | None = None,
    ) -> None:
        self._db = conn
        self._storage = storage

    def _fetch_raw_student(self, identifier: str | UUID) -> dict[str, Any]:
        uid = _try_uuid(identifier)
        if uid is not None:
            row = self._db["students"].find_one({"id": str(uid)})
            if row:
                return dict(row)

        code = str(identifier).strip()
        if code:
            row = self._db["students"].find_one(
                {"student_id": code.upper()}
            ) or self._db["students"].find_one(
                {"student_id": {"$regex": f"^{re.escape(code)}$", "$options": "i"}}
            )
            if row:
                return dict(row)

        raise NotFoundError("student", identifier)

    def _set_month_payment_status(
        self,
        *,
        student_uuid_str: str,
        student_id_code: str,
        month_year: str,
        status: str,
        amount: float,
        payment_mode: str = "CASH",
        received_by: str = "Admin",
    ) -> None:
        norm_status = status.strip().upper()
        if norm_status == "PAID":
            existing_fp = self._db["fee_payments"].find_one(
                {"student_key": student_uuid_str, "month_year": month_year}
            )
            inv_no = existing_fp.get("invoice_number") if existing_fp else None
            if not inv_no:
                from app.integrations.razorpay import build_razorpay_gateway
                from app.services.payment_service import PaymentService
                from app.config import get_settings

                ps = PaymentService(
                    self._db, build_razorpay_gateway(get_settings())
                )
                inv_no, inv_series, inv_seq = ps.allocate_invoice_number()
            else:
                inv_series = existing_fp.get("invoice_series", "A")
                inv_seq = existing_fp.get("invoice_sequence", 1)

            now_iso = datetime.now(tz=UTC).isoformat()
            s_doc = self._db["students"].find_one({"id": student_uuid_str}) or {}
            row = self._db["fee_payments"].find_one_and_update(
                {"student_key": student_uuid_str, "month_year": month_year},
                {
                    "$set": {
                        "student_key": student_uuid_str,
                        "student_id": student_id_code,
                        "student_name": s_doc.get("name") or "",
                        "guardian_name": s_doc.get("parent_name") or "",
                        "course": s_doc.get("course") or "CERT",
                        "invoice_number": inv_no,
                        "invoice_series": inv_series,
                        "invoice_sequence": inv_seq,
                        "invoice_date": (
                            existing_fp.get("invoice_date")
                            if existing_fp and existing_fp.get("invoice_date")
                            else now_iso
                        ),
                        "fee_amount": amount,
                        "discount": 0.0,
                        "amount": amount,
                        "remaining_balance": 0.0,
                        "admission_fees": 0.0,
                        "tuition_fees": amount,
                        "exam_fees": 0.0,
                        "prospectus_fees": 0.0,
                        "other_fees": 0.0,
                        "month_year": month_year,
                        "status": "PAID",
                        "payment_mode": payment_mode,
                        "received_by": received_by,
                        "generated_by_name": "Abhijit Paul",
                        "generated_by_admin_id": "SUPERADMIN",
                        "generated_by_role": "SUPER ADMIN",
                        "payment_date": now_iso,
                    },
                    "$setOnInsert": {
                        "id": str(uuid4()),
                        "razorpay_order_id": None,
                        "razorpay_payment_id": inv_no
                        or f"{payment_mode}-{month_year}-{uuid4().hex[:6].upper()}",
                    },
                },
                upsert=True,
                return_document=ReturnDocument.AFTER,
            )
            try:
                from app.core.constants import Role
                from app.integrations.razorpay import build_razorpay_gateway
                from app.services.payment_service import PaymentService
                from app.config import get_settings

                ps = PaymentService(
                    self._db, build_razorpay_gateway(get_settings())
                )
                actor_admin = CurrentUser(
                    id=UUID("00000000-0000-0000-0000-000000000001"),
                    role=Role.SUPER_ADMIN,
                    identifier="SUPERADMIN",
                    admin_id="SUPERADMIN",
                    full_name="Abhijit Paul",
                    email="rgycsm.kolkata@gmail.com",
                )
                ps._dispatch_whatsapp_receipt_for_payment(
                    payment_row=dict(row),
                    student_doc=s_doc,
                    actor=actor_admin,
                )
            except Exception:
                pass
        else:
            self._db["fee_payments"].delete_many(
                {
                    "$or": [
                        {"student_key": student_uuid_str, "month_year": month_year},
                        *(
                            [{"student_id": student_id_code, "month_year": month_year}]
                            if student_id_code
                            else []
                        ),
                    ]
                }
            )

    def _build_student_payload(
        self,
        row: dict[str, Any],
        *,
        include_payments: bool = True,
        active_month: str | None = None,
        year: int | None = None,
    ) -> dict[str, Any]:
        resolved_month = get_active_month(active_month)
        default_year = int(
            resolved_month.split("-")[0] if "-" in resolved_month else "2026"
        )
        selected_year = int(year) if year is not None else default_year
        year_prefix = str(selected_year)
        student_uuid_str = str(row["id"])
        student_code: str = row.get("student_id") or ""
        course: str = row.get("course") or row.get("batch") or "GENERAL"
        contact: str = row.get("contact_number") or ""
        whatsapp_num: str = row.get("whatsapp_number") or contact
        email: str = row.get("email") or ""
        gender: str = row.get("gender") or ""
        parent_name: str = row.get("parent_name") or ""
        mother_name: str = row.get("mother_name") or ""
        guardian_contact: str = row.get("guardian_contact") or ""
        guardian_occupation: str = row.get("guardian_occupation") or ""
        dob: str = row.get("dob") or ""
        address: str = row.get("address") or ""
        pin_code: str = row.get("pin_code") or ""
        qualification: str = row.get("qualification") or ""
        medium: str = row.get("medium") or ""
        religion: str = row.get("religion") or ""
        asc_centre_name: str = (
            row.get("asc_centre_name") or "BRIGHTWAY COMPUTER EDUCATION"
        )
        asc_centre_code: str = row.get("asc_centre_code") or "WB-631"
        class_timing: str = row.get("class_timing") or ""
        reference_from: str = row.get("reference_from") or ""
        admission_date: str = str(row.get("admission_date") or "2026-12-01")[:10]
        raw_admission_month = (
            admission_date[:7]
            if len(admission_date) >= 7 and "-" in admission_date[:7]
            else "2026-12"
        )
        # System fee tracking starts from December 2026 ('2026-12')
        if raw_admission_month < "2026-12":
            raw_admission_month = "2026-12"
        is_active: bool = (
            bool(row["active"])
            if "active" in row and row["active"] is not None
            else (str(row.get("status", "ACTIVE")).upper() != "INACTIVE")
        )
        active_status_str = "ACTIVE" if is_active else "INACTIVE"

        monthly_fee = Decimal(str(row.get("monthly_fee", 600))).quantize(
            Decimal("0.01")
        )
        monthly_fee_float = float(monthly_fee)
        monthly_fee_paise = int(monthly_fee * 100)

        stored_password = row.get("password") or generate_student_passcode(
            row["name"], student_code, contact
        )

        payments_list: list[dict[str, Any]] = []
        payments_by_month: dict[str, dict[str, Any]] = {}
        absence_records: list[dict[str, Any]] = []
        absences_by_month: dict[str, dict[str, Any]] = {}
        reminder_history: list[dict[str, Any]] = []
        total_collected = Decimal("0.00")
        last_payment_date: str | None = None
        last_invoice_number: str | None = None
        last_payment_mode: str | None = None

        if include_payments:
            or_clauses: list[dict[str, Any]] = [{"student_key": student_uuid_str}]
            if student_code:
                or_clauses.append({"student_id": student_code})

            payment_rows = list(
                self._db["fee_payments"]
                .find({"$or": or_clauses})
                .sort([("month_year", -1), ("payment_date", -1)])
            )

            for p in payment_rows:
                p_status = str(p.get("status") or "PAID").upper()
                amt = Decimal(str(p.get("amount", 0 if p_status == "ABSENT FOR MONTH" else monthly_fee))).quantize(
                    Decimal("0.01")
                )
                fee_amt = Decimal(str(p.get("fee_amount", amt if amt > 0 else monthly_fee))).quantize(
                    Decimal("0.01")
                )
                disc_amt = Decimal(str(p.get("discount", 0))).quantize(Decimal("0.01"))
                rem_bal = Decimal(str(p.get("remaining_balance", 0))).quantize(Decimal("0.01"))
                p_date = p.get("payment_date")
                p_date_iso = (
                    p_date.isoformat() if isinstance(p_date, datetime) else p_date
                )
                inv_date = p.get("invoice_date")
                inv_date_iso = (
                    inv_date.isoformat()
                    if isinstance(inv_date, datetime)
                    else (inv_date or p_date_iso)
                )
                p_mode = p.get("payment_mode") or (
                    "RAZORPAY"
                    if str(p.get("razorpay_payment_id") or "").startswith("pay_")
                    else "CASH"
                )
                p_dict = {
                    "id": str(p["id"]),
                    "student_id": student_code or p.get("student_id", ""),
                    "student_name": row["name"],
                    "course": course,
                    "amount": float(amt),
                    "amount_paise": int(amt * 100),
                    "fee_amount": float(fee_amt),
                    "discount": float(disc_amt),
                    "remaining_balance": float(rem_bal),
                    "tuition_fees": float(p.get("tuition_fees", amt)),
                    "admission_fees": float(p.get("admission_fees", 0)),
                    "exam_fees": float(p.get("exam_fees", 0)),
                    "prospectus_fees": float(p.get("prospectus_fees", 0)),
                    "other_fees": float(p.get("other_fees", 0)),
                    "month_year": p["month_year"],
                    "month_label": format_month_label(p["month_year"]),
                    "payment_mode": p_mode,
                    "method": p_mode,
                    "invoice_number": p.get("invoice_number"),
                    "invoice_date": inv_date_iso,
                    "received_by": p.get("received_by")
                    or p.get("generated_by_name")
                    or "Online Razorpay",
                    "generated_by_name": p.get("generated_by_name")
                    or p.get("received_by")
                    or "Abhijit Paul",
                    "generated_by_admin_id": p.get("generated_by_admin_id")
                    or "SUPERADMIN",
                    "generated_by_role": p.get("generated_by_role") or "SUPER ADMIN",
                    "whatsapp_delivery_status": p.get("whatsapp_delivery_status"),
                    "whatsapp_url": p.get("whatsapp_url"),
                    "razorpay_order_id": p.get("razorpay_order_id"),
                    "razorpay_payment_id": p.get("razorpay_payment_id"),
                    "reference": p.get("reference"),
                    "remarks": p.get("remarks"),
                    "reported_by_teacher": p.get("reported_by_teacher"),
                    "status": p_status,
                    "payment_date": p_date_iso,
                }
                if p_status in ("PAID", "PARTIALLY PAID"):
                    total_collected += amt
                    if last_payment_date is None and p_date_iso:
                        last_payment_date = str(p_date_iso)
                        last_invoice_number = p.get("invoice_number")
                        last_payment_mode = p_mode
                if p_status != "ABSENT FOR MONTH":
                    payments_list.append(p_dict)
                if p["month_year"] not in payments_by_month:
                    payments_by_month[p["month_year"]] = p_dict

            # Fetch Monthly Absence Records for this student
            abs_rows = list(
                self._db["monthly_absences"]
                .find({"$or": or_clauses}, {"_id": 0})
                .sort([("month_year", -1)])
            )
            for ab in abs_rows:
                ab_month = str(ab.get("month_year") or "")
                ab_item = {
                    "id": str(ab.get("id") or ""),
                    "student_id": student_code or ab.get("student_id", ""),
                    "student_name": row["name"],
                    "month_year": ab_month,
                    "month_label": format_month_label(ab_month),
                    "status": ab.get("status") or "ABSENT FOR MONTH",
                    "reported_by_teacher": ab.get("reported_by_teacher")
                    or "Course Faculty",
                    "teacher_contact": ab.get("teacher_contact") or "",
                    "reason": ab.get("reason")
                    or "Not attending classes for the entire month",
                    "remarks": ab.get("remarks") or "",
                    "recorded_by_admin_name": ab.get("recorded_by_admin_name")
                    or "Abhijit Paul",
                    "recorded_by_admin_id": ab.get("recorded_by_admin_id")
                    or "SUPERADMIN",
                    "recorded_by_role": ab.get("recorded_by_role") or "SUPER ADMIN",
                    "teacher_notification_status": ab.get(
                        "teacher_notification_status"
                    ),
                    "teacher_whatsapp_url": ab.get("teacher_whatsapp_url"),
                    "created_at": str(ab.get("created_at") or ""),
                }
                absence_records.append(ab_item)
                if ab_month:
                    absences_by_month[ab_month] = ab_item

            # Fetch Reminder History for this student
            rem_rows = list(
                self._db["reminder_logs"]
                .find({"$or": or_clauses}, {"_id": 0})
                .sort([("created_at", -1)])
                .limit(100)
            )
            for rm in rem_rows:
                reminder_history.append(
                    {
                        "id": str(rm.get("id") or ""),
                        "month_year": rm.get("month_year") or resolved_month,
                        "month_label": rm.get("month_label")
                        or format_month_label(rm.get("month_year") or resolved_month),
                        "amount": float(rm.get("amount", monthly_fee_float)),
                        "recipient_number": rm.get("recipient_number")
                        or rm.get("contact_number")
                        or contact,
                        "sent_by_name": rm.get("sent_by_name") or "Abhijit Paul",
                        "sent_by_admin_id": rm.get("sent_by_admin_id")
                        or "SUPERADMIN",
                        "sent_by_role": rm.get("sent_by_role") or "SUPER ADMIN",
                        "delivery_status": rm.get("delivery_status")
                        or "MANUAL_FALLBACK_READY",
                        "whatsapp_url": rm.get("whatsapp_url"),
                        "message": rm.get("message") or "",
                        "created_at": str(
                            rm.get("created_at") or rm.get("dispatched_at") or ""
                        ),
                    }
                )

        # Effective admission month: earliest of admission_date[:7] and any recorded payment/absence month
        recorded_months = sorted(
            set(payments_by_month.keys()) | set(absences_by_month.keys())
        )
        effective_admission_month = (
            min(raw_admission_month, recorded_months[0])
            if recorded_months
            else raw_admission_month
        )

        # Available academic years for this student
        recorded_years = {
            int(m.split("-")[0])
            for m in recorded_months
            if "-" in m and m.split("-")[0].isdigit()
        }
        adm_year = (
            int(effective_admission_month.split("-")[0])
            if "-" in effective_admission_month
            and effective_admission_month.split("-")[0].isdigit()
            else default_year
        )
        available_years = sorted(
            recorded_years | {adm_year, default_year - 1, default_year, default_year + 1}
        )

        active_payment = payments_by_month.get(resolved_month)
        active_absence = absences_by_month.get(resolved_month)
        current_month_status = (
            str(active_payment["status"])
            if (active_payment and active_payment.get("status"))
            else ("ABSENT FOR MONTH" if active_absence else "UNPAID")
        )

        # Build 12-month calendar for the selected year
        twelve_months = [f"{year_prefix}-{m:02d}" for m in range(1, 13)]
        monthly_ledger: list[dict[str, Any]] = []
        paid_months_count = 0
        unpaid_months_count = 0
        absent_months_count = 0
        total_outstanding = Decimal("0.00")

        for m_key in twelve_months:
            existing = payments_by_month.get(m_key)
            ab_rec = absences_by_month.get(m_key)
            has_record = existing is not None or ab_rec is not None
            is_before_admission = (m_key < effective_admission_month) and not has_record

            if existing and existing.get("status"):
                status_val = str(existing["status"]).upper()
            elif ab_rec:
                status_val = "ABSENT FOR MONTH"
            elif is_before_admission:
                status_val = "BEFORE_ADMISSION"
            else:
                status_val = "UNPAID"

            if status_val == "ABSENT FOR MONTH":
                amt_val = 0.0
                rem_val = 0.0
                absent_months_count += 1
            elif status_val in ("PAID", "PARTIALLY PAID"):
                amt_val = float(existing["amount"]) if existing else monthly_fee_float
                rem_val = (
                    float(existing.get("remaining_balance", 0.0))
                    if existing and status_val == "PARTIALLY PAID"
                    else 0.0
                )
                paid_months_count += 1
                total_outstanding += Decimal(str(rem_val))
            elif status_val == "BEFORE_ADMISSION":
                amt_val = 0.0
                rem_val = 0.0
            else:
                amt_val = monthly_fee_float
                rem_val = monthly_fee_float
                unpaid_months_count += 1
                total_outstanding += monthly_fee

            m_num = m_key.split("-")[1] if "-" in m_key else "12"
            monthly_ledger.append(
                {
                    "month_year": m_key,
                    "month_label": format_month_label(m_key),
                    "month_short": MONTH_NAMES.get(m_num, m_key)[:3],
                    "month_name": MONTH_NAMES.get(m_num, m_key),
                    "year": selected_year,
                    "amount": amt_val,
                    "amount_paise": int(Decimal(str(amt_val)) * 100),
                    "fee_amount": (
                        existing["fee_amount"] if existing else monthly_fee_float
                    ),
                    "discount": existing["discount"] if existing else 0.0,
                    "remaining_balance": rem_val,
                    "tuition_fees": (
                        existing["tuition_fees"] if existing else monthly_fee_float
                    ),
                    "admission_fees": existing["admission_fees"] if existing else 0.0,
                    "exam_fees": existing["exam_fees"] if existing else 0.0,
                    "prospectus_fees": (
                        existing["prospectus_fees"] if existing else 0.0
                    ),
                    "status": status_val,
                    "is_before_admission": is_before_admission,
                    "is_current_month": m_key == resolved_month,
                    "payment_id": existing["id"] if existing else None,
                    "invoice_number": (
                        existing.get("invoice_number") if existing else None
                    ),
                    "invoice_date": (
                        existing.get("invoice_date") if existing else None
                    ),
                    "payment_mode": existing["payment_mode"] if existing else None,
                    "received_by": existing["received_by"] if existing else None,
                    "generated_by_name": (
                        existing.get("generated_by_name")
                        if existing
                        else (ab_rec.get("recorded_by_admin_name") if ab_rec else None)
                    ),
                    "generated_by_admin_id": (
                        existing.get("generated_by_admin_id")
                        if existing
                        else (ab_rec.get("recorded_by_admin_id") if ab_rec else None)
                    ),
                    "generated_by_role": (
                        existing.get("generated_by_role")
                        if existing
                        else (ab_rec.get("recorded_by_role") if ab_rec else None)
                    ),
                    "whatsapp_delivery_status": (
                        existing.get("whatsapp_delivery_status") if existing else None
                    ),
                    "whatsapp_url": existing.get("whatsapp_url") if existing else None,
                    "razorpay_order_id": (
                        existing["razorpay_order_id"] if existing else None
                    ),
                    "razorpay_payment_id": (
                        existing["razorpay_payment_id"] if existing else None
                    ),
                    "payment_date": existing["payment_date"] if existing else None,
                    "reference": existing.get("reference") if existing else None,
                    "remarks": (
                        existing.get("remarks")
                        if existing
                        else (ab_rec.get("remarks") if ab_rec else None)
                    ),
                    "absence_id": ab_rec.get("id") if ab_rec else None,
                    "reported_by_teacher": (
                        ab_rec.get("reported_by_teacher")
                        if ab_rec
                        else (
                            existing.get("reported_by_teacher") if existing else None
                        )
                    ),
                    "teacher_contact": ab_rec.get("teacher_contact") if ab_rec else None,
                    "absence_reason": ab_rec.get("reason") if ab_rec else None,
                }
            )

        created_at = row.get("created_at")
        created_iso = (
            created_at.isoformat()
            if isinstance(created_at, datetime)
            else str(created_at or "")
        )

        return {
            "id": student_uuid_str,
            "name": row["name"],
            "full_name": row["name"],
            "student_id": student_code,
            "enrollment_number": student_code,
            "has_student_id": bool(student_code),
            "password": stored_password,
            "initial_passcode": stored_password,
            "parent_name": parent_name,
            "mother_name": mother_name,
            "guardian_contact": guardian_contact,
            "guardian_occupation": guardian_occupation,
            "dob": dob,
            "gender": gender,
            "contact_number": contact,
            "whatsapp_number": whatsapp_num,
            "email": email,
            "phone": contact,
            "address": address,
            "pin_code": pin_code,
            "qualification": qualification,
            "medium": medium,
            "religion": religion,
            "asc_centre_name": asc_centre_name,
            "asc_centre_code": asc_centre_code,
            "class_timing": class_timing,
            "reference_from": reference_from,
            "course": course,
            "course_name": str(row.get("course_name") or "").strip(),
            "course_code": row.get("course_code") or course,
            "batch": course,
            "batch_name": course,
            "admission_date": admission_date,
            "effective_admission_month": effective_admission_month,
            "selected_year": selected_year,
            "available_years": available_years,
            "monthly_fee": monthly_fee_float,
            "monthly_fee_paise": monthly_fee_paise,
            "total_collected": float(total_collected),
            "total_outstanding": float(total_outstanding),
            "paid_months_count": paid_months_count,
            "unpaid_months_count": unpaid_months_count,
            "absent_months_count": absent_months_count,
            "last_payment_date": last_payment_date,
            "last_invoice_number": last_invoice_number,
            "last_payment_mode": last_payment_mode,
            "fee_status": current_month_status,
            "current_month_status": current_month_status,
            "month": resolved_month,
            "current_month": resolved_month,
            "month_label": format_month_label(resolved_month),
            "photo_url": row.get("photo_url"),
            "active": is_active,
            "status": active_status_str,
            "created_at": created_iso,
            "fee_payments": payments_list,
            "monthly_ledger": monthly_ledger,
            "absence_records": absence_records,
            "reminder_history": reminder_history,
        }

    def get(
        self,
        actor: CurrentUser,
        student_identifier: str | UUID,
        *,
        year: int | None = None,
        month: str | None = None,
    ) -> dict[str, Any]:
        row = self._fetch_raw_student(student_identifier)
        assert_student_self_or_staff(
            actor,
            student_uuid=UUID(str(row["id"])),
            student_id_code=row.get("student_id"),
        )
        return self._build_student_payload(
            row, include_payments=True, active_month=month, year=year
        )

    def get_me(
        self, actor: CurrentUser, *, year: int | None = None
    ) -> dict[str, Any]:
        row: dict[str, Any] | None = None
        if actor.id:
            try:
                row = self._fetch_raw_student(actor.id)
            except NotFoundError:
                row = None
        if row is None and actor.student_id:
            row = self._fetch_raw_student(actor.student_id)
        if row is None:
            raise NotFoundError("student", str(actor.student_id or actor.id))

        active_m = get_active_month()
        if year is not None:
            m_part = active_m.split("-")[1] if "-" in active_m else "12"
            active_m = f"{year}-{m_part}"
        return self._build_student_payload(
            row, include_payments=True, active_month=active_m, year=year
        )

    def list(
        self,
        params: PageParams,
        *,
        search: str | None = None,
        batch: str | None = None,
        course: str | None = None,
        fee_status: str | None = None,
        id_status: str | None = None,
        active_status: str | None = None,
        month_year: str | None = None,
        sort_by: str | None = None,
        sort_order: str | None = None,
    ) -> Page[dict[str, Any]]:
        resolved_month = get_active_month(month_year)
        and_conditions: list[dict[str, Any]] = []

        course_filter = course or batch
        if (
            course_filter
            and course_filter.strip()
            and course_filter.strip().upper() != "ALL"
        ):
            c_val = course_filter.strip()
            and_conditions.append({"$or": [{"course": c_val}, {"batch": c_val}]})

        if id_status and id_status.strip().upper() == "MISSING":
            and_conditions.append({"student_id": {"$in": ["", None]}})
        elif id_status and id_status.strip().upper() == "ASSIGNED":
            and_conditions.append({"student_id": {"$gt": ""}})

        if active_status and active_status.strip().upper() == "ACTIVE":
            and_conditions.append(
                {"$and": [{"active": {"$ne": False}}, {"status": {"$ne": "INACTIVE"}}]}
            )
        elif active_status and active_status.strip().upper() == "INACTIVE":
            and_conditions.append(
                {"$or": [{"active": False}, {"status": "INACTIVE"}]}
            )

        if search and search.strip():
            rx = {"$regex": re.escape(search.strip()), "$options": "i"}
            and_conditions.append(
                {
                    "$or": [
                        {"name": rx},
                        {"student_id": rx},
                        {"contact_number": rx},
                        {"parent_name": rx},
                        {"address": rx},
                        {"course": rx},
                        {"course_name": rx},
                        {"batch": rx},
                        {"password": rx},
                    ]
                }
            )

        if fee_status and fee_status.strip().upper() in (
            "PAID",
            "UNPAID",
            "PENDING",
            "DUE",
        ):
            paid_docs = list(
                self._db["fee_payments"].find(
                    {"month_year": resolved_month, "status": "PAID"},
                    {"student_key": 1, "student_id": 1, "_id": 0},
                )
            )
            paid_keys = [d["student_key"] for d in paid_docs if d.get("student_key")]
            paid_codes = [d["student_id"] for d in paid_docs if d.get("student_id")]

            if fee_status.strip().upper() == "PAID":
                and_conditions.append(
                    {
                        "$or": [
                            {"id": {"$in": paid_keys}},
                            *(
                                [{"student_id": {"$in": paid_codes}}]
                                if paid_codes
                                else []
                            ),
                        ]
                    }
                )
            else:
                unpaid_cond: dict[str, Any] = {"id": {"$nin": paid_keys}}
                if paid_codes:
                    unpaid_cond["student_id"] = {"$nin": paid_codes}
                and_conditions.append(unpaid_cond)

        mongo_filter: dict[str, Any] = (
            {"$and": and_conditions}
            if len(and_conditions) > 1
            else (and_conditions[0] if and_conditions else {})
        )

        allowed_sorts = {
            "name": "name",
            "student_id": "student_id",
            "contact_number": "contact_number",
            "course": "course",
            "course_name": "course_name",
            "admission_date": "admission_date",
        }
        sort_field = allowed_sorts.get((sort_by or "name").strip().lower(), "name")
        sort_dir = -1 if (sort_order or "asc").strip().lower() == "desc" else ASCENDING

        total = self._db["students"].count_documents(mongo_filter)
        rows = list(
            self._db["students"]
            .find(mongo_filter)
            .sort([(sort_field, sort_dir)])
            .skip(params.offset)
            .limit(params.limit)
        )

        student_keys = [str(r["id"]) for r in rows]
        student_codes = [r["student_id"] for r in rows if r.get("student_id")]
        active_payments_by_key: dict[str, dict[str, Any]] = {}
        active_payments_by_code: dict[str, dict[str, Any]] = {}

        if student_keys or student_codes:
            or_q: list[dict[str, Any]] = [{"student_key": {"$in": student_keys}}]
            if student_codes:
                or_q.append({"student_id": {"$in": student_codes}})
            for fp in self._db["fee_payments"].find(
                {"month_year": resolved_month, "$or": or_q}
            ):
                if fp.get("student_key"):
                    active_payments_by_key[fp["student_key"]] = fp
                if fp.get("student_id"):
                    active_payments_by_code[fp["student_id"]] = fp

        items: list[dict[str, Any]] = []
        for r in rows:
            s_uuid = str(r["id"])
            code = r.get("student_id") or ""
            contact = r.get("contact_number") or ""
            course_val = r.get("course") or r.get("batch") or "GENERAL"
            monthly_fee = Decimal(str(r.get("monthly_fee", 600))).quantize(
                Decimal("0.01")
            )
            pwd = r.get("password") or generate_student_passcode(
                r["name"], code, contact
            )
            created_at = r.get("created_at")
            is_active = (
                bool(r["active"])
                if "active" in r and r["active"] is not None
                else (str(r.get("status", "ACTIVE")).upper() != "INACTIVE")
            )

            fp = active_payments_by_key.get(s_uuid) or (
                active_payments_by_code.get(code) if code else None
            )
            p_date = fp.get("payment_date") if fp else None
            status_str = "PAID" if (fp and fp.get("status") == "PAID") else "UNPAID"

            items.append(
                {
                    "id": s_uuid,
                    "name": r["name"],
                    "full_name": r["name"],
                    "student_id": code,
                    "enrollment_number": code,
                    "has_student_id": bool(code),
                    "password": pwd,
                    "initial_passcode": pwd,
                    "parent_name": r.get("parent_name") or "",
                    "dob": r.get("dob") or "",
                    "contact_number": contact,
                    "phone": contact,
                    "address": r.get("address") or "",
                    "course": course_val,
                    "course_name": str(r.get("course_name") or "").strip(),
                    "batch": course_val,
                    "batch_name": course_val,
                    "admission_date": str(r.get("admission_date") or "2027-01-01")[:10],
                    "monthly_fee": float(monthly_fee),
                    "monthly_fee_paise": int(monthly_fee * 100),
                    "fee_status": status_str,
                    "current_month_status": status_str,
                    "month": resolved_month,
                    "current_month": resolved_month,
                    "month_label": format_month_label(resolved_month),
                    "photo_url": r.get("photo_url"),
                    "active": is_active,
                    "status": "ACTIVE" if is_active else "INACTIVE",
                    "created_at": (
                        created_at.isoformat()
                        if isinstance(created_at, datetime)
                        else str(created_at or "")
                    ),
                    "active_payment_date": (
                        p_date.isoformat() if isinstance(p_date, datetime) else p_date
                    ),
                    "active_payment_mode": fp.get("payment_mode") if fp else None,
                    "active_received_by": fp.get("received_by") if fp else None,
                    "active_razorpay_payment_id": (
                        fp.get("razorpay_payment_id") if fp else None
                    ),
                }
            )

        return Page.of(items, total, params)

    def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        name = str(payload.get("name") or payload.get("full_name") or "").strip()
        if not name:
            raise ValidationError("Student name is required.")

        student_id = (
            str(payload.get("student_id") or payload.get("enrollment_number") or "")
            .strip()
            .upper()
        )
        parent_name = str(payload.get("parent_name") or "").strip()
        dob = str(payload.get("dob") or "").strip()
        contact = str(
            payload.get("contact_number") or payload.get("phone") or ""
        ).strip()
        address = str(payload.get("address") or "").strip()
        course = (
            str(payload.get("course") or payload.get("batch") or "GENERAL")
            .strip()
            .upper()
        )
        admission_date = str(
            payload.get("admission_date")
            or datetime.now(tz=UTC).strftime("%Y-%m-%d")
        ).strip()[:10]
        raw_fee = payload.get("monthly_fee", 600)
        monthly_fee = float(Decimal(str(raw_fee)).quantize(Decimal("0.01")))
        raw_password = str(payload.get("password") or "").strip()
        password = (
            raw_password
            if raw_password
            else generate_student_passcode(name, student_id, contact)
        )
        active_month = get_active_month(payload.get("month"))
        fee_status = str(payload.get("fee_status") or "UNPAID").strip().upper()
        if fee_status not in ("PAID", "UNPAID"):
            fee_status = "UNPAID"

        is_active = (
            bool(payload["active"])
            if "active" in payload and payload["active"] is not None
            else (str(payload.get("status", "ACTIVE")).upper() != "INACTIVE")
        )
        if student_id:
            dup = self._db["students"].find_one({"student_id": student_id})
            if dup:
                raise ConflictError(
                    f"Student ID '{student_id}' is already assigned to {dup['name']}."
                )

        new_uuid = str(uuid4())
        ref_id = student_id or new_uuid
        photo_url = payload.get("photo_data_url") or payload.get("photo_url")
        photo_b64 = None
        if isinstance(photo_url, str) and photo_url.startswith("data:image/") and "," in photo_url:
            photo_url, photo_b64 = _normalize_data_url_photo(photo_url, ref_id)
        doc = {
            "id": new_uuid,
            "name": name,
            "student_id": student_id,
            "password": password,
            "parent_name": parent_name,
            "mother_name": str(payload.get("mother_name") or "").strip(),
            "guardian_contact": str(payload.get("guardian_contact") or "").strip(),
            "guardian_occupation": str(
                payload.get("guardian_occupation") or ""
            ).strip(),
            "dob": dob,
            "gender": str(payload.get("gender") or "").strip(),
            "contact_number": contact,
            "whatsapp_number": str(payload.get("whatsapp_number") or contact).strip(),
            "email": str(payload.get("email") or "").strip(),
            "address": address,
            "pin_code": str(payload.get("pin_code") or "").strip(),
            "qualification": str(payload.get("qualification") or "").strip(),
            "medium": str(payload.get("medium") or "").strip(),
            "religion": str(payload.get("religion") or "").strip(),
            "class_timing": str(payload.get("class_timing") or "").strip(),
            "course": course,
            "course_name": str(payload.get("course_name") or "").strip(),
            "batch": course,
            "admission_date": admission_date,
            "monthly_fee": monthly_fee,
            "fee_status": fee_status,
            "month": active_month,
            "photo_url": photo_url,
            "photo_b64": photo_b64,
            "active": is_active,
            "status": "ACTIVE" if is_active else "INACTIVE",
            "created_at": datetime.now(tz=UTC),
        }
        self._db["students"].insert_one(doc)

        if fee_status == "PAID":
            self._set_month_payment_status(
                student_uuid_str=new_uuid,
                student_id_code=student_id,
                month_year=active_month,
                status="PAID",
                amount=monthly_fee,
            )

        return self._build_student_payload(
            doc, include_payments=True, active_month=active_month
        )

    def update(
        self, student_identifier: str | UUID, payload: dict[str, Any]
    ) -> dict[str, Any]:
        existing = self._fetch_raw_student(student_identifier)
        student_uuid_str = str(existing["id"])
        old_student_id = existing.get("student_id") or ""

        name = str(
            payload.get("name") or payload.get("full_name") or existing["name"]
        ).strip()

        if "student_id" in payload or "enrollment_number" in payload:
            raw_new_id = (
                payload.get("student_id")
                if "student_id" in payload
                else payload.get("enrollment_number")
            )
            new_student_id = str(raw_new_id or "").strip().upper()
        else:
            new_student_id = old_student_id

        if new_student_id and new_student_id != old_student_id:
            dup = self._db["students"].find_one(
                {"student_id": new_student_id, "id": {"$ne": student_uuid_str}}
            )
            if dup:
                raise ConflictError(
                    f"Student ID '{new_student_id}' is already assigned to {dup['name']}."
                )

        parent_name = (
            str(payload.get("parent_name") or "").strip()
            if "parent_name" in payload
            else (existing.get("parent_name") or "")
        )
        dob = (
            str(payload.get("dob") or "").strip()
            if "dob" in payload
            else (existing.get("dob") or "")
        )
        address = (
            str(payload.get("address") or "").strip()
            if "address" in payload
            else (existing.get("address") or "")
        )
        admission_date = (
            str(payload.get("admission_date") or "2027-01-01").strip()[:10]
            if "admission_date" in payload
            else str(existing.get("admission_date") or "2027-01-01")[:10]
        )

        if "contact_number" in payload or "phone" in payload:
            raw_contact = (
                payload.get("contact_number")
                if "contact_number" in payload
                else payload.get("phone")
            )
            contact = str(raw_contact or "").strip()
        else:
            contact = existing.get("contact_number") or ""

        if "course" in payload or "batch" in payload:
            raw_course = (
                payload.get("course")
                if "course" in payload
                else payload.get("batch")
            )
            course = str(raw_course or "GENERAL").strip().upper()
        else:
            course = existing.get("course") or existing.get("batch") or "GENERAL"

        raw_fee = payload.get("monthly_fee", existing.get("monthly_fee", 600))
        monthly_fee = float(Decimal(str(raw_fee)).quantize(Decimal("0.01")))

        existing_active = (
            bool(existing["active"])
            if "active" in existing and existing["active"] is not None
            else (str(existing.get("status", "ACTIVE")).upper() != "INACTIVE")
        )
        if "active" in payload and payload["active"] is not None:
            is_active = bool(payload["active"])
        elif "status" in payload and payload["status"] is not None:
            is_active = str(payload["status"]).strip().upper() != "INACTIVE"
        else:
            is_active = existing_active

        photo_url = existing.get("photo_url")
        photo_b64 = existing.get("photo_b64")
        if payload.get("photo_data_url") or payload.get("photo_url"):
            incoming_photo = str(payload.get("photo_data_url") or payload.get("photo_url") or "").strip()
            if incoming_photo:
                if incoming_photo.startswith("data:image/") and "," in incoming_photo:
                    ref_id = new_student_id or str(existing["id"])
                    photo_url, photo_b64 = _normalize_data_url_photo(incoming_photo, ref_id)
                else:
                    photo_url = incoming_photo

        existing_pwd = existing.get("password") or ""
        if "password" in payload and str(payload.get("password") or "").strip():
            req_pwd = str(payload["password"]).strip()
            if (
                req_pwd == existing_pwd
                and new_student_id
                and new_student_id != old_student_id
            ):
                password = generate_student_passcode(name, new_student_id, contact)
            else:
                password = req_pwd
        elif new_student_id and new_student_id != old_student_id:
            password = generate_student_passcode(name, new_student_id, contact)
        else:
            password = existing_pwd or generate_student_passcode(
                name, new_student_id, contact
            )

        active_month = get_active_month(payload.get("month"))

        extra_updates: dict[str, Any] = {}
        for opt_key in (
            "mother_name",
            "guardian_contact",
            "guardian_occupation",
            "gender",
            "whatsapp_number",
            "email",
            "pin_code",
            "qualification",
            "medium",
            "religion",
            "class_timing",
            "course_name",
        ):
            if opt_key in payload:
                extra_updates[opt_key] = str(payload.get(opt_key) or "").strip()

        try:
            row = self._db["students"].find_one_and_update(
                {"id": student_uuid_str},
                {
                    "$set": {
                        "name": name,
                        "student_id": new_student_id,
                        "password": password,
                        "parent_name": parent_name,
                        "dob": dob,
                        "contact_number": contact,
                        "address": address,
                        "course": course,
                        "batch": course,
                        "admission_date": admission_date,
                        "monthly_fee": monthly_fee,
                        "month": active_month,
                        "photo_url": photo_url,
                        "photo_b64": photo_b64,
                        "active": is_active,
                        "status": "ACTIVE" if is_active else "INACTIVE",
                        **extra_updates,
                    }
                },
                return_document=ReturnDocument.AFTER,
            )
        except DuplicateKeyError as exc:
            raise ConflictError(
                f"Student ID '{new_student_id}' is already in use."
            ) from exc

        if new_student_id != old_student_id:
            self._db["fee_payments"].update_many(
                {
                    "$or": [
                        {"student_key": student_uuid_str},
                        *(
                            [{"student_id": old_student_id}]
                            if old_student_id
                            else []
                        ),
                    ]
                },
                {
                    "$set": {
                        "student_key": student_uuid_str,
                        "student_id": new_student_id,
                    }
                },
            )

        if "fee_status" in payload and payload["fee_status"] is not None:
            self._set_month_payment_status(
                student_uuid_str=student_uuid_str,
                student_id_code=new_student_id,
                month_year=active_month,
                status=str(payload["fee_status"]),
                amount=monthly_fee,
            )

        return self._build_student_payload(
            dict(row), include_payments=True, active_month=active_month
        )

    def delete(self, student_identifier: str | UUID) -> dict[str, Any]:
        existing = self._fetch_raw_student(student_identifier)
        s_uuid = str(existing["id"])
        code = existing.get("student_id") or ""
        self._db["students"].delete_one({"id": s_uuid})
        self._db["fee_payments"].delete_many(
            {
                "$or": [
                    {"student_key": s_uuid},
                    *([{"student_id": code}] if code else []),
                ]
            }
        )
        return {"deleted": True, "id": s_uuid, "student_id": code}

    def upload_photo(
        self,
        actor: CurrentUser,
        student_identifier: str | UUID,
        *,
        filename: str,
        content_type: str | None,
        data: bytes,
    ) -> dict[str, Any]:
        row = self._fetch_raw_student(student_identifier)
        assert_student_self_or_staff(
            actor,
            student_uuid=UUID(str(row["id"])),
            student_id_code=row.get("student_id"),
        )
        normalized_jpeg = _validate_and_normalize_photo(data, content_type)
        ref_id = row.get("student_id") or str(row["id"])
        safe_code = re.sub(r"[^A-Za-z0-9_-]", "_", ref_id)
        storage_key = f"{safe_code}.jpg"

        if self._storage is not None:
            try:
                self._storage.put(
                    bucket="student-photos",
                    key=storage_key,
                    data=normalized_jpeg,
                    content_type="image/jpeg",
                )
            except Exception:
                # MongoDB Atlas `photo_b64` is the primary durable store; never fail upload on local disk issues
                pass

        b64_jpeg = base64.b64encode(normalized_jpeg).decode("ascii")
        photo_url = f"/api/v1/students/{ref_id}/photo?v={int(time.time())}"
        updated = self._db["students"].find_one_and_update(
            {"id": str(row["id"])},
            {
                "$set": {
                    "photo_url": photo_url,
                    "photo_b64": b64_jpeg,
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        return self._build_student_payload(dict(updated), include_payments=True)

    def get_photo_bytes(self, student_identifier: str | UUID) -> tuple[bytes, str]:
        row = self._fetch_raw_student(student_identifier)
        if row.get("photo_b64"):
            try:
                return base64.b64decode(row["photo_b64"]), "image/jpeg"
            except Exception:
                pass
        if isinstance(row.get("photo_url"), str) and row["photo_url"].startswith(
            "data:image/"
        ):
            try:
                _, b64_part = row["photo_url"].split(",", 1)
                return base64.b64decode(b64_part), "image/jpeg"
            except Exception:
                pass

        ref_id = row.get("student_id") or str(row["id"])
        safe_code = re.sub(r"[^A-Za-z0-9_-]", "_", ref_id)
        storage_key = f"{safe_code}.jpg"

        if self._storage is not None:
            try:
                raw_bytes = self._storage.get(bucket="student-photos", key=storage_key)
                return raw_bytes, "image/jpeg"
            except Exception:
                pass

        return (
            _render_fallback_avatar(row["name"], row.get("student_id") or ""),
            "image/png",
        )
