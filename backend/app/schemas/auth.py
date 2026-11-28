from uuid import UUID

from pydantic import BaseModel, Field

from app.core.constants import Role


class LoginRequest(BaseModel):
    identifier: str | None = Field(
        default=None,
        max_length=254,
        description="Student ID (e.g. RG240017), Fee Admin Email/ID (e.g. ADM001), or Super Admin Username",
    )
    student_id: str | None = Field(default=None, max_length=254)
    username: str | None = Field(default=None, max_length=254)
    email: str | None = Field(default=None, max_length=254)
    password: str | None = Field(
        default=None,
        max_length=128,
        description="Passcode, contact number, or admin password",
    )
    contact_number: str | None = Field(default=None, max_length=64)
    expected_role: str | None = Field(
        default=None,
        max_length=32,
        description="Optional expected role (SUPER_ADMIN, ADMIN, STUDENT) enforced during sign-in",
    )

    @property
    def login_id(self) -> str:
        val = (
            self.identifier
            or self.student_id
            or self.username
            or self.email
            or ""
        ).strip()
        if not val:
            raise ValueError("Student ID or Admin Email/ID is required.")
        return val

    @property
    def secret(self) -> str:
        val = (self.password or self.contact_number or "").strip()
        if not val:
            raise ValueError("Passcode / Contact Number / Password is required.")
        return val


class GoogleLoginRequest(BaseModel):
    credential: str | None = Field(
        default=None,
        description="Google ID token (JWT) or OAuth access token",
    )
    id_token: str | None = Field(default=None)
    access_token: str | None = Field(default=None)
    email: str | None = Field(default=None, max_length=254)
    name: str | None = Field(default=None, max_length=200)
    password: str | None = Field(default=None, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=10, max_length=4096)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=6, max_length=128)


class MeOut(BaseModel):
    user_id: UUID
    email: str | None = None
    role: Role
    admin_id: str | None = None
    role_label: str | None = None
    student_id: UUID | None = None
    student_code: str | None = None
    teacher_id: UUID | None = None
    display_name: str | None = None
    contact_number: str | None = None
    course: str | None = None
    batch: str | None = None
    monthly_fee: float | None = None
    fee_status: str | None = None
    month: str | None = None
    photo_url: str | None = None


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"  # noqa: S105
    expires_in: int
    user_id: UUID
    user: MeOut | None = None
