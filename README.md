# Project Aegis

Aegis is a chart-first XAUUSD market-intelligence workspace. It continuously models market state, records your trading context, and creates a journal that can surface repeatable mistakes and strengths.

## Run the web app

```bash
npm install
npm run dev
```

The app runs with a simulated XAUUSD stream until a MetaTrader bridge URL is configured.

## Connect a MetaTrader 5 demo account (read-only)

This integration does **not** use a broker API and does not receive account credentials. It uses a local MT5 Expert Advisor that only sends XAUUSD bid/ask ticks from the chart it is attached to.

1. Start the local bridge in a separate terminal:

   ```bash
   npm run bridge
   ```

2. Copy `.env.example` to `.env.local`.
3. In MetaTrader 5, open **Tools → Options → Expert Advisors** and add `http://127.0.0.1:8787` to the allowed WebRequest URLs.
4. Compile [AegisXauusdBridge.mq5](./mt5/AegisXauusdBridge.mq5) in MetaEditor, then attach it to the XAUUSD demo chart.
5. Restart `npm run dev`. The top bar will show **MetaTrader demo** once ticks arrive.

The bridge listens only on `127.0.0.1`, accepts only XAUUSD-labelled ticks, and never sends orders to MT5.

## Current scope

- XAUUSD live/replay visual workspace
- market context and decision-state panels
- chart overlays for structure, liquidity, order block, and FVG context
- local journal reflections with sentiment tags
- local, read-only MT5 quote bridge

The next implementation layer is durable storage and automatic trade snapshots, followed by strategy-specific rules and behaviour analysis.
