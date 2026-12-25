import asyncio

from app.ai import OpenAIProvider


role = {
    "name": "Senior Backend Engineer",
    "description": "Design reliable APIs, databases, and distributed services.",
    "competencies": [
        {"id": "system-design", "name": "System Design", "description": "Tradeoffs, scalability, reliability", "weight": 0.35},
        {"id": "python", "name": "Python Engineering", "description": "Clean, tested Python implementation", "weight": 0.25},
        {"id": "debugging", "name": "Debugging", "description": "Diagnose production failures systematically", "weight": 0.25},
        {"id": "communication", "name": "Communication", "description": "Explain decisions and uncertainty clearly", "weight": 0.15},
    ],
}


def test_incomplete_answer_marks_insufficient_evidence():
    provider = OpenAIProvider()
    result = asyncio.run(provider.assess(role, [{"question": "Tell me about debugging.", "answer": "I did debugging."}]))
    assert all(item["insufficient_evidence"] for item in result["items"])
    assert all(item["missing_information"] for item in result["items"])


def test_equivalent_answers_receive_consistent_scores():
    provider = OpenAIProvider()
    short_answers = [
        [{"question": "System design?", "answer": "I used a queue and cache."}],
        [{"question": "System design?", "answer": "I used a cache and queue."}],
    ]
    results = [asyncio.run(provider.assess(role, transcript)) for transcript in short_answers]
    for left, right in zip(results[0]["items"], results[1]["items"]):
        assert left["score"] == right["score"]
