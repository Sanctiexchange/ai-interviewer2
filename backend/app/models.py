from pydantic import BaseModel, Field


class Competency(BaseModel):
    id: str
    name: str
    description: str
    weight: float = Field(default=1, ge=0, le=1)


class RoleCreate(BaseModel):
    name: str
    description: str
    competencies: list[Competency]


class TranscriptAnswer(BaseModel):
    question: str
    answer: str


class AIInterviewRequest(BaseModel):
    role: RoleCreate
    transcript: list[TranscriptAnswer]
