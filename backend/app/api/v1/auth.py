from typing import Any

from fastapi import APIRouter, Request

from app.config import get_settings
from app.dependencies import ContainerDep, CurrentUserDep, auth_service
from app.schemas.auth import (
    ChangePasswordRequest,
    GoogleLoginRequest,
    LoginRequest,
    MeOut,
    RefreshRequest,
    TokenOut,
)
from app.schemas.common import ApiResponse, ok
from app.utils.rate_limit import client_ip

router = APIRouter()


@router.post("/login", response_model=ApiResponse[TokenOut])
def login(
    payload: LoginRequest, request: Request, container: ContainerDep
) -> ApiResponse[TokenOut]:
    login_id = payload.login_id
    secret = payload.secret
    container.login_limiter.hit(f"ip:{client_ip(request)}")
    container.login_limiter.hit(f"login:{login_id.lower()}")
    return ok(
        auth_service(container).login(
            login_id, secret, expected_role=payload.expected_role
        )
    )


@router.post("/google", response_model=ApiResponse[TokenOut])
def google_login(
    payload: GoogleLoginRequest, request: Request, container: ContainerDep
) -> ApiResponse[TokenOut]:
    """Authenticate Super Admin via Google OAuth and enforce SUPER_ADMIN_EMAIL allowlist."""
    container.login_limiter.hit(f"ip:{client_ip(request)}")
    return ok(auth_service(container).google_login(payload))


@router.get("/google/config", response_model=ApiResponse[dict[str, Any]])
def google_config() -> ApiResponse[dict[str, Any]]:
    settings = get_settings()
    return ok(
        {
            "google_client_id": settings.google_client_id,
            "super_admin_oauth_enabled": True,
        }
    )


@router.post("/refresh", response_model=ApiResponse[TokenOut])
def refresh(
    payload: RefreshRequest, request: Request, container: ContainerDep
) -> ApiResponse[TokenOut]:
    container.login_limiter.hit(f"ip:{client_ip(request)}")
    return ok(auth_service(container).refresh(payload.refresh_token))


@router.get("/me", response_model=ApiResponse[MeOut])
def me(user: CurrentUserDep, container: ContainerDep) -> ApiResponse[MeOut]:
    return ok(auth_service(container).me(user))


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest, user: CurrentUserDep, container: ContainerDep
) -> ApiResponse[dict[str, bool]]:
    return ok(
        auth_service(container).change_admin_password(
            user, payload.current_password, payload.new_password
        )
    )
