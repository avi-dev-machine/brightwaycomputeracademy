"""Constants and dynamic active-month resolution shared across the application."""

from datetime import datetime
from enum import StrEnum
from zoneinfo import ZoneInfo

API_V1_PREFIX = "/api/v1"
CURRENCY = "INR"
MIN_ONLINE_PAYMENT_PAISE = 100
MAX_PAGE_SIZE = 500

# Fee collection in the system starts from December 2026 ("2026-12") and
# automatically progresses month-by-month as real calendar time advances.
BASELINE_ACTIVE_MONTH = "2026-12"
CURRENT_ACTIVE_MONTH = BASELINE_ACTIVE_MONTH

MONTH_NAMES: dict[str, str] = {
    "01": "January",
    "02": "February",
    "03": "March",
    "04": "April",
    "05": "May",
    "06": "June",
    "07": "July",
    "08": "August",
    "09": "September",
    "10": "October",
    "11": "November",
    "12": "December",
}


def get_active_month(override_month: str | None = None) -> str:
    """Return the active billing month (YYYY-MM).
    Starts at '2026-12' (December 2026) and automatically advances with the
    real-world calendar month in Asia/Kolkata (IST) from December 2026 onward.
    """
    if override_month and override_month.strip():
        return override_month.strip()
    try:
        now_ist = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%Y-%m")
    except Exception:
        now_ist = datetime.utcnow().strftime("%Y-%m")
    return now_ist if now_ist >= BASELINE_ACTIVE_MONTH else BASELINE_ACTIVE_MONTH


def format_month_label(month_year: str) -> str:
    """Format '2026-12' -> 'December 2026'."""
    parts = (month_year or get_active_month()).split("-")
    if len(parts) == 2 and parts[1] in MONTH_NAMES:
        return f"{MONTH_NAMES[parts[1]]} {parts[0]}"
    return month_year


class Role(StrEnum):
    SUPER_ADMIN = "SUPER_ADMIN"
    ADMIN = "ADMIN"
    STUDENT = "STUDENT"


class PaymentStatus(StrEnum):
    PAID = "PAID"
    UNPAID = "UNPAID"
    ABSENT_FOR_MONTH = "ABSENT FOR MONTH"
    PARTIALLY_PAID = "PARTIALLY PAID"
    PENDING_CONFIRMATION = "PENDING CONFIRMATION"
    PENDING = "PENDING"
    FAILED = "FAILED"
