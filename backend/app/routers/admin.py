from datetime import datetime
from fastapi import APIRouter, HTTPException

from ..models import RoleCreate
from ..store import store, utcnow, role_seed

router = APIRouter(prefix="/api/admin", tags=["admin"])
role_seed()


@router.get("/roles")
def list_roles():
    return list(store.roles.values())


@router.post("/roles", status_code=201)
def create_role(payload: RoleCreate):
    from uuid import uuid4
    role_id = str(uuid4())
    role = {
        "id": role_id,
        "organization_id": "demo-org",
        "created_at": utcnow(),
        **payload.model_dump(),
    }
    store.roles[role_id] = role
    return role


@router.get("/roles/{role_id}")
def get_role(role_id: str):
    role = store.roles.get(role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    return role
