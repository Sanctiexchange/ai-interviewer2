export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Could not connect to the application API. Please try again.");
  }

  const body = await response.text();
  let payload: unknown;
  try {
    payload = body ? JSON.parse(body) : undefined;
  } catch {
    payload = body;
  }

  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload !== null && "detail" in payload
        ? String((payload as { detail: unknown }).detail)
        : typeof payload === "string" && payload
          ? payload
          : response.statusText;
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return payload as T;
}

export type Role = {
  id: string;
  name: string;
  description: string;
};

export type Interview = {
  id: string;
  role_id: string;
  candidate_name: string;
  status: "in_progress" | "completed";
  transcript: { question: string; answer: string }[];
  current_question: string | null;
};

export type Assessment = {
  items: {
    competency_id: string;
    score: number;
    evidence: string[];
    explanation: string;
    missing_information: string[];
    insufficient_evidence: boolean;
  }[];
  strengths: string[];
  learning_gaps: string[];
  candidate_feedback: string;
  reviewed: boolean;
};
