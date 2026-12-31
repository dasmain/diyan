export type CaseStudy = {
  /** the page address of the case study: /#slug */
  slug: string;
  summary: string;
  facts: { label: string; value: string }[];
  problem: string;
  part: string;
  steps: { title: string; text: string }[];
  decision: { title: string; paragraphs: string[] };
  example: {
    strategy: string;
    outcomes: { claim: string; found: string; verdict: string; passed: boolean }[];
  };
  checks: { title: string; text: string }[];
  result: string;
  lesson: string;
};

export const AI_TRADING_PLATFORM: CaseStudy = {
  slug: "ai-trading-platform",
  summary:
    "People describe a trading strategy in plain English, test it on past prices, then let it run on live market data.",
  facts: [
    { label: "Role", value: "Software Engineer, full stack" },
    { label: "Team", value: "Small product team" },
    { label: "When", value: "Apr 2026 – Present" },
    { label: "Market", value: "US stocks and options" },
  ],
  problem:
    "Plenty of people can explain a trading idea in one sentence. Far fewer can turn it into code. An AI model can read that sentence, but it can also misread a chart or make up a number, and here a wrong number means a wrong trade. The job was to use the model for language without trusting it with facts.",
  part: "I wrote most of the strategy engine: the AI builder, the backtests, the live checks and the rules that guard each trade. I also built most of the screens people use to create a strategy.",
  steps: [
    {
      title: "Describe",
      text: "The user explains the idea in a chat. The builder turns it into a draft and asks for anything missing.",
    },
    {
      title: "Backtest",
      text: "The strategy runs over past prices to show its trades, returns and risk.",
    },
    {
      title: "Watch",
      text: "While the market is open, a scheduler queues each strategy that is due. Separate workers run them, so the site stays fast.",
    },
    {
      title: "Decide",
      text: "The model gets the latest prices, indicators and position, and answers buy, sell or hold.",
    },
    {
      title: "Verify",
      text: "Code checks that answer before anything is traded.",
    },
  ],
  decision: {
    title: "The hard decision: stop letting the AI look for its own data",
    paragraphs: [
      "In an early version, the model could fetch prices page by page until it felt ready to decide. That sounded flexible, but it lost track. A strategy told to hold for a month could hold for most of a year, and its reasons didn't always match the prices.",
      "So I turned it around. The server now prepares one compact package with the prices, indicators and current position, and the model only has to decide. It can still make a few extra lookups, such as recent news.",
      "The trade-off is more work on the server, and a model that sees only the history we choose to send. In return, its answers became much easier to check.",
    ],
  },
  example: {
    strategy: "Buy when the price crosses above $200.",
    outcomes: [
      {
        claim: "Buy. It closed at $198.40 yesterday and $201.10 today.",
        found: "$198.40 yesterday, $201.10 today",
        verdict: "The numbers match, so the trade goes ahead.",
        passed: true,
      },
      {
        claim: "Buy. It closed at $198.40 yesterday and $201.10 today.",
        found: "$200.90 yesterday, $201.10 today",
        verdict: "It was already above $200, so nothing is traded.",
        passed: false,
      },
    ],
  },
  checks: [
    {
      title: "Exits come first",
      text: "Take-profit and stop-loss rules run before the model is asked anything.",
    },
    {
      title: "Unsure means wait",
      text: "A low-confidence, unreadable or failed answer never becomes a trade.",
    },
    {
      title: "No repeated trades",
      text: "Each decision has its own fingerprint, so a retried job doesn't trade twice.",
    },
    {
      title: "Every decision is explained",
      text: "Buy, sell or hold, the reason is saved in plain English for the user to read.",
    },
  ],
  result:
    "One sentence can now become a strategy that someone can backtest and run on live market data in a simulated portfolio, with a written reason behind every decision.",
  lesson:
    "Let the model interpret. Let code handle anything that has to be exact.",
};
