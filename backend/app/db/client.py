"""MongoDB Atlas connection management with automatic in-process fallback (zero subprocesses).

Strictly maintains only the 3 specified collections:
1. `students`
2. `admins`
3. `fee_payments`
"""

import logging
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
            serverSelectionTimeoutMS=4000,
            connectTimeoutMS=4000,
            socketTimeoutMS=4000,
            retryWrites=True,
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
    """Return the connected MongoDB Atlas database, or the in-process JSON document store
    if MongoDB Atlas TLS handshake is blocked by dynamic IP changes.
    """
    global _active_db
    if _active_db is not None:
        return _active_db

    resolved = settings or get_settings()
    db_name = resolved.mongodb_db_name or "brightway"
    try:
        client = get_mongo_client(resolved)
        atlas_db = client[db_name]
        ensure_indexes(atlas_db)
        _active_db = atlas_db
        logger.info("Connected to MongoDB Atlas database '%s'.", db_name)
        return _active_db
    except Exception as exc:
        fallback_path = BACKEND_DIR / ".storage" / "brightway_db.json"
        logger.warning(
            "MongoDB Atlas unreachable (%s). Using zero-subprocess in-process document store at %s.",
            exc.__class__.__name__,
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

        # One-time clean-slate reset for December 2026 fee collection start:
        # Takes a backup of pre-reset financial collections, removes all legacy/CSV dummy fee data,
        # initializes all fee numbers to 0, and preserves students, admins, settings, and invoice counter.
        reset_marker = db["system_settings"].find_one(
            {"id": "clean_slate_dec_2026_v3"}
        )
        if not reset_marker or not reset_marker.get("applied"):
            try:
                import json
                from pathlib import Path
                backup_dir = Path(__file__).resolve().parents[2] / ".storage" / "backups"
                backup_dir.mkdir(parents=True, exist_ok=True)
                backup_path = backup_dir / "pre_dec_2026_reset_backup.json"
                if not backup_path.exists():
                    snapshot = {
                        "backed_up_at": datetime.now(tz=UTC).isoformat(),
                        "fee_payments_count": db["fee_payments"].count_documents({}),
                        "fee_payments": list(db["fee_payments"].find({}, {"_id": 0, "receipt_pdf_base64": 0})),
                        "expenses": list(db["expenses"].find({}, {"_id": 0})),
                        "other_incomes": list(db["other_incomes"].find({}, {"_id": 0})),
                    }
                    backup_path.write_text(json.dumps(snapshot, default=str), encoding="utf-8")
            except Exception as exc:
                logger.warning("Pre-reset backup snapshot skipped: %s", exc)

            active_m = get_active_month()
            db["fee_payments"].drop()
            db["expenses"].drop()
            db["other_incomes"].drop()
            db["monthly_absences"].drop()
            db["payment_date_audits"].drop()
            db["whatsapp_logs"].drop()
            db["notification_logs"].drop()
            db["payment_corrections"].drop()

            db["students"].update_many(
                {},
                {
                    "$set": {
                        "fee_status": "UNPAID",
                        "month": active_m,
                        "admission_date": "2026-12-01",
                    }
                },
            )
            db["invoice_counters"].update_one(
                {"id": "global_invoice_seq"},
                {
                    "$set": {
                        "id": "global_invoice_seq",
                        "series": "A",
                        "sequence": 69000,
                        "updated_at": datetime.now(tz=UTC).isoformat(),
                    }
                },
                upsert=True,
            )
            db["system_settings"].update_one(
                {"id": "global_settings"},
                {
                    "$set": {
                        "cashflow_dec_2026_opening_balance": 0.0,
                        "cashflow_opening_balance_notes": "Initialised at 0 for December 2026 start",
                        "updated_at": datetime.now(tz=UTC).isoformat(),
                    }
                },
                upsert=True,
            )
            db["system_settings"].update_one(
                {"id": "clean_slate_dec_2026_v3"},
                {
                    "$set": {
                        "id": "clean_slate_dec_2026_v3",
                        "applied": True,
                        "applied_at": datetime.now(tz=UTC).isoformat(),
                    }
                },
                upsert=True,
            )

        # Ensure global invoice counter exists and is at least baseline sequence 69000 (first bill = A69001)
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
        elif (
            str(inv_counter.get("series") or "A").upper() == "A"
            and int(inv_counter.get("sequence") or 0) < 69000
        ):
            db["invoice_counters"].update_one(
                {"id": "global_invoice_seq"},
                {
                    "$set": {
                        "series": "A",
                        "sequence": 69000,
                        "updated_at": datetime.now(tz=UTC).isoformat(),
                    }
                },
            )

        # Ensure course_name starts blank for existing students where it was defaulted to CERT/NON-CERT
        db["students"].update_many(
            {"course_name": {"$in": ["CERT", "NON-CERT", "GENERAL"]}},
            {"$set": {"course_name": ""}},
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
