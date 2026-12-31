export type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  location?: string;
  companyUrl?: string;
  highlights: string[];
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "VinnCorp",
    role: "Software Engineer",
    period: "Apr 2026 – Present",
    location: "Karachi, Pakistan",
    highlights: [
      "Building AI-powered stock trading applications that combine predictive models with real-time market data pipelines.",
      "Building and optimizing RAG systems for document retrieval and context-aware responses in production.",
      "Designing agentic AI systems that handle multi-step reasoning and decision workflows for trading insights.",
      "Developing cross-platform iOS and Android apps with React Native, reusable components, and REST APIs.",
      "Managing Linux production environments, with Docker containers and Jenkins CI/CD for automated builds, tests, and deployments.",
      "Shipping full-stack features with React, Next.js, Angular, Node.js, NestJS, and PostgreSQL in an Agile/Scrum team.",
      "Writing Jest unit and integration tests for NestJS APIs, run automatically in the Jenkins pipeline.",
    ],
  },
  {
    company: "Nixaam LLC",
    role: "Full Stack Developer",
    period: "Jul 2024 – Apr 2026",
    location: "Hybrid",
    highlights: [
      "Built a real-time telehealth platform with MERN and Jitsi Meet, including the PostgreSQL schema and secure authentication.",
      "Built a custom DICOM viewer with React and cornerstoneTools for loading, manipulating, and displaying medical images.",
      "Contributed mainly to the frontend of a multi-portal radiologist platform in Next.js and .NET Core, with custom text editors for structured reporting.",
      "Built the UI and AWS S3 file handling for a medical record center with a databaseless architecture.",
      "Developed the frontend and backend of a laboratory information system with HL7 and FHIR messaging.",
      "Developed a hospital inventory system integrated with RFID scanners and printers.",
    ],
  },
  {
    company: "Dijinx",
    role: "MERN Stack Developer",
    period: "Sep 2023 – Jul 2024",
    location: "Remote",
    highlights: [
      "Developed Clue By Candlelight, an interactive game experience on the MERN stack.",
      "Built and maintained the Scavenger Hunt Server powering live event gameplay.",
    ],
  },
  {
    company: "SoftFit Technologies",
    role: "ASP.NET Intern",
    period: "Jul 2023 – Sep 2023",
    location: "On Site",
    highlights: [
      "Contributed to an HR Management System using ASP.NET and related .NET tooling.",
      "Supported feature delivery and bug fixes in a production-oriented internship cadence.",
    ],
  },
];
