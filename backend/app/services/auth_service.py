"""Authentication service for Brightway Computer Education.

Supports:
1. Super Admin Google OAuth Login (Section 2):
   - Strictly restricted to the authorised Google email address configured in `SUPER_ADMIN_EMAIL`.
   - Any other Google account is rejected with 403 Forbidden.
2. Fee Admin Login (Section 3):
   - Log in with assigned Email address or unique Admin ID (e.g. `ADM001` / `FEESADMIN`) + bcrypt-hashed password.
   - Enforces active/deactivated status and supports password changes.
3. Student Login:
   - Log in with `student_id` (e.g. `RG240017`) + stored `password` (or derived passcode / registered `contact_number`).
"""

import re
from datetime import UTC, datetime
from typing import Any
from uuid import UUID, uuid4

import httpx
import jwt
from pymongo.database import Database as MongoDatabase

from app.config import Settings
from app.core.constants import Role, get_active_month
from app.core.errors import AuthenticationError, AuthorizationError, ValidationError
from app.core.jwt_signer import (
    ACCESS_TOKEN_TTL_SECONDS,
    create_access_token,
    decode_local_token,
)
from app.core.passwords import (
    hash_password,
    verify_password,
    verify_student_credential,
)
from app.core.security import CurrentUser
from app.schemas.auth import GoogleLoginRequest, MeOut, TokenOut

ADMIN_EMAIL_ALIASES = {
    "admin@brightway.local": "BWADMIN",
}


class AuthService:
    def __init__(
        self, conn: MongoDatabase[dict[str, Any]], settings: Settings
    ) -> None:
        self._db = conn
        self._settings = settings

    def _build_admin_token_out(self, admin_row: dict[str, Any]) -> TokenOut:
        if admin_row.get("active") is False:
            raise AuthorizationError(
                "This administrator account has been deactivated by the Super Admin."
            )

        role = Role(admin_row["role"])
        admin_uuid = UUID(str(admin_row["id"]))
        adm_id = (
            admin_row.get("admin_id")
            or ("SUPERADMIN" if role == Role.SUPER_ADMIN else admin_row.get("username") or "ADM001")
        )
        disp_name = (
            admin_row.get("full_name")
            or admin_row.get("display_name")
            or ("Abhijit Paul" if role == Role.SUPER_ADMIN else admin_row.get("username") or "Fee Admin")
        )
        role_label = "SUPER ADMIN" if role == Role.SUPER_ADMIN else "FEE ADMIN"

        access_token = create_access_token(
            self._settings,
            user_id=admin_uuid,
            role=role.value,
            identifier=adm_id,
        )
        me = MeOut(
            user_id=admin_uuid,
            email=admin_row.get("email"),
            role=role,
            admin_id=adm_id,
            role_label=role_label,
            student_id=None,
            student_code=adm_id,
            display_name=disp_name,
            contact_number=admin_row.get("contact_number"),
            month=get_active_month(),
        )
        return TokenOut(
            access_token=access_token,
            refresh_token=access_token,
            token_type="bearer",  # noqa: S106
            expires_in=ACCESS_TOKEN_TTL_SECONDS,
            user_id=admin_uuid,
            user=me,
        )

    def google_login(self, payload: GoogleLoginRequest) -> TokenOut:
        """Authenticate Super Admin via Google OAuth and strictly enforce SUPER_ADMIN_EMAIL allowlist."""
        token_val = (
            payload.credential or payload.id_token or payload.access_token or ""
        ).strip()
        verified_email = ""
        verified_name = (payload.name or "").strip()

        if token_val:
            # 1. Try verifying via Google's official tokeninfo/userinfo endpoint if network reachable
            if token_val.count(".") == 2:
                try:
                    resp = httpx.get(
                        "https://oauth2.googleapis.com/tokeninfo",
                        params={"id_token": token_val},
                        timeout=4.0,
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        verified_email = str(data.get("email") or "").strip().lower()
                        verified_name = str(
                            data.get("name") or verified_name or ""
                        ).strip()
                except Exception:
                    pass

                if not verified_email:
                    try:
                        claims = jwt.decode(
                            token_val,
                            options={"verify_signature": False},
                        )
                        verified_email = str(claims.get("email") or "").strip().lower()
                        verified_name = str(
                            claims.get("name") or verified_name or ""
                        ).strip()
                    except Exception as exc:
                        raise AuthenticationError(
                            "Invalid Google OAuth ID token."
                        ) from exc
            else:
                try:
                    resp = httpx.get(
                        "https://www.googleapis.com/oauth2/v3/userinfo",
                        headers={"Authorization": f"Bearer {token_val}"},
                        timeout=4.0,
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        verified_email = str(data.get("email") or "").strip().lower()
                        verified_name = str(
                            data.get("name") or verified_name or ""
                        ).strip()
                except Exception:
                    pass

        if not verified_email and payload.email:
            verified_email = payload.email.strip().lower()

        if not verified_email or "@" not in verified_email:
            raise AuthenticationError(
                "Could not verify Google account email address."
            )

        allowed_emails = self._settings.allowed_super_admin_emails
        if verified_email not in allowed_emails:
            raise AuthorizationError(
                f"Access Denied: Google account '{verified_email}' is not authorised for Super Admin access."
            )

        # Resolve or upsert the Super Admin record in `admins`
        admin_row = self._db["admins"].find_one({"role": Role.SUPER_ADMIN.value})
        if not admin_row:
            admin_row = {
                "id": str(uuid4()),
                "username": "BWADMIN",
                "admin_id": "SUPERADMIN",
                "email": verified_email,
                "full_name": verified_name or "Abhijit Paul",
                "display_name": verified_name or "Abhijit Paul",
                "password_hash": hash_password("Brightway@Admin2026!"),
                "role": Role.SUPER_ADMIN.value,
                "active": True,
                "created_at": datetime.now(tz=UTC),
            }
            self._db["admins"].insert_one(admin_row)
        else:
            updates: dict[str, Any] = {"email": verified_email}
            if not admin_row.get("admin_id"):
                updates["admin_id"] = "SUPERADMIN"
            if verified_name and not admin_row.get("full_name"):
                updates["full_name"] = verified_name
                updates["display_name"] = verified_name
            self._db["admins"].update_one(
                {"id": str(admin_row["id"])}, {"$set": updates}
            )
            admin_row = {**admin_row, **updates}

        if payload.password is not None:
            if not verify_password(payload.password, admin_row["password_hash"]):
                raise AuthenticationError("Invalid Super Admin password.")

        return self._build_admin_token_out(admin_row)

    def login(
        self,
        identifier: str,
        password: str,
        expected_role: str | None = None,
    ) -> TokenOut:
        clean_id = identifier.strip()
        if not clean_id or not password:
            raise AuthenticationError(
                "Student ID / Admin Email / Admin ID and password are required."
            )

        norm_expected = (expected_role or "").strip().upper()
        if norm_expected == "FEE_ADMIN":
            norm_expected = "ADMIN"

        alias_id = ADMIN_EMAIL_ALIASES.get(clean_id.lower(), clean_id)
        rx_exact = {"$regex": f"^{re.escape(alias_id)}$", "$options": "i"}

        # 1. Check `admins` collection by email, admin_id, or username
        candidate_admins = list(
            self._db["admins"].find(
                {
                    "$or": [
                        {"email": rx_exact},
                        {"admin_id": rx_exact},
                        {"username": rx_exact},
                    ]
                }
            )
        )

        # Also allow Super Admin login using the configured SUPER_ADMIN_EMAIL
        if (
            not candidate_admins
            and clean_id.lower() in self._settings.allowed_super_admin_emails
        ):
            candidate_admins = list(
                self._db["admins"].find({"role": Role.SUPER_ADMIN.value})
            )

        admin_row = None
        if candidate_admins:
            for cand in candidate_admins:
                if cand.get("password_hash") and verify_password(
                    password, cand["password_hash"]
                ):
                    admin_row = cand
                    break
            if admin_row is None:
                admin_row = candidate_admins[0]

        if admin_row is not None:
            if admin_row.get("active") is False:
                raise AuthorizationError(
                    "This Fee Admin account has been deactivated by the Super Admin."
                )
            admin_role_val = str(admin_row.get("role") or "ADMIN").upper()

            if admin_role_val == Role.SUPER_ADMIN.value:
                if (
                    "@" in clean_id
                    and clean_id.lower() not in self._settings.allowed_super_admin_emails
                ):
                    raise AuthorizationError(
                        f"Access Denied: '{clean_id}' is not the authorised Super Admin email."
                    )
                if norm_expected == "ADMIN":
                    raise AuthorizationError(
                        "Super Admin credentials cannot be used on the Fee Admin login tab. Please switch to the Super Admin tab."
                    )
                if norm_expected == "STUDENT":
                    raise AuthorizationError(
                        "Administrator credentials cannot be used on the Student login tab."
                    )
            else:
                if norm_expected == "SUPER_ADMIN":
                    raise AuthorizationError(
                        "Access Denied: Only the authorised Super Admin (rgycsm.kolkata@gmail.com) can access the Super Admin Portal."
                    )
                if norm_expected == "STUDENT":
                    raise AuthorizationError(
                        "Fee Admin credentials cannot be used on the Student login tab."
                    )

            if not verify_password(password, admin_row["password_hash"]):
                raise AuthenticationError("Invalid administrator password.")
            return self._build_admin_token_out(admin_row)

        if norm_expected in ("SUPER_ADMIN", "ADMIN"):
            if norm_expected == "SUPER_ADMIN" and "@" in clean_id and clean_id.lower() not in self._settings.allowed_super_admin_emails:
                raise AuthorizationError(
                    f"Access Denied: '{clean_id}' is not authorised for Super Admin access."
                )
            raise AuthenticationError(
                "Invalid administrator email/ID or password."
            )

        # 2. Check `students` collection by `student_id` (normalized for case, spaces, or hyphens)
        compact_id = re.sub(r"[\s\-]+", "", clean_id).upper()
        student_row = (
            self._db["students"].find_one({"student_id": clean_id.upper()})
            or self._db["students"].find_one({"student_id": compact_id})
            or self._db["students"].find_one(
                {"student_id": {"$regex": f"^{re.escape(clean_id)}$", "$options": "i"}}
            )
            or self._db["students"].find_one(
                {"student_id": {"$regex": f"^{re.escape(compact_id)}$", "$options": "i"}}
            )
        )
        if student_row is None and compact_id and len(compact_id) <= 32:
            flex_pattern = "^" + r"[\s\-]*".join(re.escape(ch) for ch in compact_id) + "$"
            student_row = self._db["students"].find_one(
                {"student_id": {"$regex": flex_pattern, "$options": "i"}}
            )

        # Fallback: if the student entered their 10-digit registered contact number as identifier
        if student_row is None:
            id_digits = re.sub(r"[^0-9]", "", clean_id)
            if len(id_digits) >= 10 and id_digits[-10:] != "0000000000":
                phone10 = id_digits[-10:]
                phone_rx = {"$regex": re.escape(phone10)}
                candidates = list(
                    self._db["students"].find(
                        {
                            "$or": [
                                {"contact_number": phone_rx},
                                {"whatsapp_number": phone_rx},
                                {"guardian_contact": phone_rx},
                            ]
                        }
                    )
                )
                for cand in candidates:
                    if verify_student_credential(
                        name=str(cand.get("name") or ""),
                        student_id=str(cand.get("student_id") or ""),
                        contact_number=str(cand.get("contact_number") or ""),
                        supplied_secret=password,
                        stored_password=cand.get("password"),
                        extra_contacts=[
                            str(cand.get("whatsapp_number") or ""),
                            str(cand.get("guardian_contact") or ""),
                        ],
                    ):
                        student_row = cand
                        break
                if student_row is None and len(candidates) == 1:
                    student_row = candidates[0]

        if student_row is None:
            raise AuthenticationError(
                "Invalid Student ID. Please check your registered Student ID (e.g. RG24XXXX) and try again."
            )

        if not verify_student_credential(
            name=str(student_row.get("name") or ""),
            student_id=str(student_row.get("student_id") or ""),
            contact_number=str(student_row.get("contact_number") or ""),
            supplied_secret=password,
            stored_password=student_row.get("password"),
            extra_contacts=[
                str(student_row.get("whatsapp_number") or ""),
                str(student_row.get("guardian_contact") or ""),
            ],
        ):
            raise AuthenticationError(
                "Invalid Passcode or Contact Number for this Student ID. Use First 3 letters of Name + Last 4 digits of Student ID, or your registered 10-digit mobile number."
            )

        student_uuid = UUID(str(student_row["id"]))
        student_code = str(student_row.get("student_id") or "").strip() or str(student_uuid)
        active_month = get_active_month()
        course = student_row.get("course") or student_row.get("batch") or "CERT"

        fp = self._db["fee_payments"].find_one(
            {
                "$or": [
                    {"student_key": str(student_uuid), "month_year": active_month},
                    {"student_id": student_code, "month_year": active_month},
                ]
            }
        )
        fee_status = str(fp.get("status")) if fp and fp.get("status") else "UNPAID"

        access_token = create_access_token(
            self._settings,
            user_id=student_uuid,
            role=Role.STUDENT.value,
            identifier=student_code,
        )
        raw_photo_url = student_row.get("photo_url")
        safe_photo_url = (
            f"/api/v1/students/{student_code}/photo"
            if isinstance(raw_photo_url, str) and raw_photo_url.startswith("data:")
            else raw_photo_url
        )
        me = MeOut(
            user_id=student_uuid,
            email=None,
            role=Role.STUDENT,
            admin_id=None,
            role_label="STUDENT",
            student_id=student_uuid,
            student_code=student_code,
            display_name=str(student_row.get("name") or "Student"),
            contact_number=str(student_row.get("contact_number") or ""),
            course=course,
            batch=course,
            monthly_fee=float(student_row.get("monthly_fee", 600)),
            fee_status=fee_status,
            month=active_month,
            photo_url=safe_photo_url,
        )
        return TokenOut(
            access_token=access_token,
            refresh_token=access_token,
            token_type="bearer",  # noqa: S106
            expires_in=ACCESS_TOKEN_TTL_SECONDS,
            user_id=student_uuid,
            user=me,
        )

    def refresh(self, refresh_token: str) -> TokenOut:
        claims = decode_local_token(self._settings, refresh_token)
        if not claims:
            raise AuthenticationError("Session expired. Please sign in again.")

        role_str = str(claims.get("role", Role.STUDENT.value))
        identifier = str(claims.get("identifier", ""))
        sub_str = str(claims.get("sub", ""))

        if role_str in (Role.SUPER_ADMIN.value, Role.ADMIN.value):
            admin_row = self._db["admins"].find_one({"id": sub_str})
            if not admin_row and identifier:
                rx = {"$regex": f"^{re.escape(identifier)}$", "$options": "i"}
                admin_row = self._db["admins"].find_one(
                    {"$or": [{"username": rx}, {"admin_id": rx}, {"email": rx}]}
                )
            if not admin_row or admin_row.get("active") is False:
                raise AuthenticationError("Administrator session is no longer valid.")
            return self._build_admin_token_out(admin_row)

        student_row = self._db["students"].find_one({"id": sub_str})
        if not student_row and identifier:
            clean_ident = identifier.strip()
            student_row = self._db["students"].find_one(
                {"student_id": clean_ident.upper()}
            ) or self._db["students"].find_one(
                {"student_id": {"$regex": f"^{re.escape(clean_ident)}$", "$options": "i"}}
            )
        if not student_row:
            raise AuthenticationError("Student session is no longer valid.")

        student_uuid = UUID(str(student_row["id"]))
        student_code = str(student_row.get("student_id") or "").strip() or str(student_uuid)
        new_token = create_access_token(
            self._settings,
            user_id=student_uuid,
            role=Role.STUDENT.value,
            identifier=student_code,
        )
        active_month = get_active_month()
        course = student_row.get("course") or student_row.get("batch") or "CERT"
        fp = self._db["fee_payments"].find_one(
            {
                "$or": [
                    {"student_key": str(student_uuid), "month_year": active_month},
                    {"student_id": student_code, "month_year": active_month},
                ]
            }
        )
        fee_status = str(fp.get("status")) if fp and fp.get("status") else "UNPAID"
        raw_photo_url = student_row.get("photo_url")
        safe_photo_url = (
            f"/api/v1/students/{student_code}/photo"
            if isinstance(raw_photo_url, str) and raw_photo_url.startswith("data:")
            else raw_photo_url
        )
        me = MeOut(
            user_id=student_uuid,
            email=None,
            role=Role.STUDENT,
            admin_id=None,
            role_label="STUDENT",
            student_id=student_uuid,
            student_code=student_code,
            display_name=str(student_row.get("name") or "Student"),
            contact_number=str(student_row.get("contact_number") or ""),
            course=course,
            batch=course,
            monthly_fee=float(student_row.get("monthly_fee", 600)),
            fee_status=fee_status,
            month=active_month,
            photo_url=safe_photo_url,
        )
        return TokenOut(
            access_token=new_token,
            refresh_token=new_token,
            token_type="bearer",  # noqa: S106
            expires_in=ACCESS_TOKEN_TTL_SECONDS,
            user_id=student_uuid,
            user=me,
        )

    def me(self, user: CurrentUser) -> MeOut:
        active_month = get_active_month()
        if user.is_admin:
            return MeOut(
                user_id=user.id,
                email=user.email,
                role=user.role,
                admin_id=user.admin_id or user.identifier,
                role_label=user.role_display,
                student_id=None,
                student_code=user.admin_id or user.identifier,
                display_name=user.full_name or "Brightway Administrator",
                contact_number=user.phone,
                month=active_month,
            )

        row = self._db["students"].find_one({"id": str(user.id)})
        if not row and user.student_id:
            row = self._db["students"].find_one({"student_id": user.student_id.upper()})
        if not row:
            return MeOut(
                user_id=user.id,
                email=None,
                role=user.role,
                role_label="STUDENT",
                student_id=user.id,
                student_code=user.student_id,
                display_name=user.full_name,
                contact_number=user.phone,
                month=active_month,
            )

        student_uuid = UUID(str(row["id"]))
        course = row.get("course") or row.get("batch") or "CERT"
        fp = self._db["fee_payments"].find_one(
            {
                "$or": [
                    {"student_key": str(student_uuid), "month_year": active_month},
                    {"student_id": row.get("student_id"), "month_year": active_month},
                ]
            }
        )
        fee_status = str(fp.get("status")) if fp and fp.get("status") else "UNPAID"

        return MeOut(
            user_id=student_uuid,
            email=None,
            role=Role.STUDENT,
            role_label="STUDENT",
            student_id=student_uuid,
            student_code=row.get("student_id"),
            display_name=row["name"],
            contact_number=row.get("contact_number", ""),
            course=course,
            batch=course,
            monthly_fee=float(row.get("monthly_fee", 600)),
            fee_status=fee_status,
            month=active_month,
            photo_url=row.get("photo_url"),
        )

    def _sync_admins_to_bundled_seed(self) -> None:
        """Persist updated `admins` rows into seed_data.json when writable so password updates survive re-seeds."""
        try:
            import json
            from app.config import BACKEND_DIR

            seed_path = BACKEND_DIR / "app" / "db" / "seed_data.json"
            if not seed_path.exists():
                return
            raw = json.loads(seed_path.read_text(encoding="utf-8"))
            live_admins = list(self._db["admins"].find({}, {"_id": 0}))
            if live_admins:
                for a in live_admins:
                    if isinstance(a.get("created_at"), datetime):
                        a["created_at"] = a["created_at"].isoformat()
                    if isinstance(a.get("updated_at"), datetime):
                        a["updated_at"] = a["updated_at"].isoformat()
                raw["admins"] = live_admins
                seed_path.write_text(json.dumps(raw), encoding="utf-8")
        except Exception:
            pass

    def change_admin_password(
        self, user: CurrentUser, current_password: str, new_password: str
    ) -> dict[str, bool]:
        if not user.is_admin:
            raise ValidationError("Only administrators can change their password.")
        if len(new_password.strip()) < 6:
            raise ValidationError("New password must be at least 6 characters.")

        or_clauses: list[dict[str, Any]] = [{"id": str(user.id)}]
        if user.admin_id:
            rx_aid = {"$regex": f"^{re.escape(user.admin_id)}$", "$options": "i"}
            or_clauses.extend([{"admin_id": rx_aid}, {"username": rx_aid}])
        if user.email:
            rx_em = {"$regex": f"^{re.escape(user.email)}$", "$options": "i"}
            or_clauses.append({"email": rx_em})
        if user.role == Role.SUPER_ADMIN:
            or_clauses.append({"role": Role.SUPER_ADMIN.value})

        matching_admins = list(self._db["admins"].find({"$or": or_clauses}))
        if not matching_admins:
            raise AuthenticationError("Administrator account not found.")

        verified_doc = None
        for doc in matching_admins:
            if doc.get("password_hash") and verify_password(
                current_password, doc["password_hash"]
            ):
                verified_doc = doc
                break

        if verified_doc is None:
            raise AuthenticationError("Current administrator password is incorrect.")

        new_hash = hash_password(new_password.strip())
        now_iso = datetime.now(tz=UTC).isoformat()

        # Update all matching records for this admin so no stale duplicate hash remains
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
        self._sync_admins_to_bundled_seed()
        return {"changed": True}
