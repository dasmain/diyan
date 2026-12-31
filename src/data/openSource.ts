import type { LinkKey } from "./links";

export type OpenSourceItem = {
  name: string;
  description: string;
  stack: string[];
  linkKey: LinkKey;
};

export const OPEN_SOURCE: OpenSourceItem[] = [
  {
    name: "NestJS SaaS Starter Kit",
    description:
      "NestJS API boilerplate for SaaS products, with JWT auth and refresh tokens, RBAC, Stripe subscriptions, email, and Swagger docs.",
    stack: ["NestJS", "TypeScript", "Prisma", "PostgreSQL", "Stripe", "Docker", "Jest"],
    linkKey: "nestjsBoilerplate",
  },
  {
    name: "Saucy Dark VSCode Theme",
    description:
      "A dark theme for VSCode that incorporates cyberpunk vibes.",
    stack: ["VSCode", "Theme", "JSON"],
    linkKey: "themeLink",
  },
  {
    name: "Highlight Unused CSS",
    description:
      "Highlight unused CSS Global Classes in your files or project.",
    stack: ["VSCode", "Extension", "TypeScript"],
    linkKey: "highlightUnusedCss",
  },
  {
    name: "WPM Calculator",
    description:
      "A words-per-minute typing test for measuring and improving typing speed.",
    stack: ["TypeScript"],
    linkKey: "wpmCalculator",
  },
];

export const ACADEMIC_PROJECTS: OpenSourceItem[] = [
  {
    name: "Smart Attendance",
    description:
      "Final-year project: an LMS and attendance system that marks attendance in bulk using facial recognition.",
    stack: ["React", "Node.js", "Python"],
    linkKey: "smartAttendance",
  },
  {
    name: "BeFit",
    description:
      "A mobile fitness app for tracking activity, nutrition, sleep, body metrics, and fitness goals.",
    stack: ["Flutter", "Node.js"],
    linkKey: "befit",
  },
];
