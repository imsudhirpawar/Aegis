import type { Candle, JournalEntry } from "./types";

const seeded = (index: number) => {
  const x = Math.sin(index * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export const makeCandles = (count = 108): Candle[] => {
  let last = 4336.8;
  const start = new Date();
  start.setMinutes(start.getMinutes() - count * 5);

  return Array.from({ length: count }, (_, index) => {
    const open = last;
    const drift = index < 44 ? 0.38 : index < 72 ? -0.53 : 0.31;
    const change = drift + (seeded(index) - 0.5) * 4.5;
    const close = open + change;
    const high = Math.max(open, close) + 0.8 + seeded(index + 55) * 2.8;
    const low = Math.min(open, close) - 0.8 - seeded(index + 89) * 2.1;
    const time = new Date(start.getTime() + index * 5 * 60_000);
    last = close;
    return {
      time: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      open,
      high,
      low,
      close,
      volume: Math.round(230 + seeded(index + 122) * 760),
    };
  });
};

export const initialJournal: JournalEntry[] = [
  {
    id: "plan-1",
    timestamp: "Today · 12:14",
    title: "London plan",
    type: "plan",
    body: "Wait for a sell-side sweep below 4,329.4 before looking for a London reversal. No entries inside the current range.",
    tags: ["London", "liquidity", "A+ setup"],
    sentiment: "focused",
  },
  {
    id: "trade-1",
    timestamp: "Yesterday · 19:06",
    title: "NY continuation · +1.8R",
    type: "trade",
    body: "Entered after displacement held above the New York open. Risk stayed at 0.5%; followed the plan.",
    tags: ["NY", "continuation", "+1.8R"],
    sentiment: "calm",
  },
  {
    id: "reflection-1",
    timestamp: "Yesterday · 16:42",
    title: "Post-loss reflection",
    type: "reflection",
    body: "Entered before confirmation after a stop-out. This was a second attempt, but the first setup had already invalidated.",
    tags: ["early entry", "rule broken"],
    sentiment: "stressed",
  },
];
