"""JWT verification and CurrentUser dependency for Brightway Computer Education."""

import re
from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

from app.config import Settings, get_settings
from app.core.constants import Role
from app.core.errors import AuthenticationError, AuthorizationError
from app.core.jwt_signer import decode_local_token
from app.db.client import DbConn

_bearer = HTTPBearer(auto_error=False)
_jwks_clients: dict[str, PyJWKClient] = {}


@dataclass(frozen=True)
class CurrentUser:
    id: UUID
    role: Role
    email: str | None = None
    phone: str | None = None
    full_name: str | None = None
    identifier: str | None = None
    admin_id: str | None = None
    student_id: str | None = None
    must_change_password: bool = False

    @property
    def is_admin(self) -> bool:
        return self.role in (Role.SUPER_ADMIN, Role.ADMIN)

    @property
    def role_display(self) -> str:
        if self.role == Role.SUPER_ADMIN:
            return "SUPER ADMIN"
        if self.role == Role.ADMIN:
            return "FEE ADMIN"
        return "STUDENT"


def _extract_token(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None,
) -> str:
    if credentials and credentials.scheme.lower() == "bearer" and credentials.credentials:
        return credentials.credentials
    cookie_token = request.cookies.get("bw_access_token")
    if cookie_token:
        return cookie_token
    raise AuthenticationError("Missing authentication token.")


def verify_jwt(token: str, settings: Settings) -> dict:
    """Decode and validate a local Brightway JWT (or external JWKS/HS256 token)."""
    local_claims = decode_local_token(settings, token)
    if local_claims is not None:
        return local_claims

    jwks_url = settings.supabase_jwks_url
    secret = settings.supabase_jwt_secret.get_secret_value()

    try:
        header = jwt.get_unverified_header(token)
    except jwt.InvalidTokenError as exc:
        raise AuthenticationError("Malformed authentication token.") from exc

    alg = header.get("alg", "")
    try:
        if alg in ("RS256", "ES256") and jwks_url:
            client = _jwks_clients.get(jwks_url)
            if client is None:
                client = PyJWKClient(jwks_url, cache_keys=True)
                _jwks_clients[jwks_url] = client
            signing_key = client.get_signing_key_from_jwt(token).key
            return jwt.decode(
                token,
                signing_key,
                algorithms=[alg],
                audience=settings.jwt_audience,
                options={"require": ["sub", "exp"]},
            )
        if alg == "HS256" and secret:
            return jwt.decode(
                token,
                secret,
                algorithms=["HS256"],
                audience=settings.jwt_audience,
                options={"require": ["sub", "exp"]},
            )
    except jwt.ExpiredSignatureError as exc:
        raise AuthenticationError("Authentication token has expired.") from exc
    except jwt.InvalidTokenError as exc:
        raise AuthenticationError("Invalid authentication token.") from exc

    raise AuthenticationError("Invalid or expired authentication token.")


def get_current_user(
    request: Request,
    conn: DbConn,
    settings: Annotated[Settings, Depends(get_settings)],
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)] = None,
) -> CurrentUser:
    token = _extract_token(request, credentials)
    claims = verify_jwt(token, settings)

    try:
        sub_id = UUID(str(claims["sub"]))
    except (KeyError, ValueError) as exc:
        raise AuthenticationError("Token subject is not a valid UUID.") from exc

    sub_str = str(sub_id)
    raw_role = str(claims.get("role", "")).upper()
    identifier = str(claims.get("identifier", ""))

    # Resolve Admin from `admins` collection
    if raw_role in (Role.SUPER_ADMIN.value, Role.ADMIN.value):
        row = conn["admins"].find_one({"id": sub_str})
        if not row and identifier:
            row = conn["admins"].find_one(
                {
                    "$or": [
                        {"username": {"$regex": f"^{re.escape(identifier)}$", "$options": "i"}},
                        {"admin_id": {"$regex": f"^{re.escape(identifier)}$", "$options": "i"}},
                        {"email": {"$regex": f"^{re.escape(identifier)}$", "$options": "i"}},
                    ]
                }
            )
        if not row:
            raise AuthorizationError("Administrator account not found or revoked.")
        if row.get("active") is False:
            raise AuthorizationError("Administrator account has been deactivated.")

        role_enum = Role(row["role"])
        adm_id = (
            row.get("admin_id")
            or ("SUPERADMIN" if role_enum == Role.SUPER_ADMIN else row.get("username") or "ADM001")
        )
        disp_name = (
            row.get("full_name")
            or row.get("display_name")
            or ("Avijnan Purkait" if role_enum == Role.SUPER_ADMIN else row.get("username") or "Fee Admin")
        )
        return CurrentUser(
            id=UUID(str(row["id"])),
            role=role_enum,
            email=row.get("email"),
            phone=row.get("contact_number"),
            full_name=disp_name,
            identifier=adm_id,
            admin_id=adm_id,
            student_id=None,
            must_change_password=bool(row.get("must_change_password", False)),
        )

    # Resolve Student from `students` collection
    if raw_role == Role.STUDENT.value:
        row = conn["students"].find_one({"id": sub_str})
        if not row and identifier:
            clean_ident = identifier.strip()
            row = conn["students"].find_one(
                {"student_id": clean_ident.upper()}
            ) or conn["students"].find_one(
                {"student_id": {"$regex": f"^{re.escape(clean_ident)}$", "$options": "i"}}
            )
        if not row:
            raise AuthenticationError("Student profile not found. Please sign in again.")
        s_code = str(row.get("student_id") or "")
        return CurrentUser(
            id=UUID(str(row["id"])),
            role=Role.STUDENT,
            email=row.get("email"),
            phone=str(row.get("contact_number") or ""),
            full_name=str(row.get("name") or "Student"),
            identifier=s_code or str(row["id"]),
            admin_id=None,
            student_id=s_code,
            must_change_password=False,
        )

    # Fallback lookup across admins then students
    admin_row = conn["admins"].find_one({"id": sub_str})
    if admin_row:
        if admin_row.get("active") is False:
            raise AuthorizationError("Administrator account has been deactivated.")
        role_enum = Role(admin_row["role"])
        adm_id = admin_row.get("admin_id") or admin_row.get("username") or "ADM001"
        disp_name = (
            admin_row.get("full_name")
            or admin_row.get("display_name")
            or "Brightway Administrator"
        )
        return CurrentUser(
            id=UUID(str(admin_row["id"])),
            role=role_enum,
            email=admin_row.get("email"),
            phone=admin_row.get("contact_number"),
            full_name=disp_name,
            identifier=adm_id,
            admin_id=adm_id,
        )

    student_row = conn["students"].find_one({"id": sub_str})
    if student_row:
        s_code = str(student_row.get("student_id") or "")
        return CurrentUser(
            id=UUID(str(student_row["id"])),
            role=Role.STUDENT,
            phone=str(student_row.get("contact_number") or ""),
            full_name=str(student_row.get("name") or "Student"),
            identifier=s_code or str(student_row["id"]),
            student_id=s_code,
        )

    raise AuthenticationError("User account not found. Please sign in again.")


def get_optional_current_user(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    conn: DbConn,
    settings: Annotated[Settings, Depends(get_settings)],
) -> CurrentUser | None:
    try:
        return get_current_user(
            request=request,
            conn=conn,
            settings=settings,
            credentials=credentials,
        )
    except Exception:
        return None


AuthenticatedUser = Annotated[CurrentUser, Depends(get_current_user)]
OptionalUser = Annotated[CurrentUser | None, Depends(get_optional_current_user)]

