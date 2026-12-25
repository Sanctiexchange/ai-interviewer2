import { db } from "../../src/prisma/db";
import { HttpError, isRecord } from "./http";

export type Competency = {
  id: string;
  name: string;
  description: string;
  weight?: number;
};

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function parseCompetencies(value: unknown): Competency[] | null {
  if (!Array.isArray(value)) return null;
  const competencies: Competency[] = [];
  for (const competency of value) {
    if (
      !isRecord(competency) ||
      typeof competency.id !== "string" ||
      typeof competency.name !== "string" ||
      typeof competency.description !== "string" ||
      (competency.weight !== undefined &&
        (typeof competency.weight !== "number" || !Number.isFinite(competency.weight) || competency.weight < 0 || competency.weight > 1))
    ) {
      return null;
    }
    competencies.push({
      id: competency.id,
      name: competency.name,
      description: competency.description,
      ...(typeof competency.weight === "number" ? { weight: competency.weight } : {}),
    });
  }
  return competencies;
}

export async function getRole(id: string) {
  return db.orm.public.RoleVersion.where({ id }).first();
}

export function roleForAI(role: NonNullable<Awaited<ReturnType<typeof getRole>>>) {
  const competencies = parseCompetencies(role.competencies);
  if (!competencies) throw new Error(`Role ${role.id} has invalid competency data.`);
  return { name: role.name, description: role.description, competencies };
}

export async function readInterview(id: string) {
  const [interview, turns] = await Promise.all([
    db.orm.public.Interview.where({ id }).first(),
    db.orm.public.TranscriptTurn.where({ interviewId: id }).all(),
  ]);
  if (!interview || interview.status === "deleted") throw new HttpError("Interview not found.", 404);
  turns.sort((left, right) => left.turnNumber - right.turnNumber);
  return { interview, turns };
}

export function serializeInterview(
  interview: Awaited<ReturnType<typeof readInterview>>["interview"],
  turns: Awaited<ReturnType<typeof readInterview>>["turns"],
) {
  if (interview.status !== "in_progress" && interview.status !== "completed") {
    throw new Error(`Interview ${interview.id} has an unsupported status.`);
  }
  const pendingTurn = turns.find((turn) => turn.answer.length === 0);
  return {
    id: interview.id,
    role_id: interview.roleVersionId,
    candidate_name: interview.candidateName,
    status: interview.status,
    transcript: turns
      .filter((turn) => turn.answer.length > 0)
      .map(({ question, answer }) => ({ question, answer })),
    current_question: interview.status === "in_progress" ? pendingTurn?.question ?? null : null,
  };
}
