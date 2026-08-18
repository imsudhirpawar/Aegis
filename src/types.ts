export type Candle = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type JournalEntry = {
  id: string;
  timestamp: string;
  title: string;
  type: "plan" | "trade" | "reflection";
  body: string;
  tags: string[];
  sentiment?: "calm" | "focused" | "stressed";
};
