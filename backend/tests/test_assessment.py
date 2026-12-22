import asyncio

from app.ai import OpenAIProvider
from app.store import store


def test_incomplete_answer_marks_insufficient_evidence():
    role = store.roles["role-senior-backend"]
    provider = OpenAIProvider()
    result = asyncio.run(provider.assess(role, [{"question": "Tell me about debugging.", "answer": "I did debugging."}]))
    assert all(item["insufficient_evidence"] for item in result["items"])
    assert all(item["missing_information"] for item in result["items"])


def test_equivalent_answers_receive_consistent_scores():
    role = store.roles["role-senior-backend"]
    provider = OpenAIProvider()
    short_answers = [
        [{"question": "System design?", "answer": "I used a queue and cache."}],
        [{"question": "System design?", "answer": "I used a cache and queue."}],
    ]
    results = [asyncio.run(provider.assess(role, transcript)) for transcript in short_answers]
    for left, right in zip(results[0]["items"], results[1]["items"]):
        assert left["score"] == right["score"]
