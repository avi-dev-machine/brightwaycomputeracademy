"""Unified Institute Management Router (`/api/v1/admin`, `/api/v1/admissions`, `/api/v1/albums`).

Enforces strict Three-Level RBAC:
- `SuperAdminDep` (`SUPER_ADMIN` only): Student CRUD, Fee Admin Account Management (Create, Reset Password,
  Activate/Deactivate, Remove while preserving historical invoices), Cash Flow Management,
  Online Admission Approval, Photo Albums Management, System ON/OFF Toggles, Activity Logs, Database Backup.
- `AdminDep` (`SUPER_ADMIN` or `ADMIN` / Fee Admin): Student Directory Access, Monthly Fee Management (12 months),
  Fee Status Updates (`PAID`, `UNPAID`, `ABSENT FOR MONTH`, `PARTIALLY PAID`, `PENDING CONFIRMATION`),
  Generalized Bill Generation, Payment Date Editing with Audit Trail, Monthly Absence Tracker & Teacher Notifications,
  WhatsApp Receipt Dispatch & Logs, Daily Collection Report, and Excel Exports.
"""

import json
from typing import Any

from fastapi import APIRouter, Header, Response, status
from pydantic import BaseModel, ConfigDict, Field

from app.api.v1.students import StudentWritePayload
from app.core.constants import get_active_month
from app.dependencies import (
    AdminDep,
    ContainerDep,
    CurrentUserDep,
    OptionalUserDep,
    SuperAdminDep,
    csv_import_service,
    payment_service,
    report_service,
    student_service,
)
from app.schemas.common import ApiResponse, ok
from app.services.management_service import ManagementService
from app.utils.pagination import Page, PageDep

router = APIRouter()
public_router = APIRouter()


def management_service(c: ContainerDep) -> ManagementService:
    return ManagementService(c.conn)


class FeeStatusTogglePayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    status: str = Field(default="PAID", max_length=32)
    month: str | None = Field(default=None)
    amount: float | None = Field(default=None, ge=0)
    discount: float | None = Field(default=None, ge=0)
    admission_fees: float | None = Field(default=None, ge=0)
    tuition_fees: float | None = Field(default=None, ge=0)
    exam_fees: float | None = Field(default=None, ge=0)
    prospectus_fees: float | None = Field(default=None, ge=0)
    other_fees: float | None = Field(default=None, ge=0)
    payment_date: str | None = Field(default=None, max_length=64)
    payment_mode: str | None = Field(default="CASH", max_length=32)
    received_by: str | None = Field(default=None, max_length=120)
    reference: str | None = Field(default=None, max_length=120)
    remarks: str | None = Field(default=None, max_length=250)


class CreateAdminPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    full_name: str | None = Field(default=None, max_length=120)
    display_name: str | None = Field(default=None, max_length=120)
    admin_id: str | None = Field(default=None, max_length=64)
    username: str | None = Field(default=None, max_length=64)
    email: str | None = Field(default=None, max_length=254)
    password: str = Field(min_length=6, max_length=128)
    contact_number: str | None = Field(default=None, max_length=32)
    role: str = Field(default="ADMIN", max_length=32)


class UpdateAdminPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    full_name: str | None = Field(default=None, max_length=120)
    display_name: str | None = Field(default=None, max_length=120)
    admin_id: str | None = Field(default=None, max_length=64)
    email: str | None = Field(default=None, max_length=254)
    contact_number: str | None = Field(default=None, max_length=32)


class ResetAdminPasswordPayload(BaseModel):
    new_password: str = Field(min_length=6, max_length=128)


class AdminStatusPayload(BaseModel):
    active: bool


class MonthlyAbsencePayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    student_id: str = Field(min_length=1, max_length=128)
    month_year: str | None = Field(default=None, max_length=32)
    month: str | None = Field(default=None, max_length=32)
    status: str = Field(default="ABSENT FOR MONTH", max_length=40)
    reported_by_teacher: str = Field(default="Course Faculty", max_length=160)
    teacher_contact: str | None = Field(default="", max_length=32)
    reason: str = Field(
        default="Not attending classes for the entire month", max_length=300
    )
    remarks: str | None = Field(default="", max_length=300)


class CashFlowUnlockPayload(BaseModel):
    password: str = Field(default="", max_length=128)


class ExpenseCreatePayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    description: str | None = Field(default=None, max_length=250)
    title: str | None = Field(default=None, max_length=250)
    category: str = Field(default="INSTITUTE_EXPENSE", max_length=80)
    amount: float = Field(gt=0)
    payment_mode: str = Field(default="CASH", max_length=32)
    expense_date: str | None = Field(default=None, max_length=32)


class OnlineAdmissionPayload(BaseModel):
    model_config = ConfigDict(extra="ignore")

    form_type: str | None = Field(default="CERT", max_length=32)
    student_name: str = Field(min_length=1, max_length=200)
    parent_name: str | None = Field(default="", max_length=200)
    mother_name: str | None = Field(default="", max_length=200)
    guardian_occupation: str | None = Field(default="", max_length=200)
    dob: str | None = Field(default="", max_length=32)
    gender: str | None = Field(default="", max_length=32)
    medium: str | None = Field(default="E", max_length=32)
    religion: str | None = Field(default="", max_length=64)
    qualification: str | None = Field(default="", max_length=300)
    contact_number: str = Field(min_length=10, max_length=32)
    whatsapp_number: str | None = Field(default="", max_length=32)
    guardian_contact: str | None = Field(default="", max_length=32)
    address: str | None = Field(default="", max_length=500)
    district: str | None = Field(default="", max_length=120)
    pin_code: str | None = Field(default="", max_length=16)
    course: str = Field(default="CERT", max_length=120)
    course_name: str | None = Field(default="", max_length=120)
    course_code: str | None = Field(default="", max_length=64)
    asc_centre_name: str | None = Field(
        default="BRIGHTWAY COMPUTER EDUCATION", max_length=160
    )
    asc_centre_code: str | None = Field(default="WB-631", max_length=64)
    reference_from: str | None = Field(default="", max_length=120)
    class_timing: str | None = Field(default="", max_length=120)
    admission_date: str | None = Field(default=None, max_length=32)
    photo_data_url: str | None = Field(default=None)


class ApproveAdmissionPayload(BaseModel):
    student_id: str | None = Field(default=None, max_length=64)
    monthly_fee: float | None = Field(default=600, ge=0)
    password: str | None = Field(default=None, max_length=128)


class AlbumCreatePayload(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    year: int = Field(default=2026, ge=2000, le=2100)
    description: str | None = Field(default="", max_length=500)
    visible_to_students: bool = True


class AlbumPhotosUploadPayload(BaseModel):
    photos: list[dict[str, Any]]


# -----------------------------------------------------------------------------
# 1. Dashboard & Monthly Fee Management (Accessible to SUPER_ADMIN and ADMIN)
# -----------------------------------------------------------------------------
@router.get("/dashboard", response_model=ApiResponse[dict[str, Any]])
def admin_dashboard(
    _user: AdminDep,
    container: ContainerDep,
    month: str | None = None,
    month_year: str | None = None,
    year: int | None = None,
    course: str | None = None,
    batch: str | None = None,
    active_status: str | None = None,
) -> ApiResponse[dict[str, Any]]:
    resolved_month = get_active_month(month or month_year)
    return ok(
        report_service(container).dashboard(
            month_year=resolved_month,
            year=year,
            batch=course or batch,
            active_status=active_status,
        )
    )


@router.get("/students", response_model=ApiResponse[Page[dict[str, Any]]])
def admin_list_students(
    page: PageDep,
    _user: AdminDep,
    container: ContainerDep,
    search: str | None = None,
    course: str | None = None,
    batch: str | None = None,
    fee_status: str | None = None,
    id_status: str | None = None,
    active_status: str | None = None,
    month: str | None = None,
    month_year: str | None = None,
    sort_by: str | None = None,
    sort_order: str | None = None,
) -> ApiResponse[Page[dict[str, Any]]]:
    resolved_month = get_active_month(month or month_year)
    return ok(
        student_service(container).list(
            page,
            search=search,
            course=course or batch,
            fee_status=fee_status,
            id_status=id_status,
            active_status=active_status,
            month_year=resolved_month,
            sort_by=sort_by,
            sort_order=sort_order,
        )
    )


@router.get("/students/{student_id}", response_model=ApiResponse[dict[str, Any]])
def admin_get_student_profile(
    student_id: str,
    user: AdminDep,
    container: ContainerDep,
    year: int | None = None,
    month: str | None = None,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        student_service(container).get(user, student_id, year=year, month=month)
    )


@router.post(
    "/students/{student_id}/fee-status", response_model=ApiResponse[dict[str, Any]]
)
def admin_set_fee_status(
    student_id: str,
    payload: FeeStatusTogglePayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    resolved_month = get_active_month(payload.month)
    res = payment_service(container).record_admin_payment(
        user,
        student_id=student_id,
        month_year=resolved_month,
        status=payload.status,
        amount=payload.amount,
        discount=payload.discount,
        admission_fees=payload.admission_fees,
        tuition_fees=payload.tuition_fees,
        exam_fees=payload.exam_fees,
        prospectus_fees=payload.prospectus_fees,
        other_fees=payload.other_fees,
        payment_date=payload.payment_date,
        payment_mode=payload.payment_mode,
        received_by=payload.received_by,
        reference=payload.reference,
        remarks=payload.remarks,
    )
    management_service(container).log_activity(
        user,
        "UPDATE_FEE_STATUS",
        f"{student_id} ({resolved_month})",
        {
            "status": payload.status,
            "payment_mode": payload.payment_mode,
            "invoice_number": res.get("invoice_number"),
        },
    )
    return ok(res)


@router.get("/daily-collection", response_model=ApiResponse[dict[str, Any]])
def admin_daily_collection(
    _user: AdminDep,
    container: ContainerDep,
    date: str | None = None,
) -> ApiResponse[dict[str, Any]]:
    return ok(payment_service(container).daily_collection_report(date))


@router.get("/payment-corrections", response_model=ApiResponse[list[dict[str, Any]]])
def admin_payment_corrections(
    _user: AdminDep,
    container: ContainerDep,
    limit: int = 100,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(payment_service(container).list_payment_corrections(limit))


# -----------------------------------------------------------------------------
# 1B. Section 4: Monthly Absence Tracker (Accessible to SUPER_ADMIN and ADMIN)
# -----------------------------------------------------------------------------
@router.get("/absences", response_model=ApiResponse[dict[str, Any]])
def list_monthly_absences(
    user: AdminDep,
    container: ContainerDep,
    month_year: str | None = None,
    month: str | None = None,
    year: int | None = None,
    student_name: str | None = None,
    student_id: str | None = None,
    course: str | None = None,
    teacher: str | None = None,
    recorded_by_admin: str | None = None,
    status: str | None = None,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).list_monthly_absences(
            user,
            month_year=month_year or month,
            year=year,
            student_name=student_name,
            student_id=student_id,
            course=course,
            teacher=teacher,
            recorded_by_admin=recorded_by_admin,
            status=status,
        )
    )


@router.post(
    "/absences",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def record_monthly_absence(
    payload: MonthlyAbsencePayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).record_monthly_absence(
            user, payload.model_dump(exclude_none=True)
        )
    )


@router.patch(
    "/absences/{absence_id}", response_model=ApiResponse[dict[str, Any]]
)
@router.put(
    "/absences/{absence_id}", response_model=ApiResponse[dict[str, Any]]
)
def update_monthly_absence(
    absence_id: str,
    payload: dict[str, Any],
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).update_monthly_absence(
            user, absence_id, payload
        )
    )


@router.delete(
    "/absences/{absence_id}", response_model=ApiResponse[dict[str, Any]]
)
def delete_monthly_absence(
    absence_id: str,
    user: AdminDep,
    container: ContainerDep,
    reason: str = "Admin correction",
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).delete_monthly_absence(
            user, absence_id, reason=reason
        )
    )


# -----------------------------------------------------------------------------
# 2. Excel (.xlsx) & CSV Export Endpoints
# -----------------------------------------------------------------------------
@router.get("/export/students")
def export_students_sheet(
    _user: AdminDep,
    container: ContainerDep,
    format: str = "xlsx",
    active_status: str | None = None,
    course: str | None = None,
) -> Response:
    content, media_type, filename = csv_import_service(container).export_students(
        fmt=format, active_status=active_status, course=course
    )
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/monthly-fees")
def export_monthly_fees_sheet(
    _user: AdminDep,
    container: ContainerDep,
    month: str | None = None,
    year: int = 2026,
    format: str = "xlsx",
) -> Response:
    content, media_type, filename = csv_import_service(container).export_monthly_fees(
        year=year, month_year=month, fmt=format
    )
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/payment-history")
def export_payment_history_sheet(
    _user: AdminDep,
    container: ContainerDep,
    format: str = "xlsx",
) -> Response:
    content, media_type, filename = csv_import_service(
        container
    ).export_payment_history(fmt=format)
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# -----------------------------------------------------------------------------
# 3. Student CRUD — Create & Edit Accessible to SUPER_ADMIN and ADMIN (Fee Admin); Delete SUPER_ADMIN only
# -----------------------------------------------------------------------------
@router.post(
    "/students",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def admin_create_student(
    payload: StudentWritePayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    res = student_service(container).create(payload.model_dump(exclude_none=True))
    management_service(container).log_activity(
        user, "CREATE_STUDENT", f"{res['name']} ({res['student_id']})"
    )
    return ok(res)


@router.put("/students/{student_id}", response_model=ApiResponse[dict[str, Any]])
@router.patch("/students/{student_id}", response_model=ApiResponse[dict[str, Any]])
def admin_update_student(
    student_id: str,
    payload: StudentWritePayload,
    user: AdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    res = student_service(container).update(
        student_id, payload.model_dump(exclude_unset=True)
    )
    management_service(container).log_activity(
        user,
        "UPDATE_STUDENT",
        f"{res['name']} ({res['student_id']})",
        {"active": res.get("active")},
    )
    return ok(res)


@router.delete("/students/{student_id}", response_model=ApiResponse[dict[str, Any]])
def admin_delete_student(
    student_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    res = student_service(container).delete(student_id)
    management_service(container).log_activity(user, "DELETE_STUDENT", student_id)
    return ok(res)


# -----------------------------------------------------------------------------
# 4. Section 3: Fee Admin Accounts Management — SUPER_ADMIN ONLY
# -----------------------------------------------------------------------------
@router.get("/admins", response_model=ApiResponse[list[dict[str, Any]]])
@router.get("/users", response_model=ApiResponse[list[dict[str, Any]]])
@router.get("/fee-admins", response_model=ApiResponse[list[dict[str, Any]]])
def list_admin_accounts(
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(management_service(container).list_admins(user))


@router.post(
    "/admins",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
@router.post(
    "/users",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
@router.post(
    "/fee-admins",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def create_admin_account(
    payload: CreateAdminPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).create_admin(
            user, payload.model_dump(exclude_none=True)
        )
    )


@router.post(
    "/admins/{admin_id}/reset-password",
    response_model=ApiResponse[dict[str, Any]],
)
@router.post(
    "/users/{admin_id}/reset-password",
    response_model=ApiResponse[dict[str, Any]],
)
def reset_fee_admin_password(
    admin_id: str,
    payload: ResetAdminPasswordPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).reset_admin_password(
            user, admin_id, payload.new_password
        )
    )


@router.patch(
    "/admins/{admin_id}",
    response_model=ApiResponse[dict[str, Any]],
)
@router.put(
    "/admins/{admin_id}",
    response_model=ApiResponse[dict[str, Any]],
)
def update_fee_admin_account(
    admin_id: str,
    payload: UpdateAdminPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).update_admin(
            user, admin_id, payload.model_dump(exclude_unset=True)
        )
    )


@router.patch(
    "/admins/{admin_id}/status",
    response_model=ApiResponse[dict[str, Any]],
)
@router.patch(
    "/users/{admin_id}/status",
    response_model=ApiResponse[dict[str, Any]],
)
def set_fee_admin_status(
    admin_id: str,
    payload: AdminStatusPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).set_admin_active_status(
            user, admin_id, payload.active
        )
    )


@router.delete("/admins/{admin_id}", response_model=ApiResponse[dict[str, Any]])
@router.delete("/users/{admin_id}", response_model=ApiResponse[dict[str, Any]])
@router.delete("/fee-admins/{admin_id}", response_model=ApiResponse[dict[str, Any]])
def delete_admin_account(
    admin_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).delete_admin(user, admin_id))


# -----------------------------------------------------------------------------
# 5. Cash Flow Management — SUPER_ADMIN ONLY (Lifetime Statement Starting Dec 2026)
# -----------------------------------------------------------------------------
class OtherIncomeCreatePayload(BaseModel):
    description: str = Field(min_length=1, max_length=300)
    category: str | None = Field(default="OTHER_INCOME", max_length=100)
    amount: float = Field(gt=0)
    payment_mode: str | None = Field(default="CASH", max_length=50)
    income_date: str | None = Field(default=None, max_length=32)
    month_year: str | None = Field(default=None, max_length=16)
    reference: str | None = Field(default=None, max_length=100)
    student_id: str | None = Field(default=None, max_length=64)


class CashFlowOpeningBalancePayload(BaseModel):
    opening_balance: float | None = None
    notes: str | None = Field(default="", max_length=300)


@router.post("/cash-flow/unlock", response_model=ApiResponse[dict[str, bool]])
def unlock_cash_flow(
    payload: CashFlowUnlockPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, bool]]:
    return ok(
        management_service(container).verify_cashflow_access(user, payload.password)
    )


@router.put("/cash-flow/opening-balance", response_model=ApiResponse[dict[str, Any]])
def update_cash_flow_opening_balance(
    payload: CashFlowOpeningBalancePayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).set_cashflow_opening_balance(
            user, payload.opening_balance, payload.notes
        )
    )


@router.get("/cash-flow", response_model=ApiResponse[dict[str, Any]])
def get_cash_flow(
    user: SuperAdminDep,
    container: ContainerDep,
    year: int = 2026,
    month: str | None = None,
    date: str | None = None,
    view_mode: str | None = None,
    transaction_type: str | None = None,
    payment_mode: str | None = None,
    student_search: str | None = None,
    cashflow_password: str | None = None,
    x_cashflow_password: str | None = Header(default=None, alias="X-Cashflow-Password"),
) -> ApiResponse[dict[str, Any]]:
    pwd = x_cashflow_password or cashflow_password
    return ok(
        management_service(container).get_cashflow_dashboard(
            user,
            pwd,
            year=year,
            month_year=month,
            date_str=date,
            view_mode=view_mode,
            transaction_type=transaction_type,
            payment_mode=payment_mode,
            student_search=student_search,
        )
    )


@router.post(
    "/cash-flow/other-income",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def add_cash_flow_other_income(
    payload: OtherIncomeCreatePayload,
    user: SuperAdminDep,
    container: ContainerDep,
    cashflow_password: str | None = None,
    x_cashflow_password: str | None = Header(default=None, alias="X-Cashflow-Password"),
) -> ApiResponse[dict[str, Any]]:
    pwd = x_cashflow_password or cashflow_password
    return ok(
        management_service(container).add_other_income(
            user, pwd, payload.model_dump(exclude_none=True)
        )
    )


@router.delete(
    "/cash-flow/other-income/{income_id}", response_model=ApiResponse[dict[str, Any]]
)
def delete_cash_flow_other_income(
    income_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
    cashflow_password: str | None = None,
    x_cashflow_password: str | None = Header(default=None, alias="X-Cashflow-Password"),
) -> ApiResponse[dict[str, Any]]:
    pwd = x_cashflow_password or cashflow_password
    return ok(
        management_service(container).delete_other_income(user, pwd, income_id)
    )


@router.post(
    "/cash-flow/expenses",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def add_cash_flow_expense(
    payload: ExpenseCreatePayload,
    user: SuperAdminDep,
    container: ContainerDep,
    cashflow_password: str | None = None,
    x_cashflow_password: str | None = Header(default=None, alias="X-Cashflow-Password"),
) -> ApiResponse[dict[str, Any]]:
    pwd = x_cashflow_password or cashflow_password
    return ok(
        management_service(container).add_expense(
            user, pwd, payload.model_dump(exclude_none=True)
        )
    )


@router.delete(
    "/cash-flow/expenses/{expense_id}", response_model=ApiResponse[dict[str, Any]]
)
def delete_cash_flow_expense(
    expense_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
    cashflow_password: str | None = None,
    x_cashflow_password: str | None = Header(default=None, alias="X-Cashflow-Password"),
) -> ApiResponse[dict[str, Any]]:
    pwd = x_cashflow_password or cashflow_password
    return ok(
        management_service(container).delete_expense(user, pwd, expense_id)
    )


# -----------------------------------------------------------------------------
# 6. Online Admission Approvals — SUPER_ADMIN ONLY
# -----------------------------------------------------------------------------
@router.get("/admissions", response_model=ApiResponse[list[dict[str, Any]]])
def list_online_admissions(
    user: SuperAdminDep,
    container: ContainerDep,
    status: str | None = None,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(management_service(container).list_admissions(user, status))


@router.post(
    "/admissions/{admission_id}/approve", response_model=ApiResponse[dict[str, Any]]
)
def approve_online_admission(
    admission_id: str,
    payload: ApproveAdmissionPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).approve_admission(
            user, admission_id, payload.model_dump(exclude_none=True)
        )
    )


@router.post(
    "/admissions/{admission_id}/reject", response_model=ApiResponse[dict[str, Any]]
)
def reject_online_admission(
    admission_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).reject_admission(user, admission_id))


# -----------------------------------------------------------------------------
# 7. Year-Wise Photo Album Management — SUPER_ADMIN ONLY
# -----------------------------------------------------------------------------
@router.get("/albums", response_model=ApiResponse[list[dict[str, Any]]])
def admin_list_albums(
    _user: SuperAdminDep,
    container: ContainerDep,
    year: int | None = None,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(
        management_service(container).list_photo_albums(year=year, for_student=False)
    )


@router.post(
    "/albums",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def admin_create_album(
    payload: AlbumCreatePayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).create_photo_album(user, payload.model_dump())
    )


@router.post(
    "/albums/{album_id}/photos", response_model=ApiResponse[dict[str, Any]]
)
def admin_add_album_photos(
    album_id: str,
    payload: AlbumPhotosUploadPayload,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).add_photos_to_album(
            user, album_id, payload.photos
        )
    )


@router.delete(
    "/albums/{album_id}/photos/{photo_id}",
    response_model=ApiResponse[dict[str, Any]],
)
def admin_delete_album_photo(
    album_id: str,
    photo_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).delete_photo_from_album(
            user, album_id, photo_id
        )
    )


@router.delete("/albums/{album_id}", response_model=ApiResponse[dict[str, Any]])
def admin_delete_album(
    album_id: str,
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).delete_photo_album(user, album_id))


# -----------------------------------------------------------------------------
# 8. System ON/OFF Controls, Activity Logs & Database Backup — SUPER_ADMIN ONLY
# -----------------------------------------------------------------------------
@router.get("/settings", response_model=ApiResponse[dict[str, Any]])
def get_admin_settings(
    _user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).get_system_settings())


@router.put("/settings", response_model=ApiResponse[dict[str, Any]])
@router.patch("/settings", response_model=ApiResponse[dict[str, Any]])
def update_admin_settings(
    payload: dict[str, Any],
    user: SuperAdminDep,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).update_system_settings(user, payload))


@router.get("/activity-logs", response_model=ApiResponse[list[dict[str, Any]]])
def list_admin_activity_logs(
    _user: SuperAdminDep,
    container: ContainerDep,
    limit: int = 100,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(management_service(container).list_activity_logs(limit))


@router.get("/backup")
def download_database_backup(
    user: SuperAdminDep,
    container: ContainerDep,
) -> Response:
    snapshot = management_service(container).export_full_backup(user)
    raw = json.dumps(snapshot, indent=2, default=str).encode("utf-8")
    return Response(
        content=raw,
        media_type="application/json",
        headers={
            "Content-Disposition": 'attachment; filename="Brightway-Database-Backup.json"'
        },
    )


# -----------------------------------------------------------------------------
# 9. Public & Student Accessible Endpoints (Admissions, Albums, Public Settings)
# -----------------------------------------------------------------------------
@public_router.get("/public/settings", response_model=ApiResponse[dict[str, Any]])
def get_public_settings(container: ContainerDep) -> ApiResponse[dict[str, Any]]:
    return ok(management_service(container).get_system_settings())


@public_router.post(
    "/admissions/submit",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
@public_router.post(
    "/admissions",
    response_model=ApiResponse[dict[str, Any]],
    status_code=status.HTTP_201_CREATED,
)
def submit_online_admission(
    payload: OnlineAdmissionPayload,
    container: ContainerDep,
) -> ApiResponse[dict[str, Any]]:
    return ok(
        management_service(container).submit_admission(
            payload.model_dump(exclude_none=True)
        )
    )


@public_router.get("/albums", response_model=ApiResponse[list[dict[str, Any]]])
def list_student_photo_albums(
    container: ContainerDep,
    year: int | None = None,
    _user: OptionalUserDep = None,
) -> ApiResponse[list[dict[str, Any]]]:
    return ok(
        management_service(container).list_photo_albums(year=year, for_student=True)
    )
