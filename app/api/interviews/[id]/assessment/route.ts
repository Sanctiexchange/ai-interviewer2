import { db } from "../../../../../src/prisma/db";
import { isUuid, readInterview } from "../../../../../lib/server/interview-data";
import { HttpError, isRecord, withApiErrors } from "../../../../../lib/server/http";

export const GET = withApiErrors("Get interview assessment", async (
  _request: Request,
  context: RouteContext<"/api/interviews/[id]/assessment">,
) => {
  const { id } = await context.params;
  if (!isUuid(id)) throw new HttpError("Interview not found.", 404);
  const { interview } = await readInterview(id);
  if (interview.status !== "completed") throw new HttpError("Assessment is not complete.", 409);

  const assessment = await db.orm.public.Assessment.where({ interviewId: id }).first();
  if (!assessment) throw new HttpError("Assessment not found.", 404);
  if (!isRecord(assessment.result)) throw new Error(`Assessment ${assessment.id} has invalid result data.`);

  const review = await db.orm.public.ReviewHistory.where({ assessmentId: assessment.id }).first();
  return Response.json({ ...assessment.result, reviewed: Boolean(review) });
});
