"""Institute Management Service for Brightway Computer Education:
1. Fee Admin Management (Super Admin vs. Fee Admin — create with full_name, admin_id, email, initial password, contact_number; password reset; activate/deactivate; permanent removal preserving historical invoices)
2. Monthly Absence Tracker (`ABSENT FOR MONTH`, `PENDING CONFIRMATION`, consecutive absence detection, fee exemption, teacher notifications & delivery logs)
3. Cash Flow Management (Super Admin only — Daily, Monthly, Yearly Income vs. Expenses)
4. Online Admission Form Submission & Super Admin Approval (supports both CERT RGVCSM & NON-CERT Brightway forms)
5. Year-Wise Student Photo Album Management
6. System ON/OFF Controls, Activity Audit Logs & Full Database Backup
"""

import re
import urllib.parse
from datetime import UTC, datetime
from decimal import Decimal
from typing import Any
from uuid import uuid4

import httpx
from pymongo import ASCENDING, ReturnDocument

from app.config import get_settings
from app.core.constants import MONTH_NAMES, Role, format_month_label, get_active_month
from app.core.errors import (
    ConflictError,
    NotFoundError,
    ValidationError,
)
from app.core.passwords import (
    generate_student_passcode,
    hash_password,
)
from app.core.permissions import assert_admin, assert_super_admin
from app.core.security import CurrentUser

DEFAULT_SYSTEM_SETTINGS: dict[str, Any] = {
    "key": "global",
    "online_admissions_enabled": True,
    "online_fee_payment_enabled": True,
    "student_id_download_enabled": True,
    "photo_albums_visible_to_students": True,
    "fee_reminders_enabled": True,
    "institute_name": "BRIGHTWAY COMPUTER EDUCATION",
    "institute_address": "18, Rajdanga Gold Park, Kolkata - 700 107 | Centre Code: WB-631 (Kasba - Nabapally)",
    "institute_phone": "+91 8013554924",
    "rgycsm_affiliation": "Affiliated to RGYCSM (rgycsm.org) • An ISO 9001:2015 Certified Organization",
}


def _prev_month_key(ym: str) -> str:
    parts = (ym or get_active_month()).split("-")
    if len(parts) != 2:
        return ym
    y, m = int(parts[0]), int(parts[1])
    if m == 1:
        return f"{y - 1}-12"
    return f"{y}-{m - 1:02d}"


class ManagementService:
    def __init__(self, conn: Any) -> None:
        self._db = conn

    # -------------------------------------------------------------------------
    # Activity Audit Log
    # -------------------------------------------------------------------------
    def log_activity(
        self,
        actor: CurrentUser | None,
        action: str,
        target: str,
        details: dict[str, Any] | str | None = None,
    ) -> None:
        detail_str = (
            details
            if isinstance(details, str)
            else (
                ", ".join(f"{k}={v}" for k, v in (details or {}).items())
                if isinstance(details, dict)
                else ""
            )
        )
        doc = {
            "id": str(uuid4()),
            "actor": (actor.full_name or actor.identifier) if actor else "PUBLIC",
            "actor_admin_id": (actor.admin_id or actor.identifier) if actor else "PUBLIC",
            "actor_role": actor.role.value if actor else "PUBLIC",
            "role": actor.role.value if actor else "PUBLIC",
            "action": action,
            "target": target,
            "details": detail_str,
            "raw_details": details if isinstance(details, dict) else {"note": detail_str},
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["activity_logs"].insert_one(doc)

    def list_activity_logs(self, limit: int = 100) -> list[dict[str, Any]]:
        rows = list(
            self._db["activity_logs"]
            .find({}, {"_id": 0})
            .sort([("created_at", -1)])
            .limit(max(1, min(limit, 500)))
        )
        normalized: list[dict[str, Any]] = []
        for r in rows:
            raw_det = r.get("details")
            if isinstance(raw_det, dict):
                det_str = ", ".join(f"{k}={v}" for k, v in raw_det.items())
            elif raw_det is None:
                det_str = ""
            else:
                det_str = str(raw_det)
            normalized.append(
                {
                    **r,
                    "actor": str(
                        r.get("actor")
                        or r.get("actor_name")
                        or r.get("actor_id")
                        or "PUBLIC"
                    ),
                    "actor_admin_id": str(
                        r.get("actor_admin_id")
                        or r.get("actor_id")
                        or ""
                    ),
                    "role": str(
                        r.get("role")
                        or r.get("actor_role")
                        or "PUBLIC"
                    ),
                    "action": str(r.get("action") or ""),
                    "target": str(r.get("target") or ""),
                    "details": det_str,
                    "created_at": str(r.get("created_at") or ""),
                }
            )
        return normalized

    # -------------------------------------------------------------------------
    # System ON/OFF Settings
    # -------------------------------------------------------------------------
    def get_system_settings(self) -> dict[str, Any]:
        doc = self._db["system_settings"].find_one({"key": "global"})
        if not doc:
            doc = {
                **DEFAULT_SYSTEM_SETTINGS,
                "updated_at": datetime.now(tz=UTC).isoformat(),
            }
            self._db["system_settings"].insert_one(doc)
        out = {**DEFAULT_SYSTEM_SETTINGS, **doc}
        out.pop("_id", None)
        out.pop("cashflow_password_hash", None)
        return out

    def update_system_settings(
        self, actor: CurrentUser, payload: dict[str, Any]
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        current = self._db["system_settings"].find_one({"key": "global"}) or {}
        allowed_bools = (
            "online_admissions_enabled",
            "online_fee_payment_enabled",
            "student_id_download_enabled",
            "photo_albums_visible_to_students",
            "fee_reminders_enabled",
        )
        allowed_strs = (
            "institute_name",
            "institute_address",
            "institute_phone",
            "rgycsm_affiliation",
        )
        updates: dict[str, Any] = {}
        for k in allowed_bools:
            if k in payload and payload[k] is not None:
                updates[k] = bool(payload[k])
        for k in allowed_strs:
            if k in payload and payload[k] is not None:
                updates[k] = str(payload[k]).strip()

        updates["updated_at"] = datetime.now(tz=UTC).isoformat()
        self._db["system_settings"].update_one(
            {"key": "global"},
            {"$set": {**DEFAULT_SYSTEM_SETTINGS, **current, **updates}},
            upsert=True,
        )
        self.log_activity(actor, "UPDATE_SYSTEM_SETTINGS", "global", updates)
        return self.get_system_settings()

    # -------------------------------------------------------------------------
    # Section 3: Fee Admin Account Management (Super Admin Only)
    # -------------------------------------------------------------------------
    def _format_admin_doc(self, r: dict[str, Any]) -> dict[str, Any]:
        role_val = r.get("role", "ADMIN")
        is_super = role_val == "SUPER_ADMIN"
        adm_id = (
            r.get("admin_id")
            or ("SUPERADMIN" if is_super else r.get("username") or "ADM001")
        )
        full_name = (
            r.get("full_name")
            or r.get("display_name")
            or ("Abhijit Paul" if is_super else r.get("username") or "Fee Admin")
        )
        return {
            "id": str(r["id"]),
            "admin_id": adm_id,
            "username": r.get("username") or adm_id,
            "full_name": full_name,
            "display_name": full_name,
            "email": r.get("email")
            or ("rgycsm.kolkata@gmail.com" if is_super else f"{adm_id.lower()}@brightway.edu.in"),
            "contact_number": r.get("contact_number") or "",
            "role": role_val,
            "role_label": "SUPER ADMIN" if is_super else "FEE ADMIN",
            "active": r.get("active") is not False,
            "created_at": (
                r["created_at"].isoformat()
                if isinstance(r.get("created_at"), datetime)
                else str(r.get("created_at") or "")
            ),
        }

    def list_admins(self, actor: CurrentUser) -> list[dict[str, Any]]:
        assert_super_admin(actor)
        rows = list(
            self._db["admins"]
            .find({}, {"_id": 0, "password_hash": 0})
            .sort([("created_at", ASCENDING)])
        )
        return [self._format_admin_doc(r) for r in rows]

    def _sync_admins_to_bundled_seed(self) -> None:
        """Persist current `admins` collection into bundled seed_data.json so newly created
        Fee Admins and password/status updates survive restarts and are never purged.
        """
        try:
            import json
            from pathlib import Path

            seed_path = Path(__file__).resolve().parents[1] / "db" / "seed_data.json"
            if seed_path.exists():
                raw = json.loads(seed_path.read_text(encoding="utf-8"))
                live_admins = list(self._db["admins"].find({}, {"_id": 0}))
                for a in live_admins:
                    if isinstance(a.get("created_at"), datetime):
                        a["created_at"] = a["created_at"].isoformat()
                    if isinstance(a.get("updated_at"), datetime):
                        a["updated_at"] = a["updated_at"].isoformat()
                raw["admins"] = live_admins
                seed_path.write_text(json.dumps(raw), encoding="utf-8")
        except Exception:
            pass

    def create_admin(
        self, actor: CurrentUser, payload: dict[str, Any]
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        full_name = str(
            payload.get("full_name")
            or payload.get("display_name")
            or payload.get("username")
            or ""
        ).strip()
        admin_id = str(
            payload.get("admin_id") or payload.get("username") or ""
        ).strip().upper()
        email = str(payload.get("email") or "").strip().lower()
        password = str(payload.get("password") or "").strip()
        contact_number = str(payload.get("contact_number") or "").strip()
        role_str = str(payload.get("role") or "ADMIN").strip().upper()
        if role_str == "FEE_ADMIN" or role_str == "FEE ADMIN":
            role_str = Role.ADMIN.value

        if not admin_id or len(admin_id) < 3:
            raise ValidationError("Unique Admin ID must be at least 3 characters (e.g. ADM001).")
        if not full_name:
            full_name = admin_id
        if not email:
            email = f"{admin_id.lower()}@brightway.edu.in"
        if not password or len(password) < 6:
            raise ValidationError("Initial password must be at least 6 characters.")
        if role_str not in (Role.SUPER_ADMIN.value, Role.ADMIN.value):
            raise ValidationError("Role must be SUPER_ADMIN or ADMIN (Fee Admin).")

        rx_id = {"$regex": f"^{re.escape(admin_id)}$", "$options": "i"}
        rx_email = {"$regex": f"^{re.escape(email)}$", "$options": "i"}
        existing = self._db["admins"].find_one(
            {
                "$or": [
                    {"admin_id": rx_id},
                    {"username": rx_id},
                    {"email": rx_email},
                ]
            }
        )
        if existing:
            raise ConflictError(
                f"An administrator with Admin ID '{admin_id}' or email '{email}' already exists."
            )

        now_dt = datetime.now(tz=UTC)
        new_doc = {
            "id": str(uuid4()),
            "admin_id": admin_id,
            "username": admin_id,
            "full_name": full_name,
            "display_name": full_name,
            "email": email,
            "contact_number": contact_number,
            "password_hash": hash_password(password),
            "role": role_str,
            "active": True,
            "permanent": True,
            "protected_from_reset": True,
            "created_at": now_dt,
            "updated_at": now_dt.isoformat(),
        }
        self._db["admins"].insert_one(new_doc)
        self._sync_admins_to_bundled_seed()
        self.log_activity(
            actor,
            "CREATE_FEE_ADMIN",
            f"{full_name} ({admin_id})",
            {"email": email, "role": role_str, "permanent": True},
        )
        return self._format_admin_doc(new_doc)

    def _find_target_admin(self, admin_identifier: str) -> dict[str, Any]:
        clean = admin_identifier.strip()
        rx = {"$regex": f"^{re.escape(clean)}$", "$options": "i"}
        target = self._db["admins"].find_one(
            {
                "$or": [
                    {"id": clean},
                    {"admin_id": rx},
                    {"username": rx},
                    {"email": rx},
                ]
            }
        )
        if not target:
            raise NotFoundError("admin", admin_identifier)
        return target

    def reset_admin_password(
        self, actor: CurrentUser, admin_identifier: str, new_password: str
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        if not new_password or len(new_password.strip()) < 6:
            raise ValidationError("New password must be at least 6 characters.")
        target = self._find_target_admin(admin_identifier)
        new_hash = hash_password(new_password.strip())
        now_iso = datetime.now(tz=UTC).isoformat()

        or_clauses: list[dict[str, Any]] = [{"id": str(target["id"])}]
        if target.get("admin_id"):
            rx_aid = {
                "$regex": f"^{re.escape(str(target['admin_id']))}$",
                "$options": "i",
            }
            or_clauses.extend([{"admin_id": rx_aid}, {"username": rx_aid}])
        if target.get("email"):
            rx_em = {
                "$regex": f"^{re.escape(str(target['email']))}$",
                "$options": "i",
            }
            or_clauses.append({"email": rx_em})

        self._db["admins"].update_many(
            {"$or": or_clauses},
            {
                "$set": {
                    "password_hash": new_hash,
                    "must_change_password": False,
                    "updated_at": now_iso,
                }
            },
        )
        try:
            import json
            from app.config import BACKEND_DIR

            seed_path = BACKEND_DIR / "app" / "db" / "seed_data.json"
            if seed_path.exists():
                raw = json.loads(seed_path.read_text(encoding="utf-8"))
                live_admins = list(self._db["admins"].find({}, {"_id": 0}))
                for a in live_admins:
                    if isinstance(a.get("created_at"), datetime):
                        a["created_at"] = a["created_at"].isoformat()
                    if isinstance(a.get("updated_at"), datetime):
                        a["updated_at"] = a["updated_at"].isoformat()
                raw["admins"] = live_admins
                seed_path.write_text(json.dumps(raw), encoding="utf-8")
        except Exception:
            pass

        self.log_activity(
            actor,
            "RESET_FEE_ADMIN_PASSWORD",
            target.get("admin_id") or target.get("username", admin_identifier),
        )
        return {
            "reset": True,
            "admin_id": target.get("admin_id") or target.get("username"),
        }

    def update_admin(
        self, actor: CurrentUser, admin_identifier: str, payload: dict[str, Any]
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        target = self._find_target_admin(admin_identifier)
        target_uuid = str(target["id"])

        new_full_name = str(
            payload.get("full_name")
            or payload.get("display_name")
            or target.get("full_name")
            or target.get("display_name")
            or ""
        ).strip()
        new_admin_id = str(
            payload.get("admin_id")
            or target.get("admin_id")
            or target.get("username")
            or ""
        ).strip().upper()
        new_email = str(
            payload.get("email") or target.get("email") or ""
        ).strip().lower()
        new_contact = (
            str(payload.get("contact_number") or "").strip()
            if "contact_number" in payload
            else (target.get("contact_number") or "")
        )

        if not new_admin_id or len(new_admin_id) < 3:
            raise ValidationError("Admin ID must be at least 3 characters.")
        if not new_full_name:
            new_full_name = new_admin_id
        if not new_email or "@" not in new_email:
            raise ValidationError("A valid email address is required.")

        rx_id = {"$regex": f"^{re.escape(new_admin_id)}$", "$options": "i"}
        rx_email = {"$regex": f"^{re.escape(new_email)}$", "$options": "i"}
        dup = self._db["admins"].find_one(
            {
                "id": {"$ne": target_uuid},
                "$or": [
                    {"admin_id": rx_id},
                    {"username": rx_id},
                    {"email": rx_email},
                ],
            }
        )
        if dup:
            raise ConflictError(
                f"Another administrator already uses Admin ID '{new_admin_id}' or email '{new_email}'."
            )

        updated = self._db["admins"].find_one_and_update(
            {"id": target_uuid},
            {
                "$set": {
                    "full_name": new_full_name,
                    "display_name": new_full_name,
                    "admin_id": new_admin_id,
                    "username": new_admin_id
                    if target.get("username") != "BWADMIN"
                    else "BWADMIN",
                    "email": new_email,
                    "contact_number": new_contact,
                    "updated_at": datetime.now(tz=UTC).isoformat(),
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        self._sync_admins_to_bundled_seed()
        self.log_activity(
            actor,
            "UPDATE_FEE_ADMIN",
            f"{new_full_name} ({new_admin_id})",
            {"email": new_email},
        )
        return self._format_admin_doc(updated)

    def set_admin_active_status(
        self, actor: CurrentUser, admin_identifier: str, active: bool
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        target = self._find_target_admin(admin_identifier)
        if (
            target.get("username", "").upper() == "BWADMIN"
            or target.get("role") == Role.SUPER_ADMIN.value
            and not active
        ):
            raise ValidationError("Primary Super Admin account cannot be deactivated.")
        updated = self._db["admins"].find_one_and_update(
            {"id": str(target["id"])},
            {
                "$set": {
                    "active": bool(active),
                    "updated_at": datetime.now(tz=UTC).isoformat(),
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        self._sync_admins_to_bundled_seed()
        self.log_activity(
            actor,
            "SET_ADMIN_STATUS",
            target.get("admin_id") or target.get("username", admin_identifier),
            {"active": bool(active)},
        )
        return self._format_admin_doc(updated)

    def delete_admin(self, actor: CurrentUser, admin_identifier: str) -> dict[str, Any]:
        """Permanently remove a Fee Admin's login account from `admins` while keeping all
        historical invoices, payments, absence records, and audit logs 100% intact.
        Strictly restricted to SUPER_ADMIN role.
        """
        assert_super_admin(actor)
        target = self._find_target_admin(admin_identifier)
        if (
            target.get("username", "").upper() == "BWADMIN"
            or str(target["id"]) == str(actor.id)
        ):
            raise ValidationError(
                "Primary Super Admin account (BWADMIN) or your own active account cannot be deleted."
            )
        self._db["admins"].delete_one({"id": str(target["id"])})
        self._sync_admins_to_bundled_seed()
        adm_code = target.get("admin_id") or target.get("username")
        self.log_activity(
            actor,
            "REMOVE_FEE_ADMIN",
            f"{target.get('full_name') or adm_code} ({adm_code})",
            {"historical_invoices_preserved": True},
        )
        return {
            "deleted": True,
            "id": str(target["id"]),
            "admin_id": adm_code,
            "username": target.get("username"),
            "historical_records_intact": True,
        }

    # -------------------------------------------------------------------------
    # Section 4: Monthly Absence Tracker & Teacher Notifications
    # -------------------------------------------------------------------------
    def _send_teacher_absence_notification(
        self,
        *,
        actor: CurrentUser,
        student_name: str,
        student_id: str,
        month_year: str,
        month_label: str,
        teacher_name: str,
        teacher_contact: str,
    ) -> dict[str, Any]:
        admin_name = actor.full_name or "Abhijit Paul"
        admin_code = actor.admin_id or actor.identifier or "SUPERADMIN"
        message = (
            f"BRIGHTWAY COMPUTER EDUCATION — Monthly Absence Confirmation:\n\n"
            f"Dear {teacher_name},\n"
            f"This is to confirm that your reported monthly absence has been officially recorded:\n\n"
            f"• Student Name: {student_name}\n"
            f"• Student ID: {student_id or 'Unassigned'}\n"
            f"• Absence Month: {month_label} ({month_year})\n"
            f"• Status Confirmed: ABSENT FOR MONTH (Fee Exempted)\n"
            f"• Recorded By: {admin_name} (Admin ID: {admin_code})\n"
        )
        digits = "".join(ch for ch in (teacher_contact or "") if ch.isdigit())
        phone_e164 = f"91{digits[-10:]}" if len(digits) >= 10 else ""
        wa_url = (
            f"https://wa.me/{phone_e164}?text={urllib.parse.quote(message)}"
            if phone_e164 and digits[-10:] != "0000000000"
            else None
        )

        settings = get_settings()
        wa_token = settings.whatsapp_access_token.get_secret_value().strip()
        wa_phone_id = (settings.whatsapp_phone_number_id or "").strip()
        delivery_status = "LOGGED_AND_READY"
        provider_id: str | None = None

        if (
            phone_e164
            and settings.whatsapp_provider == "meta"
            and wa_token
            and wa_phone_id
        ):
            try:
                msg_url = f"https://graph.facebook.com/{settings.whatsapp_api_version}/{wa_phone_id}/messages"
                resp = httpx.post(
                    msg_url,
                    headers={"Authorization": f"Bearer {wa_token}"},
                    json={
                        "messaging_product": "whatsapp",
                        "to": phone_e164,
                        "type": "text",
                        "text": {"body": message},
                    },
                    timeout=6.0,
                )
                if resp.status_code in (200, 201):
                    delivery_status = "SENT"
                    msgs = resp.json().get("messages") or []
                    provider_id = msgs[0].get("id") if msgs else None
            except Exception:
                delivery_status = "MANUAL_FALLBACK_READY"
        elif wa_url:
            delivery_status = "MANUAL_FALLBACK_READY"

        notif_doc = {
            "id": str(uuid4()),
            "type": "TEACHER_MONTHLY_ABSENCE_CONFIRMATION",
            "teacher_name": teacher_name,
            "teacher_contact": teacher_contact,
            "student_name": student_name,
            "student_id": student_id,
            "month_year": month_year,
            "month_label": month_label,
            "confirmed_status": "ABSENT FOR MONTH",
            "admin_name": admin_name,
            "admin_id": admin_code,
            "admin_role": actor.role_display,
            "delivery_status": delivery_status,
            "provider_message_id": provider_id,
            "whatsapp_url": wa_url,
            "message": message,
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["notification_logs"].insert_one(notif_doc)
        notif_doc.pop("_id", None)
        return notif_doc

    def record_monthly_absence(
        self, actor: CurrentUser, payload: dict[str, Any]
    ) -> dict[str, Any]:
        """Record a student's full-month absence (`ABSENT FOR MONTH` or `PENDING CONFIRMATION`).
        Enforces Section 4 rules:
        1. Month is marked ABSENT FOR MONTH (or PENDING CONFIRMATION).
        2. Month fee does not appear as UNPAID.
        3. Student is not treated as having paid (amount_paid = 0).
        4. No PAID invoice is generated.
        5. Separate absence record is maintained in `monthly_absences`.
        6. Teacher receives confirmation notification with Student Name, ID, Month, Status, Admin Name & Admin ID.
        7. Never automatically carries over to the next month.
        8. Never simultaneously PAID and ABSENT FOR MONTH.
        """
        assert_admin(actor)
        student_identifier = str(
            payload.get("student_id") or payload.get("student_key") or ""
        ).strip()
        if not student_identifier:
            raise ValidationError("Student ID or student selection is required.")

        student = self._db["students"].find_one({"id": student_identifier})
        if not student:
            rx = {"$regex": f"^{re.escape(student_identifier)}$", "$options": "i"}
            student = self._db["students"].find_one(
                {"$or": [{"student_id": rx}, {"name": rx}]}
            )
        if not student:
            raise NotFoundError("student", student_identifier)

        student_uuid_str = str(student["id"])
        student_code = student.get("student_id") or ""
        student_name = student["name"]
        course = student.get("course") or student.get("batch") or "CERT"
        month_year = get_active_month(payload.get("month_year") or payload.get("month"))
        month_label = format_month_label(month_year)

        status_val = str(payload.get("status") or "ABSENT FOR MONTH").strip().upper()
        if status_val not in ("ABSENT FOR MONTH", "PENDING CONFIRMATION"):
            status_val = "ABSENT FOR MONTH"

        teacher_name = str(
            payload.get("reported_by_teacher")
            or payload.get("teacher_name")
            or "Course Faculty"
        ).strip()
        teacher_contact = str(payload.get("teacher_contact") or "").strip()
        reason = str(
            payload.get("reason") or "Not attending classes for the entire month"
        ).strip()
        remarks = str(payload.get("remarks") or "").strip()

        # Check existing payment for that month: cannot simultaneously be PAID and ABSENT FOR MONTH
        existing_fp = self._db["fee_payments"].find_one(
            {
                "$or": [
                    {"student_key": student_uuid_str, "month_year": month_year},
                    *(
                        [{"student_id": student_code, "month_year": month_year}]
                        if student_code
                        else []
                    ),
                ]
            }
        )
        if existing_fp and existing_fp.get("status") == "PAID":
            raise ConflictError(
                f"Cannot mark {student_name} as {status_val} for {month_label} because this month is already marked PAID."
            )

        admin_name = actor.full_name or "Abhijit Paul"
        admin_code = actor.admin_id or actor.identifier or "SUPERADMIN"
        admin_role = actor.role_display
        now_iso = datetime.now(tz=UTC).isoformat()
        exempt_amt = float(student.get("monthly_fee", 600))

        notif_info: dict[str, Any] | None = None
        if status_val == "ABSENT FOR MONTH":
            notif_info = self._send_teacher_absence_notification(
                actor=actor,
                student_name=student_name,
                student_id=student_code,
                month_year=month_year,
                month_label=month_label,
                teacher_name=teacher_name,
                teacher_contact=teacher_contact,
            )

        abs_doc = self._db["monthly_absences"].find_one_and_update(
            {"student_key": student_uuid_str, "month_year": month_year},
            {
                "$set": {
                    "student_key": student_uuid_str,
                    "student_id": student_code,
                    "student_name": student_name,
                    "course": course,
                    "month_year": month_year,
                    "month_label": month_label,
                    "status": status_val,
                    "reported_by_teacher": teacher_name,
                    "teacher_contact": teacher_contact,
                    "reason": reason,
                    "remarks": remarks,
                    "exempted_fee_amount": exempt_amt,
                    "recorded_by_name": admin_name,
                    "recorded_by_admin_id": admin_code,
                    "recorded_by_role": admin_role,
                    "teacher_notification": notif_info,
                    "updated_at": now_iso,
                },
                "$setOnInsert": {
                    "id": str(uuid4()),
                    "created_at": now_iso,
                },
            },
            upsert=True,
            return_document=ReturnDocument.AFTER,
        )
        abs_doc.pop("_id", None)

        # Also update `fee_payments` for this specific month ONLY (never carrying over to next month!)
        # with amount=0, invoice_number=None, status=status_val
        self._db["fee_payments"].find_one_and_update(
            {"student_key": student_uuid_str, "month_year": month_year},
            {
                "$set": {
                    "student_key": student_uuid_str,
                    "student_id": student_code,
                    "student_name": student_name,
                    "course": course,
                    "fee_amount": exempt_amt,
                    "amount": 0.0,
                    "status": status_val,
                    "is_fee_exempt": status_val == "ABSENT FOR MONTH",
                    "invoice_number": None,
                    "payment_mode": "EXEMPT",
                    "received_by": admin_name,
                    "generated_by_name": admin_name,
                    "generated_by_admin_id": admin_code,
                    "generated_by_role": admin_role,
                    "reported_by_teacher": teacher_name,
                    "remarks": f"{status_val} — Reported by {teacher_name}: {reason}",
                    "payment_date": None,
                },
                "$setOnInsert": {
                    "id": str(uuid4()),
                    "month_year": month_year,
                    "razorpay_order_id": None,
                    "razorpay_payment_id": None,
                },
            },
            upsert=True,
        )

        self.log_activity(
            actor,
            "RECORD_MONTHLY_ABSENCE",
            f"{student_name} ({student_code or 'No ID'}) - {month_label}",
            {
                "status": status_val,
                "teacher": teacher_name,
                "reason": reason,
            },
        )
        return abs_doc

    def update_monthly_absence(
        self, actor: CurrentUser, absence_id: str, payload: dict[str, Any]
    ) -> dict[str, Any]:
        assert_admin(actor)
        existing = self._db["monthly_absences"].find_one({"id": absence_id})
        if not existing:
            raise NotFoundError("monthly_absence", absence_id)

        merged_payload = {
            "student_id": existing.get("student_key") or existing.get("student_id"),
            "month_year": payload.get("month_year") or existing.get("month_year"),
            "status": payload.get("status") or "ABSENT FOR MONTH",
            "reported_by_teacher": payload.get("reported_by_teacher")
            or existing.get("reported_by_teacher"),
            "teacher_contact": payload.get("teacher_contact")
            or existing.get("teacher_contact"),
            "reason": payload.get("reason") or existing.get("reason"),
            "remarks": payload.get("remarks")
            if "remarks" in payload
            else existing.get("remarks"),
        }
        return self.record_monthly_absence(actor, merged_payload)

    def delete_monthly_absence(
        self, actor: CurrentUser, absence_id: str, reason: str = "Admin correction"
    ) -> dict[str, Any]:
        """Revoke a monthly absence record and revert that month to UNPAID with an audit log."""
        assert_admin(actor)
        existing = self._db["monthly_absences"].find_one({"id": absence_id})
        if not existing:
            raise NotFoundError("monthly_absence", absence_id)

        s_key = existing.get("student_key")
        m_yr = existing.get("month_year")
        self._db["monthly_absences"].delete_one({"id": absence_id})
        if s_key and m_yr:
            self._db["fee_payments"].delete_many(
                {
                    "student_key": s_key,
                    "month_year": m_yr,
                    "status": {"$in": ["ABSENT FOR MONTH", "PENDING CONFIRMATION"]},
                }
            )
        self.log_activity(
            actor,
            "REVOKE_MONTHLY_ABSENCE",
            f"{existing.get('student_name')} ({m_yr})",
            {"reason": reason},
        )
        return {"deleted": True, "id": absence_id, "reverted_to": "UNPAID"}

    def list_monthly_absences(
        self,
        actor: CurrentUser,
        *,
        month_year: str | None = None,
        year: int | None = None,
        student_name: str | None = None,
        student_id: str | None = None,
        course: str | None = None,
        teacher: str | None = None,
        recorded_by_admin: str | None = None,
        status: str | None = None,
    ) -> dict[str, Any]:
        assert_admin(actor)
        all_absences = list(
            self._db["monthly_absences"]
            .find({}, {"_id": 0})
            .sort([("month_year", -1), ("updated_at", -1)])
        )

        # Build map of student_key -> set of confirmed absent month_years to detect consecutive absences
        absent_months_by_student: dict[str, set[str]] = {}
        for ab in all_absences:
            if ab.get("status") == "ABSENT FOR MONTH":
                sk = str(ab.get("student_key") or ab.get("student_id") or "")
                if sk:
                    absent_months_by_student.setdefault(sk, set()).add(
                        str(ab.get("month_year") or "")
                    )

        consecutive_student_keys: set[str] = set()
        for sk, m_set in absent_months_by_student.items():
            for ym in m_set:
                if _prev_month_key(ym) in m_set:
                    consecutive_student_keys.add(sk)
                    break

        filtered: list[dict[str, Any]] = []
        for ab in all_absences:
            if (
                month_year
                and month_year.strip()
                and month_year.strip().upper() != "ALL"
                and ab.get("month_year") != month_year.strip()
            ):
                continue
            if (
                year is not None
                and not str(ab.get("month_year") or "").startswith(f"{year}-")
            ):
                continue
            if (
                student_name
                and student_name.strip()
                and student_name.strip().lower()
                not in str(ab.get("student_name") or "").lower()
            ):
                continue
            if (
                student_id
                and student_id.strip()
                and student_id.strip().lower()
                not in str(ab.get("student_id") or "").lower()
            ):
                continue
            if (
                course
                and course.strip()
                and course.strip().upper() != "ALL"
                and str(ab.get("course") or "").upper() != course.strip().upper()
            ):
                continue
            if (
                teacher
                and teacher.strip()
                and teacher.strip().lower()
                not in str(ab.get("reported_by_teacher") or "").lower()
            ):
                continue
            if (
                recorded_by_admin
                and recorded_by_admin.strip()
                and recorded_by_admin.strip().lower()
                not in (
                    f"{ab.get('recorded_by_name', '')} {ab.get('recorded_by_admin_id', '')}".lower()
                )
            ):
                continue
            if (
                status
                and status.strip()
                and status.strip().upper() != "ALL"
                and str(ab.get("status") or "").upper() != status.strip().upper()
            ):
                continue

            sk = str(ab.get("student_key") or ab.get("student_id") or "")
            ab_copy = {
                **ab,
                "has_consecutive_absence": sk in consecutive_student_keys,
                "total_absent_months_for_student": len(
                    absent_months_by_student.get(sk, set())
                ),
            }
            filtered.append(ab_copy)

        confirmed_list = [
            x for x in filtered if x.get("status") == "ABSENT FOR MONTH"
        ]
        pending_list = [
            x for x in filtered if x.get("status") == "PENDING CONFIRMATION"
        ]
        total_exempted_amt = sum(
            float(x.get("exempted_fee_amount", 0)) for x in confirmed_list
        )
        consecutive_in_view = {
            str(x.get("student_key") or x.get("student_id"))
            for x in filtered
            if x.get("has_consecutive_absence")
        }

        notif_logs = list(
            self._db["notification_logs"]
            .find({"type": "TEACHER_MONTHLY_ABSENCE_CONFIRMATION"}, {"_id": 0})
            .sort([("created_at", -1)])
            .limit(50)
        )

        return {
            "total_absent_students": len(confirmed_list),
            "total_fee_exempted_students": len(confirmed_list),
            "total_exempted_amount": round(total_exempted_amt, 2),
            "consecutive_absent_students_count": len(consecutive_in_view),
            "pending_confirmation_count": len(pending_list),
            "items": filtered,
            "notification_logs": notif_logs,
        }

    # -------------------------------------------------------------------------
    # Cash Flow Management — SUPER_ADMIN ONLY (Lifetime Statement Starting Dec 2026)
    # -------------------------------------------------------------------------
    CASHFLOW_START_MONTH = "2026-12"

    def verify_cashflow_access(
        self, actor: CurrentUser, supplied_password: str | None = None
    ) -> dict[str, bool]:
        assert_super_admin(actor)
        if supplied_password is not None and supplied_password.strip():
            from app.core.passwords import verify_password

            admin_row = self._db["admins"].find_one({"id": str(actor.id)}) or self._db[
                "admins"
            ].find_one({"role": "SUPER_ADMIN"})
            if admin_row and admin_row.get("password_hash"):
                if not verify_password(
                    supplied_password.strip(), admin_row["password_hash"]
                ):
                    from app.core.errors import AuthenticationError

                    raise AuthenticationError(
                        "Invalid Super Admin password. Access to Cash Flow denied."
                    )
        return {"unlocked": True}

    def set_cashflow_opening_balance(
        self,
        actor: CurrentUser,
        opening_balance: float | None,
        notes: str | None = None,
    ) -> dict[str, Any]:
        """Allow Super Admin to set or reset (None) the verified Opening Balance for December 2026."""
        assert_super_admin(actor)
        now_iso = datetime.now(tz=UTC).isoformat()
        if opening_balance is None:
            self._db["system_settings"].update_one(
                {"id": "global_settings"},
                {
                    "$set": {
                        "cashflow_dec_2026_opening_balance": None,
                        "cashflow_opening_balance_notes": "",
                        "updated_at": now_iso,
                    }
                },
                upsert=True,
            )
            self.log_activity(
                actor,
                "RESET_CASHFLOW_OPENING_BALANCE",
                "Reset December 2026 Opening Balance to auto-computed Nov 2026 closing balance",
                {},
            )
        else:
            val = float(Decimal(str(opening_balance)).quantize(Decimal("0.01")))
            self._db["system_settings"].update_one(
                {"id": "global_settings"},
                {
                    "$set": {
                        "cashflow_dec_2026_opening_balance": val,
                        "cashflow_opening_balance_notes": (notes or "").strip(),
                        "updated_at": now_iso,
                    }
                },
                upsert=True,
            )
            self.log_activity(
                actor,
                "SET_CASHFLOW_OPENING_BALANCE",
                f"Set December 2026 Opening Balance to INR {val:,.2f}",
                {"opening_balance": val, "notes": notes},
            )
        return self.get_cashflow_dashboard(actor)

    def add_other_income(
        self,
        actor: CurrentUser,
        cashflow_password: str | None = None,
        payload: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Record non-tuition / other institutional income starting Dec 2026 onward."""
        assert_super_admin(actor)
        payload = payload or {}
        description = str(
            payload.get("description") or payload.get("title") or ""
        ).strip()
        if not description:
            raise ValidationError("Income description is required.")

        raw_amount = payload.get("amount", 0)
        amount = float(Decimal(str(raw_amount)).quantize(Decimal("0.01")))
        if amount <= 0:
            raise ValidationError("Income amount must be greater than zero.")

        category = str(payload.get("category") or "OTHER_INCOME").strip().upper()
        payment_mode = str(payload.get("payment_mode") or "CASH").strip().upper()
        income_date = str(
            payload.get("income_date")
            or payload.get("transaction_date")
            or datetime.now(tz=UTC).strftime("%Y-%m-%d")
        ).strip()[:10]
        month_year = (
            str(payload.get("month_year") or income_date[:7]).strip()[:7]
            or self.CASHFLOW_START_MONTH
        )
        reference = (
            str(payload.get("reference") or "").strip()
            or f"INC-{month_year}-{uuid4().hex[:6].upper()}"
        )

        doc = {
            "id": str(uuid4()),
            "description": description,
            "category": category,
            "amount": amount,
            "payment_mode": payment_mode,
            "income_date": income_date,
            "month_year": month_year,
            "reference": reference,
            "student_id": str(payload.get("student_id") or "").strip() or None,
            "recorded_by": actor.full_name or actor.identifier or "SUPERADMIN",
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["other_incomes"].insert_one(doc)
        doc.pop("_id", None)
        self.log_activity(
            actor,
            "ADD_OTHER_INCOME",
            description,
            {"amount": amount, "month_year": month_year, "reference": reference},
        )
        return doc

    def delete_other_income(
        self,
        actor: CurrentUser,
        cashflow_password: str | None = None,
        income_id: str = "",
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        existing = self._db["other_incomes"].find_one({"id": income_id})
        if not existing:
            raise NotFoundError("other_income", income_id)
        self._db["other_incomes"].delete_one({"id": income_id})
        self.log_activity(
            actor,
            "DELETE_OTHER_INCOME",
            existing.get("description", income_id),
            {"amount": existing.get("amount")},
        )
        return {"deleted": True, "id": income_id}

    def get_cashflow_dashboard(
        self,
        actor: CurrentUser,
        cashflow_password: str | None = None,
        *,
        year: int | None = None,
        month_year: str | None = None,
        date_str: str | None = None,
        view_mode: str | None = None,
        transaction_type: str | None = None,
        payment_mode: str | None = None,
        student_search: str | None = None,
    ) -> dict[str, Any]:
        """Build the complete Lifetime Cash Flow Statement starting from December 2026 ('2026-12')
        and continuing across all future months and years for the lifetime of the institute.
        """
        assert_super_admin(actor)
        start_month = self.CASHFLOW_START_MONTH  # "2026-12"

        # Purge any residual auto-duplicated CSV-2027 records before computing cash flow
        self._db["fee_payments"].delete_many(
            {
                "month_year": {"$regex": "^2027-"},
                "$or": [
                    {"razorpay_payment_id": {"$regex": "^CSV-2027"}},
                    {"invoice_number": {"$in": [None, ""]}},
                ],
            }
        )

        now_utc = datetime.now(tz=UTC)
        target_date = (
            date_str.strip()
            if (date_str and date_str.strip())
            else now_utc.strftime("%Y-%m-%d")
        )

        # Normalize filter parameters
        norm_view_mode = (view_mode or "LIFETIME").strip().upper()
        if norm_view_mode not in ("LIFETIME", "YEAR", "MONTH"):
            norm_view_mode = "LIFETIME"

        selected_year = int(year) if (year and int(year) >= 2026) else 2026
        raw_month = (month_year or "").strip()
        if raw_month and raw_month.upper() != "ALL":
            if "-" in raw_month:
                target_month = raw_month[:7]
            elif raw_month.isdigit() and 1 <= int(raw_month) <= 12:
                target_month = f"{selected_year}-{int(raw_month):02d}"
            else:
                target_month = start_month
            if target_month < start_month:
                target_month = start_month
        else:
            target_month = start_month

        filter_month: str | None = None
        if norm_view_mode == "MONTH":
            filter_month = target_month
        elif raw_month and raw_month.upper() != "ALL" and norm_view_mode != "LIFETIME":
            filter_month = target_month

        norm_tx_type = (transaction_type or "ALL").strip().upper()
        norm_pay_mode = (payment_mode or "ALL").strip().upper()
        norm_student_q = (student_search or "").strip().lower()

        # Fetch all students for fast lookup of student name & student_id
        students_by_uuid: dict[str, dict[str, Any]] = {}
        students_by_code: dict[str, dict[str, Any]] = {}
        for s in self._db["students"].find(
            {},
            {"_id": 0, "id": 1, "student_id": 1, "name": 1, "course": 1, "batch": 1},
        ):
            s_uid = str(s.get("id") or "")
            s_code = str(s.get("student_id") or "").strip()
            if s_uid:
                students_by_uuid[s_uid] = s
            if s_code:
                students_by_code[s_code.upper()] = s

        # Fetch all verified PAID / PARTIALLY PAID fee_payments
        paid_fps = list(
            self._db["fee_payments"].find(
                {"status": {"$in": ["PAID", "PARTIALLY PAID"]}}, {"_id": 0}
            )
        )
        all_other_incomes = list(
            self._db["other_incomes"].find({}, {"_id": 0}).sort([("income_date", -1)])
        )
        all_expenses = list(
            self._db["expenses"].find({}, {"_id": 0}).sort([("expense_date", -1)])
        )

        # 1. Calculate Verified Pre-December 2026 Historical Balance (up to November 2026, < '2026-12')
        pre_dec_2026_fee_income = Decimal("0.00")
        pre_dec_2026_other_income = Decimal("0.00")
        pre_dec_2026_expenses = Decimal("0.00")

        post_start_fps: list[dict[str, Any]] = []
        for fp in paid_fps:
            amt = Decimal(str(fp.get("amount", 0))).quantize(Decimal("0.01"))
            if amt <= Decimal("0.00"):
                continue
            m_yr = str(fp.get("month_year") or "").strip()[:7]
            if not m_yr or len(m_yr) != 7 or "-" not in m_yr:
                p_dt = fp.get("payment_date")
                p_dt_str = (
                    p_dt.strftime("%Y-%m-%d")
                    if isinstance(p_dt, datetime)
                    else str(p_dt or "")[:10]
                )
                m_yr = p_dt_str[:7] if len(p_dt_str) >= 7 else start_month

            if m_yr < start_month:
                pre_dec_2026_fee_income += amt
            else:
                post_start_fps.append((m_yr, amt, fp))

        post_start_other_incomes: list[tuple[str, Decimal, dict[str, Any]]] = []
        for inc in all_other_incomes:
            amt = Decimal(str(inc.get("amount", 0))).quantize(Decimal("0.01"))
            if amt <= Decimal("0.00"):
                continue
            inc_date = str(inc.get("income_date") or "")[:10]
            m_yr = str(inc.get("month_year") or inc_date[:7]).strip()[:7]
            if not m_yr or len(m_yr) != 7:
                m_yr = start_month
            if m_yr < start_month:
                pre_dec_2026_other_income += amt
            else:
                post_start_other_incomes.append((m_yr, amt, inc))

        post_start_expenses: list[tuple[str, Decimal, dict[str, Any]]] = []
        for exp in all_expenses:
            amt = Decimal(str(exp.get("amount", 0))).quantize(Decimal("0.01"))
            if amt <= Decimal("0.00"):
                continue
            e_date = str(exp.get("expense_date") or "")[:10]
            e_month = e_date[:7] if len(e_date) >= 7 else start_month
            if e_month < start_month:
                pre_dec_2026_expenses += amt
            else:
                post_start_expenses.append((e_month, amt, exp))

        computed_pre_dec_balance = (
            pre_dec_2026_fee_income + pre_dec_2026_other_income - pre_dec_2026_expenses
        ).quantize(Decimal("0.01"))

        settings_doc = (
            self._db["system_settings"].find_one({"id": "global_settings"}) or {}
        )
        custom_opening_raw = settings_doc.get("cashflow_dec_2026_opening_balance")
        has_custom_opening = custom_opening_raw is not None
        opening_balance_dec_2026 = (
            Decimal(str(custom_opening_raw)).quantize(Decimal("0.01"))
            if has_custom_opening
            else computed_pre_dec_balance
        )
        opening_balance_notes = str(
            settings_doc.get("cashflow_opening_balance_notes") or ""
        )

        # 2. Determine dynamic lifetime month range starting from 2026-12 through all active/future years
        recorded_months: set[str] = {start_month, target_month}
        for m_yr, _, _ in post_start_fps:
            recorded_months.add(m_yr)
        for m_yr, _, _ in post_start_other_incomes:
            recorded_months.add(m_yr)
        for m_yr, _, _ in post_start_expenses:
            recorded_months.add(m_yr)

        max_recorded_year = max(
            int(m.split("-")[0])
            for m in recorded_months
            if "-" in m and m.split("-")[0].isdigit()
        )
        current_wall_year = max(now_utc.year, 2026)
        horizon_year = max(max_recorded_year, selected_year, current_wall_year + 1)

        # Build ordered list of all months from 2026-12 through horizon_year-12
        all_lifetime_months: list[str] = ["2026-12"]
        for yr in range(2027, horizon_year + 1):
            for m_num in range(1, 13):
                all_lifetime_months.append(f"{yr}-{m_num:02d}")

        # Available years in UI selector (starts at 2026, extends dynamically with no fixed cap)
        available_years = list(range(2026, max(horizon_year + 2, 2030)))

        # Initialize monthly buckets
        monthly_buckets: dict[str, dict[str, Any]] = {}
        for m_key in all_lifetime_months:
            yr_str, mn_str = m_key.split("-")
            monthly_buckets[m_key] = {
                "month_year": m_key,
                "month_label": format_month_label(m_key),
                "payment_month": MONTH_NAMES.get(mn_str, mn_str),
                "payment_month_num": mn_str,
                "payment_year": int(yr_str),
                "opening_balance": Decimal("0.00"),
                "fee_collection": Decimal("0.00"),
                "cash_income": Decimal("0.00"),
                "online_income": Decimal("0.00"),
                "other_income": Decimal("0.00"),
                "total_income": Decimal("0.00"),
                "total_expenses": Decimal("0.00"),
                "net_cash_flow": Decimal("0.00"),
                "closing_balance": Decimal("0.00"),
                "transaction_count": 0,
            }

        # 3. Build unified chronological transaction ledger starting from 2026-12
        raw_ledger_events: list[dict[str, Any]] = []

        for m_yr, amt, fp in post_start_fps:
            s_key = str(fp.get("student_key") or "")
            s_code = str(fp.get("student_id") or "").strip()
            s_doc = students_by_uuid.get(s_key) or (
                students_by_code.get(s_code.upper()) if s_code else None
            )
            resolved_student_name = (
                str(fp.get("student_name") or "").strip()
                or (str(s_doc.get("name") or "").strip() if s_doc else "")
                or "Enrolled Student"
            )
            resolved_student_id = (
                s_code
                or (str(s_doc.get("student_id") or "").strip() if s_doc else "")
                or "—"
            )
            course_label = (
                str(fp.get("course") or "").strip()
                or (str(s_doc.get("course") or "").strip() if s_doc else "")
                or "CERT"
            )

            raw_mode = str(fp.get("payment_mode") or "").strip().upper()
            ref_id = str(
                fp.get("invoice_number")
                or fp.get("razorpay_payment_id")
                or fp.get("reference")
                or ""
            ).strip()
            if not raw_mode:
                raw_mode = (
                    "RAZORPAY"
                    if str(fp.get("razorpay_payment_id") or "").startswith("pay_")
                    else "CASH"
                )
            is_cash = raw_mode == "CASH"

            p_dt = fp.get("payment_date") or fp.get("invoice_date")
            if isinstance(p_dt, datetime):
                tx_date = p_dt.strftime("%Y-%m-%d")
                tx_sort_ts = p_dt.isoformat()
            else:
                p_str = str(p_dt or "").strip()
                tx_date = p_str[:10] if len(p_str) >= 10 else f"{m_yr}-01"
                tx_sort_ts = p_str or f"{m_yr}-01T00:00:00"

            # Ensure transactions belonging to month_year >= 2026-12 have a transaction date >= 2026-12-01
            if tx_date < "2026-12-01":
                tx_date = f"{m_yr}-01"

            yr_str, mn_str = m_yr.split("-")
            month_name = MONTH_NAMES.get(mn_str, mn_str)

            if m_yr in monthly_buckets:
                b = monthly_buckets[m_yr]
                b["fee_collection"] += amt
                if is_cash:
                    b["cash_income"] += amt
                else:
                    b["online_income"] += amt
                b["transaction_count"] += 1

            raw_ledger_events.append(
                {
                    "id": str(fp.get("id") or uuid4()),
                    "transaction_date": tx_date,
                    "sort_key": (m_yr, tx_date, tx_sort_ts, 0),
                    "transaction_type": "FEE_COLLECTION",
                    "description": f"{resolved_student_name} — Tuition Fee ({month_name} {yr_str})",
                    "student_name": resolved_student_name,
                    "student_id": resolved_student_id,
                    "course": course_label,
                    "payment_month": month_name,
                    "payment_month_num": mn_str,
                    "payment_year": int(yr_str),
                    "month_year": m_yr,
                    "month_label": format_month_label(m_yr),
                    "payment_mode": raw_mode,
                    "reference": ref_id or f"FEE-{m_yr}",
                    "invoice_number": fp.get("invoice_number"),
                    "income_amount_dec": amt,
                    "expense_amount_dec": Decimal("0.00"),
                    "net_cash_flow_dec": amt,
                    "recorded_by": str(
                        fp.get("generated_by_name")
                        or fp.get("received_by")
                        or "Brightway Admin"
                    ),
                }
            )

        for m_yr, amt, inc in post_start_other_incomes:
            inc_date = str(inc.get("income_date") or f"{m_yr}-01")[:10]
            if inc_date < "2026-12-01":
                inc_date = f"{m_yr}-01"
            raw_mode = str(inc.get("payment_mode") or "CASH").strip().upper()
            is_cash = raw_mode == "CASH"
            yr_str, mn_str = m_yr.split("-")
            month_name = MONTH_NAMES.get(mn_str, mn_str)

            if m_yr in monthly_buckets:
                b = monthly_buckets[m_yr]
                b["other_income"] += amt
                if is_cash:
                    b["cash_income"] += amt
                else:
                    b["online_income"] += amt
                b["transaction_count"] += 1

            raw_ledger_events.append(
                {
                    "id": str(inc.get("id") or uuid4()),
                    "transaction_date": inc_date,
                    "sort_key": (
                        m_yr,
                        inc_date,
                        str(inc.get("created_at") or inc_date),
                        1,
                    ),
                    "transaction_type": "OTHER_INCOME",
                    "description": str(inc.get("description") or "Other Income"),
                    "student_name": str(inc.get("description") or "Other Income"),
                    "student_id": str(inc.get("student_id") or "—"),
                    "course": str(inc.get("category") or "OTHER_INCOME"),
                    "payment_month": month_name,
                    "payment_month_num": mn_str,
                    "payment_year": int(yr_str),
                    "month_year": m_yr,
                    "month_label": format_month_label(m_yr),
                    "payment_mode": raw_mode,
                    "reference": str(inc.get("reference") or f"INC-{m_yr}"),
                    "invoice_number": None,
                    "income_amount_dec": amt,
                    "expense_amount_dec": Decimal("0.00"),
                    "net_cash_flow_dec": amt,
                    "recorded_by": str(inc.get("recorded_by") or "SUPERADMIN"),
                }
            )

        for m_yr, amt, exp in post_start_expenses:
            e_date = str(exp.get("expense_date") or f"{m_yr}-01")[:10]
            if e_date < "2026-12-01":
                e_date = f"{m_yr}-01"
            raw_mode = str(exp.get("payment_mode") or "CASH").strip().upper()
            yr_str, mn_str = m_yr.split("-")
            month_name = MONTH_NAMES.get(mn_str, mn_str)
            cat_str = str(exp.get("category") or "INSTITUTE_EXPENSE")
            ref_str = str(exp.get("reference") or f"EXP-{cat_str[:8]}-{str(exp.get('id') or '')[:6].upper()}")

            if m_yr in monthly_buckets:
                b = monthly_buckets[m_yr]
                b["total_expenses"] += amt
                b["transaction_count"] += 1

            raw_ledger_events.append(
                {
                    "id": str(exp.get("id") or uuid4()),
                    "transaction_date": e_date,
                    "sort_key": (
                        m_yr,
                        e_date,
                        str(exp.get("created_at") or e_date),
                        2,
                    ),
                    "transaction_type": "EXPENSE",
                    "description": f"{exp.get('description', 'Institute Expense')} ({cat_str})",
                    "student_name": str(exp.get("description") or "Institute Expense"),
                    "student_id": "—",
                    "course": cat_str,
                    "payment_month": month_name,
                    "payment_month_num": mn_str,
                    "payment_year": int(yr_str),
                    "month_year": m_yr,
                    "month_label": format_month_label(m_yr),
                    "payment_mode": raw_mode,
                    "reference": ref_str,
                    "invoice_number": None,
                    "income_amount_dec": Decimal("0.00"),
                    "expense_amount_dec": amt,
                    "net_cash_flow_dec": -amt,
                    "recorded_by": str(exp.get("recorded_by") or "SUPERADMIN"),
                }
            )

        # Sort events chronologically (oldest -> newest) to compute exact running balance from Dec 2026 Opening Balance
        raw_ledger_events.sort(key=lambda ev: ev["sort_key"])

        running_bal = opening_balance_dec_2026
        all_transactions_chronological: list[dict[str, Any]] = []
        for idx, ev in enumerate(raw_ledger_events, start=1):
            running_bal = (running_bal + ev["net_cash_flow_dec"]).quantize(
                Decimal("0.01")
            )
            all_transactions_chronological.append(
                {
                    "serial_no": idx,
                    "id": ev["id"],
                    "transaction_date": ev["transaction_date"],
                    "transaction_type": ev["transaction_type"],
                    "description": ev["description"],
                    "student_name": ev["student_name"],
                    "student_id": ev["student_id"],
                    "course": ev["course"],
                    "payment_month": ev["payment_month"],
                    "payment_month_num": ev["payment_month_num"],
                    "payment_year": ev["payment_year"],
                    "month_year": ev["month_year"],
                    "month_label": ev["month_label"],
                    "payment_mode": ev["payment_mode"],
                    "reference": ev["reference"],
                    "invoice_number": ev["invoice_number"],
                    "income_amount": float(ev["income_amount_dec"]),
                    "expense_amount": float(ev["expense_amount_dec"]),
                    "net_cash_flow": float(ev["net_cash_flow_dec"]),
                    "running_balance": float(running_bal),
                    "recorded_by": ev["recorded_by"],
                }
            )

        # 4. Chain monthly Opening Balance -> Net Cash Flow -> Closing Balance across all lifetime months
        rolling_month_opening = opening_balance_dec_2026
        lifetime_monthly_list: list[dict[str, Any]] = []

        lifetime_fee_collection = Decimal("0.00")
        lifetime_other_income = Decimal("0.00")
        lifetime_cash_income = Decimal("0.00")
        lifetime_online_income = Decimal("0.00")
        lifetime_total_expenses = Decimal("0.00")

        yearly_agg: dict[int, dict[str, Any]] = {}

        for m_key in all_lifetime_months:
            b = monthly_buckets[m_key]
            m_fee = b["fee_collection"]
            m_other = b["other_income"]
            m_total_inc = (m_fee + m_other).quantize(Decimal("0.01"))
            m_exp = b["total_expenses"].quantize(Decimal("0.01"))
            m_net = (m_total_inc - m_exp).quantize(Decimal("0.01"))
            m_close = (rolling_month_opening + m_net).quantize(Decimal("0.01"))

            lifetime_fee_collection += m_fee
            lifetime_other_income += m_other
            lifetime_cash_income += b["cash_income"]
            lifetime_online_income += b["online_income"]
            lifetime_total_expenses += m_exp

            m_dict = {
                "month_year": m_key,
                "month_label": b["month_label"],
                "payment_month": b["payment_month"],
                "payment_month_num": b["payment_month_num"],
                "payment_year": b["payment_year"],
                "opening_balance": float(rolling_month_opening),
                "fee_collection": float(m_fee),
                "other_income": float(m_other),
                "total_income": float(m_total_inc),
                "income": float(m_total_inc),
                "cash_income": float(b["cash_income"]),
                "online_income": float(b["online_income"]),
                "total_expenses": float(m_exp),
                "expenses": float(m_exp),
                "net_cash_flow": float(m_net),
                "closing_balance": float(m_close),
                "balance": float(m_close),
                "transaction_count": b["transaction_count"],
            }
            lifetime_monthly_list.append(m_dict)

            yr_num = b["payment_year"]
            if yr_num not in yearly_agg:
                yearly_agg[yr_num] = {
                    "year": yr_num,
                    "label": "2026 (From Dec 2026)" if yr_num == 2026 else str(yr_num),
                    "opening_balance": float(rolling_month_opening),
                    "fee_collection": Decimal("0.00"),
                    "other_income": Decimal("0.00"),
                    "total_income": Decimal("0.00"),
                    "cash_income": Decimal("0.00"),
                    "online_income": Decimal("0.00"),
                    "total_expenses": Decimal("0.00"),
                    "net_cash_flow": Decimal("0.00"),
                    "closing_balance": float(m_close),
                    "transaction_count": 0,
                }
            y_entry = yearly_agg[yr_num]
            y_entry["fee_collection"] += m_fee
            y_entry["other_income"] += m_other
            y_entry["total_income"] += m_total_inc
            y_entry["cash_income"] += b["cash_income"]
            y_entry["online_income"] += b["online_income"]
            y_entry["total_expenses"] += m_exp
            y_entry["net_cash_flow"] += m_net
            y_entry["closing_balance"] = float(m_close)
            y_entry["transaction_count"] += b["transaction_count"]

            rolling_month_opening = m_close

        lifetime_total_income = (
            lifetime_fee_collection + lifetime_other_income
        ).quantize(Decimal("0.01"))
        lifetime_net_cash_flow = (
            lifetime_total_income - lifetime_total_expenses
        ).quantize(Decimal("0.01"))
        current_available_balance = (
            opening_balance_dec_2026 + lifetime_net_cash_flow
        ).quantize(Decimal("0.01"))

        yearly_summaries: list[dict[str, Any]] = []
        for yr_num in sorted(yearly_agg.keys()):
            ye = yearly_agg[yr_num]
            yearly_summaries.append(
                {
                    "year": ye["year"],
                    "label": ye["label"],
                    "opening_balance": ye["opening_balance"],
                    "fee_collection": float(ye["fee_collection"]),
                    "other_income": float(ye["other_income"]),
                    "total_income": float(ye["total_income"]),
                    "cash_income": float(ye["cash_income"]),
                    "online_income": float(ye["online_income"]),
                    "total_expenses": float(ye["total_expenses"]),
                    "net_cash_flow": float(ye["net_cash_flow"]),
                    "closing_balance": ye["closing_balance"],
                    "transaction_count": ye["transaction_count"],
                }
            )

        # 5. Filter transactions for the Statement table while preserving each row's true running_balance
        filtered_transactions: list[dict[str, Any]] = []
        for tx in reversed(all_transactions_chronological):
            if norm_view_mode == "YEAR" and tx["payment_year"] != selected_year:
                continue
            if norm_view_mode == "MONTH" and tx["month_year"] != target_month:
                continue
            if filter_month and tx["month_year"] != filter_month:
                continue
            if norm_tx_type != "ALL" and tx["transaction_type"] != norm_tx_type:
                continue
            if norm_pay_mode != "ALL":
                tx_mode = tx["payment_mode"].upper()
                if norm_pay_mode == "ONLINE":
                    if tx_mode == "CASH":
                        continue
                elif tx_mode != norm_pay_mode:
                    continue
            if norm_student_q:
                haystack = f"{tx['student_name']} {tx['student_id']} {tx['description']} {tx['reference']}".lower()
                if norm_student_q not in haystack:
                    continue
            filtered_transactions.append(tx)

        # Resolve monthly breakdown for the requested view
        if norm_view_mode == "YEAR":
            visible_monthly_breakdown = [
                m for m in lifetime_monthly_list if m["payment_year"] == selected_year
            ]
        elif norm_view_mode == "MONTH":
            visible_monthly_breakdown = [
                m for m in lifetime_monthly_list if m["month_year"] == target_month
            ]
        else:
            # Show active months with transactions plus Dec 2026 and selected_year months
            visible_monthly_breakdown = [
                m
                for m in lifetime_monthly_list
                if m["month_year"] == start_month
                or m["payment_year"] == selected_year
                or m["transaction_count"] > 0
            ]

        selected_month_obj = next(
            (m for m in lifetime_monthly_list if m["month_year"] == target_month),
            lifetime_monthly_list[0],
        )
        selected_year_obj = next(
            (y for y in yearly_summaries if y["year"] == selected_year),
            yearly_summaries[0],
        )

        # Daily summary for target_date (within post-Dec 2026 lifetime ledger)
        daily_inc = sum(
            Decimal(str(tx["income_amount"]))
            for tx in all_transactions_chronological
            if tx["transaction_date"] == target_date
        )
        daily_exp = sum(
            Decimal(str(tx["expense_amount"]))
            for tx in all_transactions_chronological
            if tx["transaction_date"] == target_date
        )

        return {
            "cashflow_start_month": start_month,
            "cashflow_start_label": "December 2026",
            "view_mode": norm_view_mode,
            "year": selected_year,
            "available_years": available_years,
            "active_month": target_month,
            "active_month_label": format_month_label(target_month),
            "target_date": target_date,
            # Opening Balance for December 2026 (End of November 2026)
            "opening_balance_dec_2026": float(opening_balance_dec_2026),
            "computed_pre_dec_2026_balance": float(computed_pre_dec_balance),
            "pre_dec_2026_fee_income": float(pre_dec_2026_fee_income),
            "pre_dec_2026_other_income": float(pre_dec_2026_other_income),
            "pre_dec_2026_expenses": float(pre_dec_2026_expenses),
            "has_custom_opening_balance": has_custom_opening,
            "opening_balance_notes": opening_balance_notes,
            # Lifetime Metrics Since December 2026
            "lifetime_fee_collection": float(lifetime_fee_collection),
            "lifetime_other_income": float(lifetime_other_income),
            "lifetime_total_income": float(lifetime_total_income),
            "lifetime_cash_income": float(lifetime_cash_income),
            "lifetime_online_income": float(lifetime_online_income),
            "lifetime_total_expenses": float(lifetime_total_expenses),
            "lifetime_net_cash_flow": float(lifetime_net_cash_flow),
            "current_available_balance": float(current_available_balance),
            # Legacy top-level keys mapped to Lifetime Since Dec 2026
            "total_income": float(lifetime_total_income),
            "total_expenses": float(lifetime_total_expenses),
            "total_balance": float(current_available_balance),
            "total_cash_received": float(lifetime_cash_income),
            "total_online_received": float(lifetime_online_income),
            "daily": {
                "date": target_date,
                "income": float(daily_inc),
                "expenses": float(daily_exp),
                "balance": float(daily_inc - daily_exp),
            },
            "monthly": {
                "month_year": selected_month_obj["month_year"],
                "month_label": selected_month_obj["month_label"],
                "opening_balance": selected_month_obj["opening_balance"],
                "fee_collection": selected_month_obj["fee_collection"],
                "other_income": selected_month_obj["other_income"],
                "income": selected_month_obj["total_income"],
                "total_income": selected_month_obj["total_income"],
                "cash_received": selected_month_obj["cash_income"],
                "online_received": selected_month_obj["online_income"],
                "expenses": selected_month_obj["total_expenses"],
                "total_expenses": selected_month_obj["total_expenses"],
                "net_cash_flow": selected_month_obj["net_cash_flow"],
                "closing_balance": selected_month_obj["closing_balance"],
                "balance": selected_month_obj["closing_balance"],
            },
            "yearly": {
                "year": selected_year_obj["year"],
                "label": selected_year_obj["label"],
                "opening_balance": selected_year_obj["opening_balance"],
                "fee_collection": selected_year_obj["fee_collection"],
                "other_income": selected_year_obj["other_income"],
                "income": selected_year_obj["total_income"],
                "total_income": selected_year_obj["total_income"],
                "expenses": selected_year_obj["total_expenses"],
                "total_expenses": selected_year_obj["total_expenses"],
                "net_cash_flow": selected_year_obj["net_cash_flow"],
                "closing_balance": selected_year_obj["closing_balance"],
                "balance": selected_year_obj["closing_balance"],
            },
            "yearly_summaries": yearly_summaries,
            "monthly_breakdown": visible_monthly_breakdown,
            "lifetime_monthly_breakdown": lifetime_monthly_list,
            "transactions": filtered_transactions[:500],
            "total_transaction_count": len(all_transactions_chronological),
            "filtered_transaction_count": len(filtered_transactions),
            "expenses": [
                e
                for _, _, e in sorted(
                    post_start_expenses,
                    key=lambda x: str(x[2].get("expense_date") or ""),
                    reverse=True,
                )
            ][:200],
            "other_incomes": [
                inc
                for _, _, inc in sorted(
                    post_start_other_incomes,
                    key=lambda x: str(x[2].get("income_date") or ""),
                    reverse=True,
                )
            ][:200],
        }

    def add_expense(
        self,
        actor: CurrentUser,
        cashflow_password: str | None = None,
        payload: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        payload = payload or {}
        description = str(
            payload.get("description") or payload.get("title") or ""
        ).strip()
        if not description:
            raise ValidationError("Expense description is required.")

        raw_amount = payload.get("amount", 0)
        amount = float(Decimal(str(raw_amount)).quantize(Decimal("0.01")))
        if amount <= 0:
            raise ValidationError("Expense amount must be greater than zero.")

        category = str(payload.get("category") or "INSTITUTE_EXPENSE").strip().upper()
        payment_mode = str(payload.get("payment_mode") or "CASH").strip().upper()
        expense_date = str(
            payload.get("expense_date")
            or datetime.now(tz=UTC).strftime("%Y-%m-%d")
        ).strip()[:10]

        doc = {
            "id": str(uuid4()),
            "description": description,
            "category": category,
            "amount": amount,
            "payment_mode": payment_mode,
            "expense_date": expense_date,
            "recorded_by": actor.full_name or actor.identifier or "BWADMIN",
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["expenses"].insert_one(doc)
        doc.pop("_id", None)
        self.log_activity(actor, "ADD_EXPENSE", description, {"amount": amount})
        return doc

    def delete_expense(
        self,
        actor: CurrentUser,
        cashflow_password: str | None = None,
        expense_id: str = "",
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        existing = self._db["expenses"].find_one({"id": expense_id})
        if not existing:
            raise NotFoundError("expense", expense_id)
        self._db["expenses"].delete_one({"id": expense_id})
        self.log_activity(
            actor,
            "DELETE_EXPENSE",
            existing.get("description", expense_id),
            {"amount": existing.get("amount")},
        )
        return {"deleted": True, "id": expense_id}

    # -------------------------------------------------------------------------
    # Online Admission Form Submission (Both CERT RGVCSM & NON-CERT Brightway Forms)
    # -------------------------------------------------------------------------
    def submit_admission(self, payload: dict[str, Any]) -> dict[str, Any]:
        settings = self.get_system_settings()
        if not settings.get("online_admissions_enabled", True):
            raise ValidationError(
                "Online Admission Form is currently turned OFF by the Super Admin."
            )

        form_type = str(payload.get("form_type") or payload.get("category") or "CERT").strip().upper()
        if "NON" in form_type:
            form_type = "NON-CERT"
        else:
            form_type = "CERT"

        student_name = str(
            payload.get("student_name") or payload.get("name") or ""
        ).strip()
        parent_name = str(
            payload.get("parent_name")
            or payload.get("father_name")
            or payload.get("guardian_name")
            or ""
        ).strip()
        mother_name = str(payload.get("mother_name") or "").strip()
        guardian_occupation = str(payload.get("guardian_occupation") or "").strip()
        dob = str(payload.get("dob") or payload.get("date_of_birth") or "").strip()
        contact_number = str(
            payload.get("contact_number") or payload.get("phone") or ""
        ).strip()
        whatsapp_number = str(
            payload.get("whatsapp_number") or contact_number
        ).strip()
        guardian_contact = str(payload.get("guardian_contact") or "").strip()
        address = str(payload.get("address") or "").strip()
        district = str(payload.get("district") or "").strip()
        pin_code = str(payload.get("pin_code") or "").strip()
        gender = str(payload.get("gender") or payload.get("sex") or "").strip()
        medium = str(payload.get("medium") or "E").strip()
        religion = str(payload.get("religion") or "").strip()
        qualification = str(payload.get("qualification") or "").strip()
        course_name = str(
            payload.get("course_name") or payload.get("sub_course") or payload.get("course") or form_type
        ).strip().upper()
        course_code = str(payload.get("course_code") or "").strip().upper()
        asc_centre_name = str(
            payload.get("asc_centre_name") or "BRIGHTWAY COMPUTER EDUCATION"
        ).strip()
        asc_centre_code = str(payload.get("asc_centre_code") or "WB-631").strip()
        reference_from = str(payload.get("reference_from") or "").strip()
        class_timing = str(payload.get("class_timing") or "").strip()

        admission_date = str(
            payload.get("admission_date")
            or datetime.now(tz=UTC).strftime("%Y-%m-%d")
        ).strip()[:10]
        photo_data_url = payload.get("photo_data_url") or payload.get("photo_url")

        if not student_name:
            raise ValidationError("Student Name is required.")
        if not contact_number or len(re.sub(r"[^0-9]", "", contact_number)) < 10:
            raise ValidationError("Valid 10-digit Contact Number is required.")

        doc = {
            "id": str(uuid4()),
            "application_number": f"BW-ADM-{datetime.now(tz=UTC).strftime('%Y%m%d')}-{uuid4().hex[:4].upper()}",
            "form_type": form_type,
            "student_name": student_name,
            "parent_name": parent_name,
            "mother_name": mother_name,
            "guardian_occupation": guardian_occupation,
            "dob": dob,
            "gender": gender,
            "medium": medium,
            "religion": religion,
            "qualification": qualification,
            "contact_number": re.sub(r"[^0-9]", "", contact_number)[-10:],
            "whatsapp_number": re.sub(r"[^0-9]", "", whatsapp_number)[-10:] if whatsapp_number else "",
            "guardian_contact": guardian_contact,
            "address": ", ".join(
                part
                for part in [
                    address,
                    f"Dist: {district}" if district else "",
                    f"PIN: {pin_code}" if pin_code else "",
                ]
                if part
            ).strip(),
            "district": district,
            "pin_code": pin_code,
            "course": form_type,
            "course_name": course_name,
            "course_code": course_code,
            "asc_centre_name": asc_centre_name,
            "asc_centre_code": asc_centre_code,
            "reference_from": reference_from,
            "class_timing": class_timing,
            "admission_date": admission_date,
            "photo_url": photo_data_url,
            "status": "PENDING",
            "assigned_student_id": None,
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["admissions"].insert_one(doc)
        doc.pop("_id", None)
        self.log_activity(
            None,
            "SUBMIT_ONLINE_ADMISSION",
            student_name,
            {"form_type": form_type, "course_name": course_name},
        )
        return doc

    def list_admissions(
        self, actor: CurrentUser, status_filter: str | None = None
    ) -> list[dict[str, Any]]:
        assert_super_admin(actor)
        filt: dict[str, Any] = {}
        if status_filter and status_filter.strip().upper() != "ALL":
            filt["status"] = status_filter.strip().upper()
        rows = list(
            self._db["admissions"]
            .find(filt, {"_id": 0})
            .sort([("created_at", -1)])
        )
        return rows

    def approve_admission(
        self,
        actor: CurrentUser,
        admission_id: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        adm = self._db["admissions"].find_one({"id": admission_id})
        if not adm:
            raise NotFoundError("admission", admission_id)

        form_cat = "NON-CERT" if "NON" in str(adm.get("form_type") or adm.get("course") or "").upper() else "CERT"
        prefix = "BW26" if form_cat == "NON-CERT" else "RG26"

        student_id = str(payload.get("student_id") or "").strip().upper()
        if not student_id:
            seq = self._db["students"].count_documents({}) + 1
            student_id = f"{prefix}{seq:04d}"

        dup = self._db["students"].find_one({"student_id": student_id})
        if dup:
            raise ConflictError(
                f"Student ID '{student_id}' is already assigned to {dup['name']}."
            )

        monthly_fee = float(
            Decimal(str(payload.get("monthly_fee") or 600)).quantize(Decimal("0.01"))
        )
        name = adm["student_name"]
        contact = adm["contact_number"]
        password = str(
            payload.get("password")
            or generate_student_passcode(name, student_id, contact)
        ).strip()
        active_month = get_active_month()

        new_student_uuid = str(uuid4())
        student_doc = {
            "id": new_student_uuid,
            "name": name,
            "student_id": student_id,
            "password": password,
            "parent_name": adm.get("parent_name") or "",
            "dob": adm.get("dob") or "",
            "contact_number": contact,
            "address": adm.get("address") or "",
            "course": form_cat,
            "batch": form_cat,
            "sub_course": adm.get("course_name") or form_cat,
            "admission_date": adm.get("admission_date")
            or datetime.now(tz=UTC).strftime("%Y-%m-%d"),
            "monthly_fee": monthly_fee,
            "fee_status": "UNPAID",
            "month": active_month,
            "photo_url": adm.get("photo_url"),
            "active": True,
            "status": "ACTIVE",
            "created_at": datetime.now(tz=UTC),
        }
        self._db["students"].insert_one(student_doc)

        updated_adm = self._db["admissions"].find_one_and_update(
            {"id": admission_id},
            {
                "$set": {
                    "status": "APPROVED",
                    "assigned_student_id": student_id,
                    "approved_student_uuid": new_student_uuid,
                    "approved_by": actor.full_name or actor.identifier or "BWADMIN",
                    "approved_at": datetime.now(tz=UTC).isoformat(),
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        updated_adm.pop("_id", None)

        # Automated WhatsApp Admission Confirmation Notification
        settings = get_settings()
        phone_digits = re.sub(r"[^0-9]", "", str(contact or ""))
        phone_e164 = f"91{phone_digits[-10:]}" if len(phone_digits) >= 10 else ""
        base_url = (
            settings.public_app_url or "https://brightwayedu.in"
        ).rstrip("/")
        wa_message = (
            f"BRIGHTWAY COMPUTER EDUCATION — Admission Confirmed!\n\n"
            f"Dear {name},\n"
            f"Congratulations! Your admission to Brightway Computer Education has been approved.\n\n"
            f"• Student ID: {student_id}\n"
            f"• Course: {adm.get('course_name') or form_cat}\n"
            f"• Monthly Fee: Rs. {monthly_fee:.0f}\n"
            f"• Portal Passcode: {password}\n"
            f"• Student Portal: {base_url}/login\n\n"
            f"18, Rajdanga Gold Park, Kolkata - 700 107 | ASC WB-631"
        )
        wa_url = (
            f"https://wa.me/{phone_e164}?text={urllib.parse.quote(wa_message)}"
            if phone_e164
            else None
        )
        wa_status = "MANUAL_FALLBACK_READY"
        if not phone_e164:
            wa_status = "NO_VALID_PHONE"
        else:
            try:
                if settings.waha_api_url:
                    headers = {"Content-Type": "application/json"}
                    if settings.waha_api_key:
                        headers["X-Api-Key"] = settings.waha_api_key
                    resp = httpx.post(
                        f"{settings.waha_api_url.rstrip('/')}/api/sendText",
                        json={
                            "session": settings.waha_session or "default",
                            "chatId": f"{phone_e164}@c.us",
                            "text": wa_message,
                        },
                        headers=headers,
                        timeout=4.0,
                    )
                    if resp.status_code in (200, 201):
                        wa_status = "SENT"
                elif settings.whatsapp_api_url and settings.whatsapp_access_token:
                    resp = httpx.post(
                        settings.whatsapp_api_url,
                        json={
                            "messaging_product": "whatsapp",
                            "to": phone_e164,
                            "type": "text",
                            "text": {"body": wa_message},
                        },
                        headers={
                            "Authorization": f"Bearer {settings.whatsapp_access_token}",
                            "Content-Type": "application/json",
                        },
                        timeout=4.0,
                    )
                    if resp.status_code in (200, 201):
                        wa_status = "SENT"
            except Exception:
                wa_status = "MANUAL_FALLBACK_READY"

        try:
            self._db["whatsapp_logs"].insert_one(
                {
                    "id": str(uuid4()),
                    "student_id": student_id,
                    "student_name": name,
                    "recipient_phone": phone_e164 or contact,
                    "message_type": "ADMISSION_APPROVED",
                    "delivery_status": wa_status,
                    "whatsapp_url": wa_url,
                    "message": wa_message,
                    "sent_by_name": actor.full_name or "Abhijit Paul",
                    "created_at": datetime.now(tz=UTC).isoformat(),
                }
            )
        except Exception:
            pass

        self.log_activity(
            actor,
            "APPROVE_ADMISSION",
            f"{name} -> {student_id}",
            {
                "course": form_cat,
                "monthly_fee": monthly_fee,
                "whatsapp_delivery_status": wa_status,
            },
        )
        return {
            "admission": updated_adm,
            "student_id": student_id,
            "password": password,
            "whatsapp_delivery_status": wa_status,
            "whatsapp_url": wa_url,
        }

    def reject_admission(
        self, actor: CurrentUser, admission_id: str
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        adm = self._db["admissions"].find_one({"id": admission_id})
        if not adm:
            raise NotFoundError("admission", admission_id)
        updated = self._db["admissions"].find_one_and_update(
            {"id": admission_id},
            {
                "$set": {
                    "status": "REJECTED",
                    "rejected_by": actor.full_name or actor.identifier or "BWADMIN",
                    "rejected_at": datetime.now(tz=UTC).isoformat(),
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        updated.pop("_id", None)
        self.log_activity(actor, "REJECT_ADMISSION", adm.get("student_name", admission_id))
        return updated

    # -------------------------------------------------------------------------
    # Year-Wise Student Photo Album Management
    # -------------------------------------------------------------------------
    def _ensure_default_albums(self) -> None:
        if self._db["photo_albums"].count_documents({}) == 0:
            defaults = [
                {
                    "id": str(uuid4()),
                    "title": "RGYCSM Annual Certificate Convocation",
                    "year": 2026,
                    "description": "Official diploma and certificate distribution ceremony at Brightway Computer Education.",
                    "visible_to_students": True,
                    "photos": [],
                    "created_at": datetime.now(tz=UTC).isoformat(),
                },
                {
                    "id": str(uuid4()),
                    "title": "Practical Computer Laboratory & Project Exhibition",
                    "year": 2026,
                    "description": "Students working on 1:1 practical computer terminals in CERT & NON-CERT batches.",
                    "visible_to_students": True,
                    "photos": [],
                    "created_at": datetime.now(tz=UTC).isoformat(),
                },
            ]
            for d in defaults:
                self._db["photo_albums"].insert_one(d)

    def list_photo_albums(
        self,
        *,
        year: int | None = None,
        for_student: bool = False,
    ) -> list[dict[str, Any]]:
        self._ensure_default_albums()
        settings = self.get_system_settings()
        if for_student and not settings.get("photo_albums_visible_to_students", True):
            return []

        filt: dict[str, Any] = {}
        if year is not None:
            filt["year"] = int(year)
        if for_student:
            filt["visible_to_students"] = True

        rows = list(
            self._db["photo_albums"]
            .find(filt, {"_id": 0})
            .sort([("year", -1), ("created_at", -1)])
        )
        return rows

    def create_photo_album(
        self, actor: CurrentUser, payload: dict[str, Any]
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        title = str(payload.get("title") or "").strip()
        if not title:
            raise ValidationError("Album title is required.")
        year = int(payload.get("year") or 2026)
        description = str(payload.get("description") or "").strip()
        visible = bool(payload.get("visible_to_students", True))

        doc = {
            "id": str(uuid4()),
            "title": title,
            "year": year,
            "description": description,
            "visible_to_students": visible,
            "photos": [],
            "created_at": datetime.now(tz=UTC).isoformat(),
        }
        self._db["photo_albums"].insert_one(doc)
        doc.pop("_id", None)
        self.log_activity(actor, "CREATE_PHOTO_ALBUM", f"{title} ({year})")
        return doc

    def add_photos_to_album(
        self, actor: CurrentUser, album_id: str, photos: list[dict[str, Any]]
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        album = self._db["photo_albums"].find_one({"id": album_id})
        if not album:
            raise NotFoundError("photo_album", album_id)

        existing_photos: list[dict[str, Any]] = list(album.get("photos") or [])
        now_iso = datetime.now(tz=UTC).isoformat()
        for p in photos:
            img_url = str(p.get("image_url") or p.get("data_url") or "").strip()
            if not img_url:
                continue
            existing_photos.append(
                {
                    "id": str(uuid4()),
                    "caption": str(p.get("caption") or album["title"]).strip(),
                    "image_url": img_url,
                    "year": album.get("year", 2026),
                    "uploaded_at": now_iso,
                }
            )

        updated = self._db["photo_albums"].find_one_and_update(
            {"id": album_id},
            {"$set": {"photos": existing_photos}},
            return_document=ReturnDocument.AFTER,
        )
        updated.pop("_id", None)
        self.log_activity(
            actor,
            "UPLOAD_ALBUM_PHOTOS",
            album["title"],
            {"added_count": len(photos)},
        )
        return updated

    def delete_photo_from_album(
        self, actor: CurrentUser, album_id: str, photo_id: str
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        album = self._db["photo_albums"].find_one({"id": album_id})
        if not album:
            raise NotFoundError("photo_album", album_id)
        remaining = [
            p for p in (album.get("photos") or []) if p.get("id") != photo_id
        ]
        updated = self._db["photo_albums"].find_one_and_update(
            {"id": album_id},
            {"$set": {"photos": remaining}},
            return_document=ReturnDocument.AFTER,
        )
        updated.pop("_id", None)
        return updated

    def delete_photo_album(
        self, actor: CurrentUser, album_id: str
    ) -> dict[str, Any]:
        assert_super_admin(actor)
        album = self._db["photo_albums"].find_one({"id": album_id})
        if not album:
            raise NotFoundError("photo_album", album_id)
        self._db["photo_albums"].delete_one({"id": album_id})
        self.log_activity(actor, "DELETE_PHOTO_ALBUM", album.get("title", album_id))
        return {"deleted": True, "id": album_id}

    # -------------------------------------------------------------------------
    # Database Backup (Super Admin Only)
    # -------------------------------------------------------------------------
    def export_full_backup(self, actor: CurrentUser) -> dict[str, Any]:
        assert_super_admin(actor)
        collections = [
            "students",
            "admins",
            "fee_payments",
            "invoice_counters",
            "monthly_absences",
            "payment_date_audits",
            "whatsapp_logs",
            "notification_logs",
            "expenses",
            "admissions",
            "photo_albums",
            "payment_corrections",
            "activity_logs",
            "system_settings",
        ]
        snapshot: dict[str, Any] = {
            "institute": "BRIGHTWAY COMPUTER EDUCATION",
            "exported_at": datetime.now(tz=UTC).isoformat(),
            "exported_by": actor.full_name or actor.identifier or "BWADMIN",
            "collections": {},
        }
        for col in collections:
            rows = list(self._db[col].find({}, {"_id": 0}))
            snapshot["collections"][col] = rows
        self.log_activity(actor, "EXPORT_DATABASE_BACKUP", "all_collections")
        return snapshot
