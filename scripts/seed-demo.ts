import { loadEnvConfig } from "@next/env";
import { DEMO_ORGANIZATION_ID, DEMO_ROLE_ID, demoRole } from "../lib/demo-data";

loadEnvConfig(process.cwd());

const { db } = await import("../src/prisma/db.js");

try {
  await db.orm.public.Organization.where({ id: DEMO_ORGANIZATION_ID }).upsert({
    create: {
      id: DEMO_ORGANIZATION_ID,
      name: "Sage AI Demo",
      retentionDays: 365,
    },
    update: {
      name: "Sage AI Demo",
      retentionDays: 365,
    },
  });

  await db.orm.public.RoleVersion.where({ id: DEMO_ROLE_ID }).upsert({
    create: {
      id: DEMO_ROLE_ID,
      organizationId: DEMO_ORGANIZATION_ID,
      ...demoRole,
      competencies: demoRole.competencies,
      version: 1,
      approved: true,
    },
    update: {
      ...demoRole,
      competencies: demoRole.competencies,
      version: 1,
      approved: true,
    },
  });

  console.info("Seeded the Sage AI demo organization and role.");
} finally {
  await db.close();
}
