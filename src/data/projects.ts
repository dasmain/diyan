export type ProjectItem = {
  name: string;
  description: string;
  stack: string[];
  highlight?: string;
};

export const PROJECTS: ProjectItem[] = [
  {
    name: "Clue By Candlelight",
    description:
      "Interactive narrative game built on a MERN backend with live event features.",
    stack: ["MERN"],
    highlight: "Event-ready gameplay",
  },
  {
    name: "AI Trading Platform",
    description: "AI-powered trading and analysis platform for US stocks and option contracts.",
    stack: [
      "React.js",
      "NestJS",
      "PostgreSQL",
      "Redis",
      "Stripe",
      "Massive",
      "SnapTrade",
      "Docker",
    ],
    highlight: "AI-powered trading",
  },
  {
    name: "DICOM Viewer",
    description:
      "Medical imaging viewer with cornerstone tooling for radiologist-grade review workflows.",
    stack: ["React", "cornerstoneTools"],
    highlight: "Clinical imaging UX",
  },
  {
    name: "Telehealth Platform",
    description:
      "Real-time teleconsultations with video sessions, patient flows, and persistent records.",
    stack: ["MERN", "Jitsi", "PostgreSQL"],
    highlight: "Live clinical video calling",
  },
  {
    name: "Radiologist Workflow Platform",
    description:
      "Multi-portal radiologist platform with custom text editors for structured reporting.",
    stack: ["Next.js", ".NET Core"],
    highlight: "Imaging ops at scale",
  },
  {
    name: "Medical Record Center",
    description:
      "File sharing between clients and admins, built on a databaseless architecture backed by AWS S3.",
    stack: ["React", "AWS S3"],
    highlight: "Databaseless file sharing",
  },
  {
    name: "Laboratory Information System",
    description:
      "Lab data management with HL7 and FHIR message integration.",
    stack: ["React", "Node.js", "PostgreSQL", "HL7", "FHIR"],
    highlight: "Healthcare interoperability",
  },
  {
    name: "Hospital Inventory System",
    description:
      "Hospital inventory tracking integrated with RFID scanners and printers.",
    stack: ["React", "Node.js", "PostgreSQL", "RFID"],
    highlight: "RFID-backed tracking",
  },
];
