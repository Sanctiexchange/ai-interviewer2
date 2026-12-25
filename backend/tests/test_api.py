from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

role = {
    "name": "Senior Backend Engineer",
    "description": "Design reliable APIs, databases, and distributed services.",
    "competencies": [
        {"id": "system-design", "name": "System Design", "description": "Tradeoffs, scalability, reliability", "weight": 0.35},
        {"id": "debugging", "name": "Debugging", "description": "Diagnose production failures systematically", "weight": 0.25},
    ],
}


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ai_service_returns_one_question():
    response = client.post("/api/ai/next-question", json={"role": role, "transcript": []})
    assert response.status_code == 200
    assert isinstance(response.json()["question"], str)
    assert response.json()["question"]


def test_assessment_marks_short_answers_insufficient():
    response = client.post(
        "/api/ai/assess",
        json={"role": role, "transcript": [{"question": "How did you debug it?", "answer": "Not sure."}]},
    )
    assert response.status_code == 200
    body = response.json()
    assert set(body) >= {"items", "strengths", "learning_gaps", "candidate_feedback"}
    assert all(item["insufficient_evidence"] for item in body["items"])


def test_ai_service_requires_shared_key_when_configured(monkeypatch):
    monkeypatch.setenv("AI_SERVICE_API_KEY", "test-only-key")
    payload = {"role": role, "transcript": []}

    denied = client.post("/api/ai/next-question", json=payload)
    allowed = client.post(
        "/api/ai/next-question",
        json=payload,
        headers={"Authorization": "Bearer test-only-key"},
    )

    assert denied.status_code == 401
    assert allowed.status_code == 200


def test_production_requires_service_key(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.delenv("AI_SERVICE_API_KEY", raising=False)

    response = client.post("/api/ai/next-question", json={"role": role, "transcript": []})
    assert response.status_code == 503
