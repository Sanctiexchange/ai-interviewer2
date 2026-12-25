import { db } from "../../../src/prisma/db";
import { requestAIService } from "../../../lib/server/ai-service";
import { getRole, isUuid, readInterview, roleForAI, serializeInterview } from "../../../lib/server/interview-data";
import { HttpError, isRecord, readJson, withApiErrors } from "../../../lib/server/http";

export const POST = withApiErrors("Start interview", async (request: Request) => {
  const payload = await readJson(request);
  if (!isRecord(payload)) throw new HttpError("Provide a valid interview request.", 400);
  const roleId = payload.role_id;
  const candidateName = payload.candidate_name;
  const consentRecording = payload.consent_recording;
  if (
    !isUuid(roleId) ||
    typeof candidateName !== "string" ||
    !candidateName.trim() ||
    candidateName.trim().length > 200 ||
    typeof consentRecording !== "boolean"
  ) {
    throw new HttpError("Provide a valid role, candidate name, and recording-consent choice.", 400);
  }

  const role = await getRole(roleId);
  if (!role || !role.approved) throw new HttpError("Role not found.", 404);

  const aiResponse = await requestAIService("/api/ai/next-question", {
    role: roleForAI(role),
    transcript: [],
  });
  if (!isRecord(aiResponse) || typeof aiResponse.question !== "string" || !aiResponse.question.trim()) {
    throw new HttpError("The AI service did not return an interview question.", 502);
  }
  const firstQuestion = aiResponse.question.trim();

  const interview = await db.transaction(async (transaction) => {
    const created = await transaction.orm.public.Interview.create({
      organizationId: role.organizationId,
      roleVersionId: role.id,
      candidateName: candidateName.trim(),
      consentRecording,
      status: "in_progress",
    });
    await transaction.orm.public.TranscriptTurn.create({
      interviewId: created.id,
      turnNumber: 1,
      question: firstQuestion,
      answer: "",
    });
    return created;
  });

  const { interview: created, turns } = await readInterview(interview.id);
  return Response.json(serializeInterview(created, turns), { status: 201 });
});
