import type { Candle } from "./types";

export type Mt5Tick = {
  symbol: string;
  time?: string;
  bid: number;
  ask: number;
  last?: number;
  volume?: number;
};

export type BridgeStatus = "demo" | "connecting" | "connected" | "waiting";

export const applyTickToCandles = (current: Candle[], tick: Mt5Tick): Candle[] => {
  const next = [...current];
  const latest = next.at(-1);
  if (!latest) return current;

  const mid = tick.last ?? (tick.bid + tick.ask) / 2;
  next[next.length - 1] = {
    ...latest,
    close: mid,
    high: Math.max(latest.high, mid),
    low: Math.min(latest.low, mid),
    volume: latest.volume + Math.max(1, Math.round(tick.volume ?? 1)),
  };
  return next;
};
