from typing import Any
from uuid import UUID

from fastapi import APIRouter, Header, Request, Response, status
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, ConfigDict, Field

from app.core.constants import get_active_month
from app.dependencies import (
    AdminDep,
    ContainerDep,
    CurrentUserDep,
    OptionalUserDep,
    SuperAdminDep,
    payment_service,
)
from app.schemas.common import ApiResponse, ok
from app.utils.pagination import Page, PageDep
from app.utils.rate_limit import client_ip

router = APIRouter()


class CreateOrderPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    month_year: str | None = Field(
        default=None,
        description="Target billing month in YYYY-MM format (defaults to active month 2026-06)",
    )
    student_id: str | None = Field(
        default=None,
        max_length=64,
    )


class VerifyPaymentPayload(BaseModel):
    razorpay_order_id: str = Field(min_length=4, max_length=128)
    razorpay_payment_id: str = Field(min_length=4, max_length=128)
    razorpay_signature: str = Field(min_length=16, max_length=256)


class AdminRecordPaymentPayload(BaseModel):
    student_id: str = Field(min_length=1, max_length=64)
    month_year: str | None = Field(default=None)
    status: str = Field(default="PAID", max_length=32)
    amount: float | None = Field(default=None, ge=0)
    discount: float | None = Field(default=None, ge=0)
    admission_fees: float | None = Field(default=None, ge=0)
    tuition_fees: float | None = Field(default=None, ge=0)
    exam_fees: float | None = Field(default=None, ge=0)
    prospectus_fees: float | None = Field(default=None, ge=0)
    other_fees: float | None = Field(default=None, ge=0)
    payment_date: str | None = Field(default=None, max_length=64)
    reference: str | None = Field(default=None, max_length=120)
    payment_mode: str | None = Field(default="CASH", max_length=32)
    received_by: str | None = Field(default=None, max_length=120)
    remarks: str | None = Field(default=None, max_length=250)


class UpdatePaymentDatePayload(BaseModel):
    payment_date: str = Field(min_length=4, max_length=64)
    reason: str = Field(min_length=2, max_length=300)


class InvoiceCounterStatePayload(BaseModel):
    series: str = Field(default="A", min_length=1, max_length=4)
    sequence: int = Field(default=0, ge=0)


@router.get("", response_model=ApiResponse[Page[dict[str, Any]]])
def list_payments(
    page: PageDep,
    user: CurrentUserDep,
    container: ContainerDep,
    student_id: str | None = None,
    status: str | None = None,
    month_year: str | None = None,
) -> ApiResponse[Page[dict[str, Any]]]:
    return ok(
        payment_service(container).list_payments(
            user,
            page,
            student_id=student_id,
            status=status,
            month_year=month_year,
        )
    )


@router.get("/invoice-counter", response_model=ApiResponse[dict[str, Any]])
def get_invoice_counter(
    _user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(payment_service(container).get_invoice_counter_state())


@router.post("/invoice-counter", response_model=ApiResponse[dict[str, Any]])
def set_invoice_counter(
    payload: InvoiceCounterStatePayload,
    _user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        payment_service(container).set_invoice_counter_state(
            series=payload.series, sequence=payload.sequence
        )
    )


@router.get("/date-audits", response_model=ApiResponse[list[dict[str, Any]]])
def list_payment_date_audits(
    _user: AdminDep,
    container: ContainerDep,
    limit: int = 100,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(payment_service(container).list_payment_date_audits(limit))


@router.get("/whatsapp-logs", response_model=ApiResponse[list[dict[str, Any]]])
def list_whatsapp_logs(
    _user: AdminDep,
    container: ContainerDep,
    limit: int = 100,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(payment_service(container).list_whatsapp_logs(limit))


@router.post(
    "/create-order",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    payload: CreateOrderPayload,
    user: CurrentUserDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    container.payment_limiter.hit(f"user:{user.id}")
    return ok(
        payment_service(container).create_order(
            user,
            month_year=get_active_month(payload.month_year),
            student_id=payload.student_id,
        )
    )


@router.post("/verify", response_model=ApiResponse[dict[str, Any]])
def verify_payment(
    payload: VerifyPaymentPayload,
    user: CurrentUserDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    container.payment_limiter.hit(f"user:{user.id}")
    return ok(
        payment_service(container).verify_checkout(
            user,
            razorpay_order_id=payload.razorpay_order_id,
            razorpay_payment_id=payload.razorpay_payment_id,
            razorpay_signature=payload.razorpay_signature,
        )
    )


@router.post("/webhooks/razorpay", response_model=ApiResponse[dict[str, Any]])
@router.post("/webhook", response_model=ApiResponse[dict[str, Any]])
async def razorpay_webhook(
    request: Request,
    container: ContainerDep,
    x_razorpay_signature: str = Header(default="", alias="X-Razorpay-Signature"),
) -> ApiResponse[dict[str, Any]]:
    container.webhook_limiter.hit(f"ip:{client_ip(request)}")
    raw_body = await request.body()
    return ok(
        payment_service(container).handle_webhook(
            raw_body=raw_body, signature=x_razorpay_signature
        )
    )


@router.post("/admin-record", response_model=ApiResponse[dict[str, Any]])
def admin_record_payment(
    payload: AdminRecordPaymentPayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        payment_service(container).record_admin_payment(
            user,
            student_id=payload.student_id,
            month_year=get_active_month(payload.month_year),
            status=payload.status,
            amount=payload.amount,
            discount=payload.discount,
            admission_fees=payload.admission_fees,
            tuition_fees=payload.tuition_fees,
            exam_fees=payload.exam_fees,
            prospectus_fees=payload.prospectus_fees,
            other_fees=payload.other_fees,
            payment_date=payload.payment_date,
            reference=payload.reference,
            payment_mode=payload.payment_mode,
            received_by=payload.received_by,
            remarks=payload.remarks,
        )
    )


@router.get("/{payment_id}", response_model=ApiResponse[dict[str, Any]])
def get_payment(
    payment_id: UUID, user: CurrentUserDep, container: ContainerDep
) -> ApiResponse[dict[str, Any]]:
    return ok(payment_service(container).get_payment(user, payment_id))


@router.patch(
    "/{payment_id}/payment-date", response_model=ApiResponse[dict[str, Any]]
)
@router.post(
    "/{payment_id}/payment-date", response_model=ApiResponse[dict[str, Any]]
)
def update_payment_date(
    payment_id: UUID,
    payload: UpdatePaymentDatePayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        payment_service(container).update_payment_date(
            user,
            payment_id,
            new_payment_date=payload.payment_date,
            reason=payload.reason,
        )
    )


@router.post(
    "/{payment_id}/retry-whatsapp", response_model=ApiResponse[dict[str, Any]]
)
def retry_whatsapp_receipt(
    payment_id: UUID,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(payment_service(container).retry_whatsapp_receipt(user, payment_id))


@router.post(
    "/{payment_id}/send-sms", response_model=ApiResponse[dict[str, Any]]
)
@router.post(
    "/{payment_id}/retry-sms", response_model=ApiResponse[dict[str, Any]]
)
def send_sms_receipt(
    payment_id: UUID,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(payment_service(container).send_sms_receipt(user, payment_id))


@router.get("/{payment_id}/invoice", response_class=HTMLResponse)
def view_generalized_invoice_html(
    payment_id: UUID,
    container: ContainerDep,
    user: OptionalUserDep = None,
) -> HTMLResponse:
    html_str = payment_service(container).render_invoice_html(user, payment_id)
    return HTMLResponse(content=html_str)


@router.get("/{payment_id}/receipt.pdf")
def download_receipt_pdf(
    payment_id: UUID,
    container: ContainerDep,
    user: OptionalUserDep = None,
) -> Response:
    pdf_bytes, filename = payment_service(container).render_receipt_pdf(user, payment_id)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="{filename}"',
            "Content-Type": "application/pdf",
            "Cache-Control": "public, max-age=86400",
        },
    )
