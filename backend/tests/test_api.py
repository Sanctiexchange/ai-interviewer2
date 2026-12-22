from fastapi.testclient import TestClient

from app.main import app
from app.store import store

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_complete_text_interview():
    created = client.post("/api/interviews", json={
        "role_id": "role-senior-backend",
        "candidate_name": "Synthetic Candidate",
        "consent_recording": True,
    })
    assert created.status_code == 201
    interview = created.json()
    for answer in [
        "I designed a service with clear API boundaries and used an event queue for retries.",
        "I debugged a latency spike by tracing database queries and adding metrics.",
        "I tested distributed failures with contract tests and fault injection.",
        "I explain tradeoffs with diagrams, measurable outcomes, and concise status updates.",
    ]:
        submitted = client.post(
            f"/api/interviews/{interview['id']}/answers",
            json={"answer": answer},
        )
        assert submitted.status_code == 200
    report = client.get(f"/api/interviews/{interview['id']}/assessment")
    assert report.status_code == 200
    body = report.json()
    assert set(body) >= {"items", "strengths", "learning_gaps", "candidate_feedback"}

