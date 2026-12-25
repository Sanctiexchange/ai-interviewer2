import { db } from "../../../../../src/prisma/db";
import { requestAIService } from "../../../../../lib/server/ai-service";
import { getRole, isUuid, readInterview, roleForAI, serializeInterview } from "../../../../../lib/server/interview-data";
import { HttpError, isRecord, readJson, toJsonValue, withApiErrors } from "../../../../../lib/server/http";

function isAssessment(value: unknown): value is Record<string, unknown> & {
  items: Array<{
    competency_id: string;
    score: number;
    evidence: string[];
    explanation: string;
    missing_information: string[];
    insufficient_evidence: boolean;
  }>;
  strengths: string[];
  learning_gaps: string[];
  candidate_feedback: string;
} {
  return (
    isRecord(value) &&
    Array.isArray(value.items) &&
    value.items.every(
      (item) =>
        isRecord(item) &&
        typeof item.competency_id === "string" &&
        Number.isInteger(item.score) &&
        typeof item.score === "number" &&
        item.score >= 0 &&
        item.score <= 4 &&
        Array.isArray(item.evidence) &&
        item.evidence.every((entry) => typeof entry === "string") &&
        typeof item.explanation === "string" &&
        Array.isArray(item.missing_information) &&
        item.missing_information.every((entry) => typeof entry === "string") &&
        typeof item.insufficient_evidence === "boolean",
    ) &&
    Array.isArray(value.strengths) &&
    value.strengths.every((entry) => typeof entry === "string") &&
    Array.isArray(value.learning_gaps) &&
    value.learning_gaps.every((entry) => typeof entry === "string") &&
    typeof value.candidate_feedback === "string"
  );
}

export const POST = withApiErrors("Submit interview answer", async (
  request: Request,
  context: RouteContext<"/api/interviews/[id]/answers">,
) => {
  const { id } = await context.params;
  if (!isUuid(id)) throw new HttpError("Interview not found.", 404);
  const payload = await readJson(request);
  if (!isRecord(payload)) throw new HttpError("Enter an answer before submitting.", 400);
  const answer = payload.answer;
  if (typeof answer !== "string" || !answer.trim()) {
    throw new HttpError("Enter an answer before submitting.", 400);
  }

  const { interview, turns } = await readInterview(id);
  if (interview.status !== "in_progress") throw new HttpError("Interview is already complete.", 409);
  const pendingTurn = turns.find((turn) => turn.answer.length === 0);
  if (!pendingTurn) throw new HttpError("No unanswered interview question was found.", 409);

  const role = await getRole(interview.roleVersionId);
  if (!role) throw new Error(`Role ${interview.roleVersionId} for interview ${id} no longer exists.`);
  const transcript = [
    ...turns
      .filter((turn) => turn.answer.length > 0)
      .map(({ question, answer }) => ({ question, answer })),
    { question: pendingTurn.question, answer: answer.trim() },
  ];
  const isComplete = transcript.length >= 4;
  const aiResponse = await requestAIService(
    isComplete ? "/api/ai/assess" : "/api/ai/next-question",
    { role: roleForAI(role), transcript },
  );

  const assessment = isAssessment(aiResponse) ? aiResponse : null;
  let nextQuestion: string | undefined;
  if (isComplete && !assessment) {
    throw new HttpError("The AI service returned an invalid assessment.", 502);
  }
  if (!isComplete) {
    if (!isRecord(aiResponse) || typeof aiResponse.question !== "string" || !aiResponse.question.trim()) {
      throw new HttpError("The AI service did not return an interview question.", 502);
    }
    nextQuestion = aiResponse.question.trim();
  }

  await db.transaction(async (transaction) => {
    const savedTurn = await transaction.orm.public.TranscriptTurn
      .where({ id: pendingTurn.id, answer: "" })
      .updateFirst({ answer: answer.trim() });
    if (!savedTurn) throw new HttpError("This answer was already submitted. Refresh the interview.", 409);

    const updatedInterview = await transaction.orm.public.Interview
      .where({ id, status: "in_progress" })
      .updateFirst(isComplete ? { status: "completed", completedAt: new Date() } : { status: "in_progress" });
    if (!updatedInterview) throw new HttpError("Interview is already complete.", 409);

    if (isComplete) {
      if (!assessment) throw new Error("The AI service assessment was not validated.");
      await transaction.orm.public.Assessment.create({
        interviewId: id,
        rubricVersion: `${role.id}:${role.version}`,
        result: toJsonValue(assessment),
        modelName: process.env.OPENAI_MODEL ?? "local-fallback",
      });
    } else {
      if (!nextQuestion) throw new Error("The AI service response did not include the next question.");
      await transaction.orm.public.TranscriptTurn.create({
        interviewId: id,
        turnNumber: turns.length + 1,
        question: nextQuestion,
        answer: "",
      });
    }
  });

  const { interview: updated, turns: updatedTurns } = await readInterview(id);
  return Response.json(serializeInterview(updated, updatedTurns));
});
