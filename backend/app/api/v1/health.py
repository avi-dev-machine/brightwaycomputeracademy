from typing import Any

from fastapi import APIRouter

from app.db.mongo_fallback import InProcessMongoDatabase
from app.dependencies import ContainerDep
from app.schemas.common import ApiResponse, ok

router = APIRouter()


@router.api_route("/health", methods=["GET", "HEAD"], response_model=ApiResponse[dict[str, Any]])
def health_check(container: ContainerDep) -> ApiResponse[dict[str, Any]]:
    is_fallback = isinstance(container.conn, InProcessMongoDatabase)
    collections = sorted(container.conn.list_collection_names())
    lock_doc = container.conn["system_settings"].find_one(
        {"id": "database_permanence_lock"}, {"_id": 0}
    )
    return ok(
        {
            "status": "ok",
            "database": "local_dev_fallback" if is_fallback else "mongodb_atlas_connected",
            "storage_mode": "local_dev_fallback" if is_fallback else "mongodb_atlas",
            "durable_writes": "local_json" if is_fallback else "majority",
            "database_locked": bool(lock_doc and lock_doc.get("locked")),
            "tables": collections,
            "collections": collections,
        }
    )
