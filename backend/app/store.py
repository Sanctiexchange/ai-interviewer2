from copy import deepcopy
from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4


class InMemoryStore:
    def __init__(self):
        self.lock = Lock()
        self.roles = {}
        self.interviews = {}
        self.assessments = {}


store = InMemoryStore()


def utcnow():
    return datetime.now(timezone.utc)


def role_seed():
    now = utcnow()
    role_id = "role-senior-backend"
    store.roles[role_id] = {
        "id": role_id,
        "organization_id": "demo-org",
        "name": "Senior Backend Engineer",
        "description": "Design reliable APIs, databases, and distributed services.",
        "competencies": [
            {"id": "system-design", "name": "System Design", "description": "Tradeoffs, scalability, reliability", "weight": 0.35},
            {"id": "python", "name": "Python Engineering", "description": "Clean, tested Python implementation", "weight": 0.25},
            {"id": "debugging", "name": "Debugging", "description": "Diagnose production failures systematically", "weight": 0.25},
            {"id": "communication", "name": "Communication", "description": "Explain decisions and uncertainty clearly", "weight": 0.15},
        ],
        "created_at": now,
    }
