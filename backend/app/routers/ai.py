import hmac
import os

from fastapi import APIRouter, Depends, Header, HTTPException

from ..ai import provider
from ..models import AIInterviewRequest

router = APIRouter(prefix="/api/ai", tags=["ai"])


def require_service_key(authorization: str | None = Header(default=None)):
    expected_key = os.getenv("AI_SERVICE_API_KEY")
    if not expected_key:
        if os.getenv("APP_ENV") == "production":
            raise HTTPException(status_code=503, detail="AI service authentication is not configured")
        return

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid AI service credentials")
    supplied_key = authorization.removeprefix("Bearer ")
    if not hmac.compare_digest(supplied_key, expected_key):
        raise HTTPException(status_code=401, detail="Invalid AI service credentials")


@router.post("/next-question", dependencies=[Depends(require_service_key)])
async def next_question(payload: AIInterviewRequest):
    role = payload.role.model_dump()
    transcript = [turn.model_dump() for turn in payload.transcript]
    question = await provider.next_question(role, transcript)
    return {"question": question}


@router.post("/assess", dependencies=[Depends(require_service_key)])
async def assess(payload: AIInterviewRequest):
    role = payload.role.model_dump()
    transcript = [turn.model_dump() for turn in payload.transcript]
    return await provider.assess(role, transcript)
