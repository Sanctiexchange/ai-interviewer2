import { HttpError, isRecord } from "./http";

export async function requestAIService(path: string, payload: unknown): Promise<unknown> {
  const baseUrl = process.env.AI_SERVICE_URL;
  if (!baseUrl) throw new HttpError("AI_SERVICE_URL is not configured.", 503);

  let url: URL;
  try {
    url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  } catch {
    throw new HttpError("AI_SERVICE_URL must be a valid URL.", 500);
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.AI_SERVICE_API_KEY) {
    headers.Authorization = `Bearer ${process.env.AI_SERVICE_API_KEY}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    throw new HttpError("The AI service is unavailable. Check AI_SERVICE_URL and start the FastAPI service.", 503);
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new HttpError("The AI service returned an invalid response.", 502);
  }

  if (!response.ok) {
    const detail = isRecord(result) && typeof result.detail === "string" ? result.detail : "AI service request failed.";
    throw new HttpError(detail, response.status >= 500 ? 502 : response.status);
  }

  return result;
}
