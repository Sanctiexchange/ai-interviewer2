export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function withApiErrors<Arguments extends unknown[]>(
  operation: string,
  handler: (...arguments_: Arguments) => Promise<Response>,
) {
  return async (...arguments_: Arguments): Promise<Response> => {
    try {
      return await handler(...arguments_);
    } catch (error) {
      if (error instanceof HttpError) {
        if (error.status >= 500) console.error(`[api] ${operation}`, error);
        return Response.json({ detail: error.message }, { status: error.status });
      }

      console.error(`[api] ${operation}`, error);
      return Response.json({ detail: `${operation} failed.` }, { status: 500 });
    }
  };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError("Request body must be valid JSON.", 400);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export function toJsonValue(value: unknown): JsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value))
  ) {
    return value;
  }
  if (Array.isArray(value)) return value.map(toJsonValue);
  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, toJsonValue(child)]));
  }
  throw new Error("The value is not valid JSON.");
}
