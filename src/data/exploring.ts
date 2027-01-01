export type ExploringItem = {
  title: string;
  description: string;
  icon: "ListChecks" | "ShieldCheck" | "FileCode" | "Network";
};

export const EXPLORING: ExploringItem[] = [
  {
    title: "Testing AI Answers",
    description:
      "Learning to measure whether RAG systems and agents give correct answers, and to catch it when a change makes them worse.",
    icon: "ListChecks",
  },
  {
    title: "AI Security",
    description:
      "Working through the OWASP Top 10 for LLM apps, starting with prompt injection and limiting what an agent's tools can do.",
    icon: "ShieldCheck",
  },
  {
    title: "Secure Coding (OWASP)",
    description:
      "Working through the OWASP secure coding checklist and applying it to login, access control and input handling in the apps I build.",
    icon: "FileCode",
  },
  {
    title: "System Design",
    description:
      "Studying how systems hold up under real load: caching, queues, database scaling, and recovering when one part fails.",
    icon: "Network",
  },
];
