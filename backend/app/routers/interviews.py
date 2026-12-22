from fastapi import APIRouter, HTTPException
from uuid import uuid4

from ..ai import provider
from ..models import InterviewCreate, AnswerCreate
from ..store import store, utcnow

router = APIRouter(prefix="/api/interviews", tags=["interviews"])


@router.post("", status_code=201)
async def create_interview(payload: InterviewCreate):
    role = store.roles.get(payload.role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    interview_id = str(uuid4())
    interview = {
        "id": interview_id,
        "role_id": payload.role_id,
        "candidate_name": payload.candidate_name,
        "consent_recording": payload.consent_recording,
        "status": "in_progress",
        "started_at": utcnow(),
        "transcript": [],
        "current_question": await provider.next_question(role, []),
    }
    store.interviews[interview_id] = interview
    return interview


@router.get("/{interview_id}")
def get_interview(interview_id: str):
    interview = store.interviews.get(interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    return interview


@router.post("/{interview_id}/answers")
async def submit_answer(interview_id: str, payload: AnswerCreate):
    interview = store.interviews.get(interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    if interview["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="Interview is already complete")
    role = store.roles[interview["role_id"]]
    interview["transcript"].append({
        "question": interview["current_question"],
        "answer": payload.answer,
    })
    if len(interview["transcript"]) >= 4:
        interview["status"] = "completed"
        interview["completed_at"] = utcnow()
        assessment = await provider.assess(role, interview["transcript"])
        store.assessments[interview_id] = assessment
        interview["current_question"] = None
    else:
        interview["current_question"] = await provider.next_question(role, interview["transcript"])
    return interview


@router.get("/{interview_id}/assessment")
async def get_assessment(interview_id: str):
    interview = store.interviews.get(interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    if interview["status"] != "completed":
        raise HTTPException(status_code=409, detail="Assessment is not complete")
    return store.assessments[interview_id]


@router.post("/{interview_id}/review")
def review_assessment(interview_id: str, assessment: dict):
    if interview_id not in store.assessments:
        raise HTTPException(status_code=404, detail="Assessment not found")
    assessment["reviewed"] = True
    assessment["review_history"] = assessment.get("review_history", []) + [{
        "reviewer": "demo-reviewer",
        "corrected_at": utcnow().isoformat(),
        "changes": assessment,
    }]
    store.assessments[interview_id] = assessment
    return assessment
