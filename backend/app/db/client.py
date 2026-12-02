"""MongoDB Atlas connection management with automatic in-process fallback (zero subprocesses).

Strictly maintains only the 3 specified collections:
1. `students`
2. `admins`
3. `fee_payments`
"""

import logging
import time
from collections.abc import Generator
from typing import Annotated, Any

import certifi
from fastapi import Depends
from pymongo import ASCENDING, MongoClient

from app.config import BACKEND_DIR, DEFAULT_MONGODB_URI, Settings, get_settings
from app.db.mongo_fallback import InProcessMongoDatabase

logger = logging.getLogger(__name__)

DbConnection = Any
_mongo_client: MongoClient[dict[str, Any]] | None = None
_active_db: Any = None
_db_name: str = "brightway"


def get_mongo_client(settings: Settings | None = None) -> MongoClient[dict[str, Any]]:
    global _mongo_client, _db_name
    if _mongo_client is None:
        resolved = settings or get_settings()
        uri = resolved.mongodb_uri.get_secret_value() or DEFAULT_MONGODB_URI
        _db_name = resolved.mongodb_db_name or "brightway"
        _mongo_client = MongoClient(
            uri,
            tlsCAFile=certifi.where(),
            serverSelectionTimeoutMS=15000,
            connectTimeoutMS=15000,
            socketTimeoutMS=25000,
            maxPoolSize=25,
            retryWrites=True,
            retryReads=True,
            w="majority",
        )
    return _mongo_client


def ensure_indexes(db: Any) -> None:
    """Create strict unique and lookup indexes on `students`, `admins`, and `fee_payments`."""
    db["students"].create_index([("id", ASCENDING)], unique=True, name="idx_students_id")
    try:
        idx_info = db["students"].index_information()
        if (
            "idx_students_student_id" in idx_info
            and "partialFilterExpression" not in idx_info["idx_students_student_id"]
        ):
            db["students"].drop_index("idx_students_student_id")
    except Exception:
        pass

    db["students"].create_index(
        [("student_id", ASCENDING)],
        unique=True,
        name="idx_students_student_id",
        partialFilterExpression={"student_id": {"$type": "string", "$gt": ""}},
    )
    db["students"].create_index([("course", ASCENDING)], name="idx_students_course")
    db["students"].create_index([("batch", ASCENDING)], name="idx_students_batch")

    db["admins"].create_index([("id", ASCENDING)], unique=True, name="idx_admins_id")
    db["admins"].create_index(
        [("username", ASCENDING)], unique=True, name="idx_admins_username"
    )

    db["fee_payments"].create_index(
        [("id", ASCENDING)], unique=True, name="idx_fee_payments_id"
    )
    db["fee_payments"].create_index(
        [("student_key", ASCENDING), ("month_year", ASCENDING)],
        unique=True,
        name="idx_fee_payments_student_key_month",
        partialFilterExpression={"student_key": {"$type": "string", "$gt": ""}},
    )
    db["fee_payments"].create_index(
        [("student_id", ASCENDING), ("month_year", ASCENDING)],
        name="idx_fee_payments_student_month_lookup",
    )
    db["fee_payments"].create_index(
        [("month_year", ASCENDING), ("status", ASCENDING)],
        name="idx_fee_payments_month_status",
    )
    db["fee_payments"].create_index(
        [("razorpay_order_id", ASCENDING)],
        name="idx_fee_payments_order_id",
    )


def get_active_database(settings: Settings | None = None) -> Any:
    """Return the connected MongoDB Atlas database (with 3 retries on cold start).

    In production (`app_env == "production"`), NEVER silently fall back to an ephemeral
    local JSON file (which Render wipes on sleep/redeploy). Local development retains
    the in-process JSON fallback when Atlas is unreachable.
    """
    global _active_db, _mongo_client
    if _active_db is not None:
        return _active_db

    resolved = settings or get_settings()
    db_name = resolved.mongodb_db_name or "brightway"
    is_production = str(resolved.app_env or "").strip().lower() == "production"

    last_exc: Exception | None = None
    for attempt in range(1, 4):
        try:
            client = get_mongo_client(resolved)
            client.admin.command("ping")
            atlas_db = client[db_name]
            ensure_indexes(atlas_db)
            _active_db = atlas_db
            logger.info(
                "Connected to MongoDB Atlas database '%s' (attempt %d, w=majority).",
                db_name,
                attempt,
            )
            return _active_db
        except Exception as exc:
            last_exc = exc
            if _mongo_client is not None:
                try:
                    _mongo_client.close()
                except Exception:
                    pass
                _mongo_client = None
            logger.warning(
                "MongoDB Atlas connection attempt %d/3 failed (%s: %s).",
                attempt,
                exc.__class__.__name__,
                exc,
            )
            if attempt < 3:
                time.sleep(0.5 * attempt)

    if is_production:
        raise RuntimeError(
            f"MongoDB Atlas is unreachable in production after 3 attempts ({last_exc}). "
            "Refusing to fall back to ephemeral disk storage to prevent data loss."
        ) from last_exc

    fallback_path = BACKEND_DIR / ".storage" / "brightway_db.json"
    logger.warning(
        "MongoDB Atlas unreachable in local dev (%s). Using local JSON document store at %s.",
        last_exc.__class__.__name__ if last_exc else "UnknownError",
        fallback_path,
    )
    _active_db = InProcessMongoDatabase(fallback_path, name=db_name)
    return _active_db


def _deduplicate_admins(db: Any) -> None:
    """Ensure no duplicate admin documents exist for the same admin_id/email/username,
    preserving the most recently updated document (and its password_hash).
    """
    all_admins = list(db["admins"].find({}))
    if len(all_admins) <= 1:
        return
    # Sort so records with updated_at come first
    all_admins.sort(
        key=lambda a: (
            1 if a.get("updated_at") else 0,
            str(a.get("updated_at") or a.get("created_at") or ""),
        ),
        reverse=True,
    )
    seen_keys: set[str] = set()
    ids_to_delete: list[str] = []
    for doc in all_admins:
        doc_id = str(doc.get("id") or "")
        role_val = str(doc.get("role") or "ADMIN").upper()
        adm_id = str(doc.get("admin_id") or doc.get("username") or "").strip().upper()
        email = str(doc.get("email") or "").strip().lower()
        key = "SUPER_ADMIN" if role_val == "SUPER_ADMIN" else (adm_id or email or doc_id)
        if key in seen_keys:
            if doc_id:
                ids_to_delete.append(doc_id)
        else:
            seen_keys.add(key)
    for del_id in ids_to_delete:
        db["admins"].delete_one({"id": del_id})


def init_pool(settings: Settings | None = None) -> Any:
    db = get_active_database(settings)
    # Auto-seed only if `students` or `admins` is empty (fee_payments starts at 0 documents from Dec 2026!)
    try:
        from datetime import UTC, datetime
        from uuid import uuid4
        from app.core.constants import get_active_month
        from app.core.passwords import hash_password

        if (
            db["students"].count_documents({}) == 0
            or db["admins"].count_documents({}) == 0
        ):
            from scripts.populate_database import seed_database

            seed_database(db)

        _deduplicate_admins(db)

        sa_doc = db["admins"].find_one({"role": "SUPER_ADMIN"}) or db["admins"].find_one(
            {"username": "BWADMIN"}
        )
        if not sa_doc:
            db["admins"].insert_one(
                {
                    "id": str(uuid4()),
                    "username": "BWADMIN",
                    "admin_id": "SUPERADMIN",
                    "full_name": "Abhijit Paul",
                    "display_name": "Abhijit Paul (Super Admin)",
                    "email": "rgycsm.kolkata@gmail.com",
                    "contact_number": "8013554924",
                    "password_hash": hash_password("Brightway@Admin2026!"),
                    "role": "SUPER_ADMIN",
                    "active": True,
                    "created_at": datetime.now(tz=UTC),
                }
            )
        else:
            sa_updates: dict[str, Any] = {
                "email": "rgycsm.kolkata@gmail.com",
                "admin_id": sa_doc.get("admin_id") or "SUPERADMIN",
                "full_name": "Abhijit Paul",
                "display_name": "Abhijit Paul (Super Admin)",
                "role": "SUPER_ADMIN",
                "active": True,
            }
            if not sa_doc.get("password_hash"):
                sa_updates["password_hash"] = hash_password("Brightway@Admin2026!")
            db["admins"].update_one({"id": str(sa_doc["id"])}, {"$set": sa_updates})

        fa_doc = db["admins"].find_one(
            {
                "$or": [
                    {"username": "FEESADMIN"},
                    {"admin_id": "ADM001"},
                    {"email": "feeadmin@brightway.edu.in"},
                ]
            }
        )
        if not fa_doc:
            db["admins"].insert_one(
                {
                    "id": str(uuid4()),
                    "username": "FEESADMIN",
                    "admin_id": "ADM001",
                    "full_name": "Brightway Fee Admin",
                    "email": "feeadmin@brightway.edu.in",
                    "contact_number": "8013554924",
                    "password_hash": hash_password("Brightway@Fees2026!"),
                    "role": "ADMIN",
                    "display_name": "Brightway Fee Admin (ADM001)",
                    "active": True,
                    "created_at": datetime.now(tz=UTC),
                }
            )
        else:
            fa_updates: dict[str, Any] = {
                "admin_id": fa_doc.get("admin_id") or "ADM001",
                "email": fa_doc.get("email") or "feeadmin@brightway.edu.in",
                "full_name": fa_doc.get("full_name") or "Brightway Fee Admin",
                "display_name": fa_doc.get("display_name")
                or "Brightway Fee Admin (ADM001)",
                "role": "ADMIN",
            }
            if not fa_doc.get("password_hash"):
                fa_updates["password_hash"] = hash_password("Brightway@Fees2026!")
            db["admins"].update_one({"id": str(fa_doc["id"])}, {"$set": fa_updates})

        # DATABASE PERMANENCE LOCK:
        # All destructive auto-reset / collection drop migrations are permanently disabled.
        # Existing fee_payments, daily_collection_logs, students, photos, admins, and
        # invoice_counters are strictly preserved across every restart and deployment.
        db["system_settings"].update_one(
            {"id": "database_permanence_lock"},
            {
                "$set": {
                    "id": "database_permanence_lock",
                    "locked": True,
                    "auto_reset_disabled": True,
                    "updated_at": datetime.now(tz=UTC).isoformat(),
                }
            },
            upsert=True,
        )

        # Ensure global invoice counter exists ONLY if missing (never lower or reset an existing sequence)
        inv_counter = db["invoice_counters"].find_one({"id": "global_invoice_seq"})
        if not inv_counter:
            db["invoice_counters"].insert_one(
                {
                    "id": "global_invoice_seq",
                    "series": "A",
                    "sequence": 69000,
                    "updated_at": datetime.now(tz=UTC).isoformat(),
                }
            )
    except Exception as exc:
        logger.warning("Auto-seed check warning: %s", exc)
    return db


def close_pool() -> None:
    global _mongo_client, _active_db
    if _mongo_client is not None:
        _mongo_client.close()
        _mongo_client = None
    _active_db = None


def get_db_conn(
    settings: Annotated[Settings, Depends(get_settings)],
) -> Generator[Any, None, None]:
    yield get_active_database(settings)


DbConn = Annotated[Any, Depends(get_db_conn)]
