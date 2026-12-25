import { readInterview, isUuid, serializeInterview } from "../../../../lib/server/interview-data";
import { HttpError, withApiErrors } from "../../../../lib/server/http";

export const GET = withApiErrors("Get interview", async (_request: Request, context: RouteContext<"/api/interviews/[id]">) => {
  const { id } = await context.params;
  if (!isUuid(id)) throw new HttpError("Interview not found.", 404);
  const { interview, turns } = await readInterview(id);
  return Response.json(serializeInterview(interview, turns));
});
