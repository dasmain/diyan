type Point = { title: string; text: string };

export type CaseStudy = {
  /** the page address of the case study: /#slug */
  slug: string;
  summary: string;
  facts: { label: string; value: string }[];
  problem: string;
  part: string;
  steps: Point[];
  decision: { title: string; paragraphs: string[]; points?: Point[] };
  /** how code checks an AI model's answer */
  example?: {
    strategy: string;
    outcomes: { claim: string; found: string; verdict: string; passed: boolean }[];
    checks: Point[];
  };
  sections: { title: string; intro: string; cards: Point[]; paragraphs: string[] }[];
  result: string;
  lesson: string;
};

export const AI_TRADING_PLATFORM: CaseStudy = {
  slug: "ai-trading-platform",
  summary:
    "People describe a trading strategy in plain English, test it on past prices, then run it live in a simulated portfolio or a real brokerage account.",
  facts: [
    { label: "Role", value: "Software Engineer, full stack" },
    { label: "Team", value: "Small product team" },
    { label: "When", value: "Apr 2026 – Present" },
    { label: "Market", value: "US stocks and options" },
  ],
  problem:
    "Plenty of people can explain a trading idea in one sentence. Far fewer can turn it into code. An AI model can read that sentence, but it can also misread a chart or make up a number, and here a wrong number means a wrong trade. The job was to use the model for language without trusting it with facts.",
  part: "I wrote most of the strategy engine: the AI builder, the backtests, the live checks and the rules that guard each trade. I built most of the link to real brokerage accounts too, along with most of the screens people use to create a strategy.",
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
  },
  sections: [
    {
      title: "Trading with real money",
      intro:
        "A strategy can also trade through a real brokerage account that the user connects. A mistake here can cost someone real money, so nothing reaches the broker without the user's permission.",
      cards: [
        {
          title: "Ask me first",
          text: "This is the default. The user gets an email with the suggested trade, previews what it would do to their account, then confirms or dismisses it.",
        },
        {
          title: "Trade for me",
          text: "The user approves one strategy on one account. That approval expires, can be withdrawn at any time, and has to be given again if the strategy changes.",
        },
      ],
      paragraphs: [
        "Before an automatic order goes out, the platform asks the broker for a fresh price. It stops if the price has moved too far since the signal, if another order is still waiting, or if the daily limit is reached.",
        "I also built much of the in-app brokerage: applying for an account, adding money, and trading stocks and options. A licensed broker holds the accounts and the money. Sensitive steps, such as placing an order, ask the user to confirm it's really them.",
      ],
    },
  ],
  result:
    "One sentence can now become a strategy that someone can backtest and run live, in a simulated portfolio or a connected brokerage account, with a written reason behind every decision.",
  lesson:
    "Let the model interpret. Let code handle anything that has to be exact.",
};

export const DICOM_VIEWER: CaseStudy = {
  slug: "dicom-viewer",
  summary:
    "Doctors open medical scans in the browser, right beside the case they're working on, with more than 40 tools to read them.",
  facts: [
    { label: "Role", value: "Full Stack Developer" },
    { label: "Used by", value: "Several hospitals" },
    { label: "Where", value: "Pakistan and the Middle East" },
    { label: "Tools", value: "40+, including AI" },
  ],
  problem:
    "One CT or MRI study can hold hundreds of images, and a doctor needs to move through them without waiting. In a browser, that's a lot to download, unpack and keep in memory. The job was to build an alternative to OHIF, a well-known open-source viewer, and keep it quick with scans that size.",
  part: "I built most of the viewer: the screen where doctors read scans, the tools on it, and the loading that keeps it fast. It connects to two other in-house systems: the PACS, which stores and shares the scans, and the radiology workflow, where doctors handle their cases.",
  steps: [
    {
      title: "Send",
      text: "Images and studies are sent in through the in-house PACS.",
    },
    {
      title: "Store",
      text: "They're saved on a local server, on Amazon S3, or on one and then the other.",
    },
    {
      title: "Open",
      text: "The doctor picks a case in the radiology workflow, and the viewer opens side by side with it.",
    },
    {
      title: "Load",
      text: "The first image appears while the rest of the scan loads behind it.",
    },
    {
      title: "Read",
      text: "The doctor scrolls, measures and compares. Measurements and notes are saved for next time.",
    },
  ],
  decision: {
    title: "The hard part: opening big scans quickly",
    paragraphs: [
      "The simple way is to download the whole scan and then show it. With hundreds of images, that leaves the doctor looking at a loading screen.",
      "So I worked on the order instead. The viewer shows something useful first, then fetches the rest based on what the doctor is likely to look at next. It took five things working together:",
    ],
    points: [
      {
        title: "First image first",
        text: "The doctor can start looking before the scan has finished loading.",
      },
      {
        title: "Neighbours next",
        text: "The images just before and after the one on screen load ahead of the others, so scrolling keeps up.",
      },
      {
        title: "Saved in the browser",
        text: "Images that were already opened don't have to be downloaded again.",
      },
      {
        title: "Unpacked in the background",
        text: "Separate workers decode the images, so the screen doesn't freeze.",
      },
      {
        title: "Less to download",
        text: "Compressed images and smaller previews cut down what has to travel.",
      },
    ],
  },
  sections: [
    {
      title: "Where the images live",
      intro: "Loading speed also depends on where a scan is stored. We ran three setups:",
      cards: [
        { title: "Local server", text: "Images are kept as files on the server itself." },
        { title: "Amazon S3", text: "Images are kept in cloud storage." },
        {
          title: "Both",
          text: "Images land on the local server first, where they're faster to process, and move to S3 later.",
        },
      ],
      paragraphs: [],
    },
    {
      title: "More than 40 tools",
      intro: "Here is what doctors can do with a scan:",
      cards: [
        {
          title: "Look closely",
          text: "Adjust brightness and contrast, with presets for lung, bone and brain. Zoom, rotate, flip, invert, or play a scan like a video.",
        },
        {
          title: "Measure and mark",
          text: "Measure length, angle, area and density, and add notes and arrows on the image.",
        },
        {
          title: "Compare",
          text: "Put several images side by side and scroll them together, or set a new scan next to the patient's older one.",
        },
        {
          title: "Change the angle",
          text: "See the same scan from three directions, or as a 3D view.",
        },
      ],
      paragraphs: [
        "The viewer also has AI tools, and separate modes for basic viewing, for segmentation (marking out an area of a scan) and for different scan types.",
      ],
    },
  ],
  result:
    "Several hospitals used the viewer: one in Pakistan and the others in the Middle East. Their doctors could open a scan beside its case and start looking before the whole scan had loaded.",
  lesson: "Speed is mostly about order. Show what the doctor needs now, and fetch the rest while they look.",
};
