import { DEMO_ORGANIZATION_ID } from "../../../../lib/demo-data";
import { db } from "../../../../src/prisma/db";
import { isRecord, readJson, toJsonValue, withApiErrors, HttpError } from "../../../../lib/server/http";
import { parseCompetencies } from "../../../../lib/server/interview-data";

export const GET = withApiErrors("List roles", async () => {
  const roles = await db.orm.public.RoleVersion.where({ approved: true }).all();
  return Response.json(roles.map(({ id, name, description }) => ({ id, name, description })));
});

export const POST = withApiErrors("Create role", async (request: Request) => {
  const payload = await readJson(request);
  if (
    !isRecord(payload) ||
    typeof payload.name !== "string" ||
    !payload.name.trim() ||
    typeof payload.description !== "string" ||
    !payload.description.trim()
  ) {
    throw new HttpError("A role name, description, and competencies are required.", 400);
  }
  const competencies = parseCompetencies(payload.competencies);
  if (!competencies?.length) throw new HttpError("Provide at least one valid competency.", 400);

  const role = await db.orm.public.RoleVersion.create({
    organizationId: DEMO_ORGANIZATION_ID,
    name: payload.name.trim(),
    description: payload.description.trim(),
    competencies: toJsonValue(competencies),
  });
  return Response.json({ id: role.id, name: role.name, description: role.description }, { status: 201 });
});
