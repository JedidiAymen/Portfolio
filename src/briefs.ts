// The short version of each project for someone who is not technical.
// Every claim is taken from data.ts and stories.ts.
export type Brief = { problem: string; built: string; result: string };

export const briefs: Record<string, Brief> = {
  "smart-capex": {
    problem: "A telecom operator has to decide which parts of its network to upgrade next. The data behind that choice was huge, messy and contradicted itself.",
    built: "A platform that cleans hundreds of millions of network measurements, forecasts demand, and proposes which upgrades fit the budget. Planners can question it in plain language.",
    result: "The forecast is off by 11.6% where the baseline is off by 25.4%, and 9.1M data conflicts were resolved down to zero. First place at the Orange Summer Challenge 2026.",
  },
  sentinel: {
    problem: "An AI agent that can use tools can do real damage if someone tricks it. Checking only what it says misses most of that.",
    built: "A test bench that attacks an agent with 61 scenarios and records every step, so each failure can be replayed and explained.",
    result: "First place at IndabaX Tunisia 2026.",
  },
  f1lab: {
    problem: "Race data makes it easy to fool yourself, because a model can quietly peek at the future. I wanted pit-wall tools that tell the truth about how good they are.",
    built: "A workstation that replays real races on one clock, forecasts the next lap, estimates overtakes and tests strategies, with every model compared to the simplest guess.",
    result: "The lap forecast is 0.575 s off on average against 0.593 s for the simple guess. The page says plainly that this gain is not significant.",
  },
  ansibleguard: {
    problem: "One mistake in an infrastructure script, such as a hard-coded password, gets copied to every machine it touches.",
    built: "A tool that reads those scripts like a careful reviewer and flags risky patterns before they run.",
    result: "76 detection rules, tested on 207 real repositories, with results that show up directly in GitHub.",
  },
  "smart-checkout": {
    problem: "Most checkouts make every customer go through the same challenge. That stops some fraud and loses many honest buyers.",
    built: "A checkout that scores each payment and adds only the friction that its risk deserves.",
    result: "In simulation, conversion rose by 13.6 points and approvals by 10.8 points.",
  },
  "penalty-kick": {
    problem: "A model scored 0.95 in testing and 0.90 on the real leaderboard. The interesting work was finding out why.",
    built: "A four-model ensemble that predicts whether a penalty is scored, plus checks that explain the gap between testing and reality.",
    result: "0.89957 private F1 on 20,000 kicks.",
  },
  aigoat: {
    problem: "A bigger model is easy to make accurate. The challenge was the opposite: keep it small enough for modest hardware.",
    built: "A compact vision model, designed for size from the first layer.",
    result: "About 5 MB once exported, and second place at Sup'Com.",
  },
  letudiant: {
    problem: "Students live in PDFs, and the useful parts are locked inside layouts made for printing.",
    built: "An assistant where AI agents each read one part of a PDF and turn it into clean, structured data.",
    result: "Course documents and CVs become structured data behind an API.",
  },
  gods: {
    problem: "An event site has a few weeks to make students care, then has to take registrations without losing anyone.",
    built: "The site for GODS 5.0, a data-science hackathon, with a lot of motion and registration built in.",
    result: "Separate hackathon and bootcamp sign-up flows, validated end to end.",
  },
};
