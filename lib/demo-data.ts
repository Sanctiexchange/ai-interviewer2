export const DEMO_ORGANIZATION_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_ROLE_ID = "00000000-0000-4000-8000-000000000002";

export const demoRole = {
  name: "Senior Backend Engineer",
  description: "Design reliable APIs, databases, and distributed services.",
  competencies: [
    { id: "system-design", name: "System Design", description: "Tradeoffs, scalability, reliability", weight: 0.35 },
    { id: "python", name: "Python Engineering", description: "Clean, tested Python implementation", weight: 0.25 },
    { id: "debugging", name: "Debugging", description: "Diagnose production failures systematically", weight: 0.25 },
    { id: "communication", name: "Communication", description: "Explain decisions and uncertainty clearly", weight: 0.15 },
  ],
};
