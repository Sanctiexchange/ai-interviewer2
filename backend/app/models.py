from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class Competency(BaseModel):
    id: str
    name: str
    description: str
    weight: float = Field(default=1, ge=0, le=1)


class RubricLevel(BaseModel):
    level: int = Field(ge=0, le=4)
    label: str
    description: str


class RoleCreate(BaseModel):
    name: str
    description: str
    competencies: list[Competency]


class Role(RoleCreate):
    id: str
    organization_id: str = "demo-org"
    created_at: datetime


class InterviewCreate(BaseModel):
    role_id: str
    candidate_name: str
    consent_recording: bool = False


class AnswerCreate(BaseModel):
    answer: str


class TranscriptAnswer(BaseModel):
    question: str
    answer: str
    evidence_missing: bool = False


class AssessmentItem(BaseModel):
    competency_id: str
    score: int = Field(ge=0, le=4)
    evidence: list[str]
    explanation: str
    missing_information: list[str]
    insufficient_evidence: bool


class Assessment(BaseModel):
    items: list[AssessmentItem]
    strengths: list[str]
    learning_gaps: list[str]
    candidate_feedback: str
    reviewed: bool = False
