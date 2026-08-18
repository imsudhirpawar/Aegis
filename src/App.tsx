import { useEffect, useMemo, useState } from "react";
import { initialJournal, makeCandles } from "./data";
import { applyTickToCandles, type BridgeStatus, type Mt5Tick } from "./mt5Bridge";
import type { Candle, JournalEntry } from "./types";

type DecisionTone = "watch" | "wait" | "ready";

const money = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    chart: "M3 3v18h18M7 16l4-5 3 3 5-7",
    book: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17.5H6.5A2.5 2.5 0 0 0 4 22V4.5Zm0 0V22",
    brain: "M10 5.4A3.5 3.5 0 0 0 4 8v.4a3 3 0 0 0 .8 5.5A3.2 3.2 0 0 0 8 19h.5A3.5 3.5 0 0 0 12 22V6.5A3.5 3.5 0 0 0 10 5.4ZM14 5.4A3.5 3.5 0 0 1 20 8v.4a3 3 0 0 1-.8 5.5A3.2 3.2 0 0 1 16 19h-.5A3.5 3.5 0 0 1 12 22V6.5a3.5 3.5 0 0 1 2-1.1Z",
    journal: "M5 4h14v17H5zM8 8h8M8 12h8M8 16h5",
    settings: "M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5ZM19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.4 2.4-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56v.1h-3.4v-.1A1.7 1.7 0 0 0 10 18.94a1.7 1.7 0 0 0-1.88.34l-.06.06-2.4-2.4.06-.06A1.7 1.7 0 0 0 6.06 15 1.7 1.7 0 0 0 4.5 14H4v-3.4h.5A1.7 1.7 0 0 0 6.06 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.4-2.4.06.06A1.7 1.7 0 0 0 10 5.06a1.7 1.7 0 0 0 1.04-1.56V3.4h3.4v.1A1.7 1.7 0 0 0 15.48 5a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.4 2.4-.06.06A1.7 1.7 0 0 0 19.42 9a1.7 1.7 0 0 0 1.56 1.04h.1v3.4h-.1A1.7 1.7 0 0 0 19.4 15Z",
    plus: "M12 5v14M5 12h14",
    arrow: "m8 5 7 7-7 7",
    close: "m6 6 12 12M18 6 6 18",
    pulse: "M3 12h3l2.2-6 3.6 12L14 10l1.5 2H21",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function CandleChart({ candles, interval }: { candles: Candle[]; interval: string }) {
  const width = 960;
  const height = 470;
  const pad = { top: 32, right: 70, bottom: 36, left: 20 };
  const view = candles.slice(-80);
  const low = Math.min(...view.map((c) => c.low)) - 3;
  const high = Math.max(...view.map((c) => c.high)) + 3;
  const priceRange = high - low;
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;
  const y = (price: number) => pad.top + ((high - price) / priceRange) * chartH;
  const x = (index: number) => pad.left + (index / (view.length - 1)) * chartW;
  const step = chartW / view.length;
  const last = view.at(-1)!;
  const equalLow = Math.min(...view.slice(-26, -5).map((c) => c.low));
  const obStart = Math.max(...view.slice(-47, -37).map((c) => c.high));
  const fvgTop = Math.max(...view.slice(-22, -17).map((c) => c.low));
  const fvgBottom = Math.min(...view.slice(-22, -17).map((c) => c.high));

  return (
    <div className="chart-wrap">
      <div className="chart-titlebar">
        <div>
          <span className="instrument-title">XAUUSD</span>
          <span className="market-source">Spot Gold · MetaTrader demo source</span>
        </div>
        <div className="ohlc">
          <span>O {money(last.open)}</span><span>H {money(last.high)}</span><span>L {money(last.low)}</span><strong>C {money(last.close)}</strong>
        </div>
      </div>
      <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`XAUUSD ${interval} chart`}>
        <defs>
          <linearGradient id="aegis-glow" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#6ee7b7" stopOpacity=".13" />
            <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((line) => {
          const price = high - (priceRange / 5) * line;
          return <g key={line}><line x1={pad.left} x2={width - pad.right} y1={y(price)} y2={y(price)} className="grid-line" /><text x={width - pad.right + 10} y={y(price) + 4} className="axis-label">{money(price)}</text></g>;
        })}
        {[12, 28, 44, 60, 76].map((index) => <line key={index} x1={x(index)} x2={x(index)} y1={pad.top} y2={height - pad.bottom} className="grid-line vertical" />)}
        <rect x={x(33)} y={y(obStart + 2)} width={x(42) - x(33)} height={Math.max(12, y(obStart - 2.4) - y(obStart + 2))} className="zone order-block" />
        <text x={x(34)} y={y(obStart + 1)} className="zone-label">bearish OB</text>
        <rect x={x(58)} y={y(fvgTop)} width={x(69) - x(58)} height={Math.max(10, y(fvgBottom) - y(fvgTop))} className="zone fvg" />
        <text x={x(59)} y={y(fvgTop) - 6} className="zone-label fvg-label">FVG</text>
        <line x1={x(44)} x2={width - pad.right} y1={y(equalLow)} y2={y(equalLow)} className="liquidity-line" />
        <text x={x(45)} y={y(equalLow) - 7} className="liquidity-label">sell-side liquidity</text>
        {view.map((candle, index) => {
          const up = candle.close >= candle.open;
          const centre = x(index);
          const bodyY = y(Math.max(candle.open, candle.close));
          const bodyH = Math.max(1.5, Math.abs(y(candle.open) - y(candle.close)));
          return <g key={`${candle.time}-${index}`}><line x1={centre} x2={centre} y1={y(candle.high)} y2={y(candle.low)} className={up ? "wick up" : "wick down"} /><rect x={centre - step * .28} y={bodyY} width={Math.max(2, step * .56)} height={bodyH} rx="1" className={up ? "candle up" : "candle down"} /></g>;
        })}
        <path d={`M ${x(0)} ${y(view[0].close)} ${view.map((c, i) => `L ${x(i)} ${y(c.close)}`).join(" ")} L ${x(view.length - 1)} ${height - pad.bottom} L ${x(0)} ${height - pad.bottom} Z`} fill="url(#aegis-glow)" opacity=".65" />
        <line x1={pad.left} x2={width - pad.right} y1={y(last.close)} y2={y(last.close)} className="current-price-line" />
        <rect x={width - pad.right + 2} y={y(last.close) - 12} width="64" height="24" rx="5" className="price-label-bg" />
        <text x={width - pad.right + 34} y={y(last.close) + 4} textAnchor="middle" className="price-label">{money(last.close)}</text>
        {[0, 16, 32, 48, 64].map((index) => <text key={index} x={x(index)} y={height - 12} textAnchor="middle" className="axis-label time-label">{view[index]?.time}</text>)}
        <g transform={`translate(${x(49)}, ${y(view[49].high) - 30})`}><path d="M0 0h42l-7 18H7z" className="structure-tag" /><text x="21" y="13" textAnchor="middle" className="structure-text">BOS</text></g>
      </svg>
    </div>
  );
}

function App() {
  const [candles, setCandles] = useState(() => makeCandles());
  const [isLive, setIsLive] = useState(true);
  const [bridgeStatus, setBridgeStatus] = useState<BridgeStatus>("demo");
  const [interval, setIntervalName] = useState("5m");
  const [activeView, setActiveView] = useState("Observe");
  const [journal, setJournal] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem("aegis-journal");
    return saved ? JSON.parse(saved) as JournalEntry[] : initialJournal;
  });
  const [isReflecting, setIsReflecting] = useState(false);
  const [reflection, setReflection] = useState("");
  const [sentiment, setSentiment] = useState<JournalEntry["sentiment"]>("focused");
  const bridgeUrl = import.meta.env.VITE_AEGIS_BRIDGE_URL?.replace(/\/$/, "");
  const usesBridge = Boolean(bridgeUrl);

  useEffect(() => {
    localStorage.setItem("aegis-journal", JSON.stringify(journal));
  }, [journal]);

  useEffect(() => {
    if (usesBridge) {
      setBridgeStatus("connecting");
      const events = new EventSource(`${bridgeUrl}/events`);
      events.addEventListener("tick", (event) => {
        try {
          const tick = JSON.parse((event as MessageEvent<string>).data) as Mt5Tick;
          setCandles((current) => applyTickToCandles(current, tick));
          setBridgeStatus("connected");
        } catch {
          setBridgeStatus("waiting");
        }
      });
      events.onerror = () => setBridgeStatus("waiting");
      return () => events.close();
    }

    setBridgeStatus("demo");
    if (!isLive) return undefined;
    const timer = window.setInterval(() => {
      setCandles((current) => {
        const next = [...current];
        const latest = next.at(-1)!;
        const wobble = (Math.random() - 0.49) * 1.2;
        const close = Math.max(latest.low - 1.6, Math.min(latest.high + 1.6, latest.close + wobble));
        next[next.length - 1] = { ...latest, close, high: Math.max(latest.high, close), low: Math.min(latest.low, close), volume: latest.volume + Math.round(Math.random() * 30) };
        return next;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [bridgeUrl, isLive, usesBridge]);

  const last = candles.at(-1)!;
  const decision: { tone: DecisionTone; title: string; detail: string } = useMemo(() => {
    const position = last.close - last.open;
    if (position > 1.5) return { tone: "watch", title: "Observe reaction", detail: "Price is pressing into a 5m imbalance. Do not chase displacement." };
    if (position < -1.2) return { tone: "wait", title: "Wait for confirmation", detail: "The range low is under pressure, but sell-side liquidity has not yet been swept." };
    return { tone: "wait", title: "Wait for confirmation", detail: "Price remains within the London range. Your A+ conditions are incomplete." };
  }, [last]);

  const saveReflection = () => {
    if (!reflection.trim()) return;
    const now = new Date();
    setJournal((current) => [{
      id: crypto.randomUUID(),
      timestamp: `Today · ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      title: "Quick reflection",
      type: "reflection",
      body: reflection.trim(),
      tags: ["self-check"],
      sentiment,
    }, ...current]);
    setReflection("");
    setIsReflecting(false);
  };

  return <div className="app-shell">
    <aside className="rail" aria-label="Primary navigation">
      <div className="aegis-mark">A</div>
      <nav>
        {[{ label: "Observe", icon: "chart" }, { label: "Journal", icon: "journal" }, { label: "Memory", icon: "brain" }].map((item) => <button key={item.label} className={`rail-item ${activeView === item.label ? "active" : ""}`} onClick={() => setActiveView(item.label)} aria-label={item.label}><Icon name={item.icon} /><span>{item.label}</span></button>)}
      </nav>
      <button className="rail-item settings" aria-label="Settings"><Icon name="settings" /><span>Settings</span></button>
    </aside>

    <main className="workspace">
      <header className="topbar">
        <div className="brand"><span className="brand-name">aegis</span><span className="brand-divider">/</span><span>market intelligence</span></div>
        <div className="topbar-center"><span className={`live-dot ${bridgeStatus === "waiting" ? "waiting" : ""}`} /> <span>{isLive || usesBridge ? "Streaming" : "Paused"}</span><span className="topbar-separator" /> <span>{bridgeStatus === "connected" ? "MetaTrader demo" : bridgeStatus === "waiting" ? "Waiting for MT5" : "Demo data"}</span></div>
        <div className="topbar-right"><span className="clock">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })} IST</span><button className="avatar" aria-label="Your profile">S</button></div>
      </header>

      <section className="content-grid">
        <aside className="context-panel">
          <div className="symbol-card"><div className="symbol-row"><div><p className="eyebrow">Instrument</p><h2>XAUUSD</h2><p className="symbol-subtitle">Spot Gold / US Dollar</p></div><span className="gold-chip">AU</span></div><div className="quote-row"><span className={last.close >= last.open ? "positive" : "negative"}>{money(last.close)}</span><small>{last.close >= last.open ? "+" : ""}{(last.close - last.open).toFixed(2)} today</small></div></div>
          <div className="panel-section"><p className="eyebrow">Session state</p><div className="session-current"><span className="session-orb london" /><div><strong>London</strong><span>Active · 02h 16m left</span></div></div><div className="session-track"><span className="tokyo-segment" /><span className="london-segment" /><span className="ny-segment" /></div><div className="session-labels"><span>Tokyo</span><span>London</span><span>New York</span></div></div>
          <div className="panel-section"><p className="eyebrow">Market context</p><div className="context-list"><ContextRow label="Regime" value="Balanced range" tone="amber" /><ContextRow label="External structure" value="Bullish" tone="mint" /><ContextRow label="Liquidity objective" value="Sell-side" tone="rose" /><ContextRow label="Volatility" value="Normal" tone="slate" /></div></div>
          <div className="panel-section correlation"><p className="eyebrow">Gold drivers</p><div className="driver"><span>DXY</span><span className="negative">+0.14%</span></div><div className="driver"><span>US10Y</span><span className="negative">+1.9 bp</span></div><div className="driver"><span>GC futures</span><span className="positive">+0.21%</span></div></div>
          <div className="data-note"><span className={`note-dot ${bridgeStatus === "waiting" ? "waiting" : ""}`} />{bridgeStatus === "connected" ? "MetaTrader demo stream" : bridgeStatus === "waiting" ? "Waiting for MT5 bridge" : "Simulated stream · MT5 adapter ready"}</div>
        </aside>

        <section className="main-column">
          <div className="toolbar"><div className="timeframes">{["1m", "5m", "15m", "1h", "4h", "1D"].map((timeframe) => <button key={timeframe} onClick={() => setIntervalName(timeframe)} className={interval === timeframe ? "selected" : ""}>{timeframe}</button>)}</div><div className="toolbar-actions"><button className="outline-button" onClick={() => setIsLive((value) => !value)}><span className={isLive ? "pause-icon" : "play-icon"}>{isLive ? "Ⅱ" : "▶"}</span>{isLive ? "Pause stream" : "Resume stream"}</button><button className="icon-button" aria-label="Chart settings"><Icon name="settings" size={16} /></button></div></div>
          <CandleChart candles={candles} interval={interval} />
          <section className="journal-section"><div className="section-heading"><div><p className="eyebrow">Your trading memory</p><h2>Journal timeline</h2></div><button className="primary-button" onClick={() => setIsReflecting(true)}><Icon name="plus" size={16} /> Add reflection</button></div><div className="timeline">{journal.slice(0, 3).map((entry) => <article className="journal-entry" key={entry.id}><div className={`entry-icon ${entry.type}`}><Icon name={entry.type === "trade" ? "chart" : entry.type === "plan" ? "book" : "brain"} size={16} /></div><div className="entry-content"><div className="entry-header"><div><span className="entry-time">{entry.timestamp}</span><h3>{entry.title}</h3></div>{entry.sentiment && <span className={`sentiment ${entry.sentiment}`}>{entry.sentiment}</span>}</div><p>{entry.body}</p><div className="tag-row">{entry.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div><button className="entry-arrow" aria-label={`Open ${entry.title}`}><Icon name="arrow" size={16} /></button></article>)}</div></section>
        </section>

        <aside className="decision-panel">
          <div className="decision-head"><p className="eyebrow">Aegis decision state</p><span className={`decision-status ${decision.tone}`}><span />Live</span></div><div className={`decision-card ${decision.tone}`}><div className="decision-icon"><Icon name="pulse" size={22} /></div><p className="decision-label">Current instruction</p><h1>{decision.title}</h1><p>{decision.detail}</p><div className="confidence"><div><span>Confidence</span><strong>68%</strong></div><div className="confidence-track"><span style={{ width: "68%" }} /></div></div></div>
          <div className="decision-section"><p className="eyebrow">What Aegis sees</p><Evidence icon="↑" title="Bullish higher-timeframe structure" detail="4h protected low remains intact" state="confirmed" /><Evidence icon="◒" title="Range high is untested" detail="4,354.1 is current buy-side liquidity" state="watching" /><Evidence icon="↓" title="Liquidity is building below" detail="Equal lows at 4,329.4" state="watching" /></div>
          <div className="decision-section pattern"><div className="pattern-header"><p className="eyebrow">Personal pattern</p><span>3 observations</span></div><h3>Late London entries have cost you <strong>−2.4R</strong> this month.</h3><p>All three were opened inside a range, before a sweep or displacement.</p><button onClick={() => setActiveView("Journal")}>Review pattern <Icon name="arrow" size={14} /></button></div>
          <div className="decision-section risk"><p className="eyebrow">Risk guardrail</p><div><span>Daily risk remaining</span><strong>1.0%</strong></div><div className="risk-track"><span /></div><small>Based on your 1.5% daily limit</small></div>
        </aside>
      </section>
    </main>

    {isReflecting && <div className="modal-backdrop" role="presentation"><section className="reflection-modal" role="dialog" aria-modal="true" aria-labelledby="reflection-title"><button className="close-modal" onClick={() => setIsReflecting(false)} aria-label="Close"><Icon name="close" /></button><p className="eyebrow">Capture the moment</p><h2 id="reflection-title">What is true right now?</h2><p className="modal-description">Aegis will link this reflection to the live XAUUSD state and use it to find patterns over time.</p><textarea autoFocus value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="For example: I feel pressure to enter because I missed the first move…" /><div className="sentiment-picker"><span>State</span>{(["calm", "focused", "stressed"] as const).map((option) => <button key={option} onClick={() => setSentiment(option)} className={sentiment === option ? "picked" : ""}>{option}</button>)}</div><button className="primary-button save-reflection" onClick={saveReflection}>Save to journal <Icon name="arrow" size={16} /></button></section></div>}
  </div>;
}

function ContextRow({ label, value, tone }: { label: string; value: string; tone: string }) { return <div className="context-row"><span>{label}</span><strong><i className={tone} />{value}</strong></div>; }
function Evidence({ icon, title, detail, state }: { icon: string; title: string; detail: string; state: "confirmed" | "watching" }) { return <div className="evidence"><span className={`evidence-icon ${state}`}>{icon}</span><div><strong>{title}</strong><span>{detail}</span></div></div>; }

export default App;
