export type SkillGroup = {
  category: string;
  skills: string[];
};

export const SKILLS: SkillGroup[] = [
  {
    category: "Frontend",
    skills: ["React", "React Native", "Next.js", "Angular", "TypeScript"],
  },
  {
    category: "Backend",
    skills: [
      "Node.js",
      "NestJS",
      "Express",
      "Python",
      ".NET Core",
      "Spring Boot",
      "Microservices",
      "Background Workers",
      "BullMQ",
      "RabbitMQ",
      "Jest",
    ],
  },
  {
    category: "Data",
    skills: ["PostgreSQL", "MongoDB", "Redis"],
  },
  {
    category: "Cloud / DevOps",
    skills: ["AWS", "Docker", "Linux", "CI/CD", "Jenkins", "Git", "Render"],
  },
  {
    category: "AI",
    skills: ["RAG", "Agentic AI", "Tool Calling Models"],
  },
  {
    category: "Integrations",
    skills: ["Stripe", "DICOM", "HL7", "FHIR", "PayPal", "Massive", "SnapTrade"],
  },
];
